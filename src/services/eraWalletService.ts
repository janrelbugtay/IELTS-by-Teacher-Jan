import {
  arrayUnion,
  collection,
  doc,
  getDocFromServer,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  type Unsubscribe
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { isQuotaExceededError, notifyQuotaExceeded } from '../lib/errorHandler';

export const DEFAULT_STARTING_DOLLARS = 25;
export const INFINITE_ADMIN_BALANCE = 99999999;
export const INFINITE_THRESHOLD = 90000000;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
    },
    operationType,
    path
  };
  if (isQuotaExceededError(error)) {
    notifyQuotaExceeded();
    console.warn('Firestore Wallet Quota Exceeded:', JSON.stringify(errInfo));
    return errInfo;
  }
  console.error('Firestore Wallet Error:', JSON.stringify(errInfo));
  return errInfo;
}

let connectionTested = false;
let connectionTestPromise: Promise<boolean> | null = null;

export async function testWalletFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (connectionTestPromise) return connectionTestPromise;

  connectionTestPromise = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        connectionTested = true;
        return true;
      } catch (error) {
        const isOfflineErr =
          error instanceof Error && error.message.toLowerCase().includes('the client is offline');
        if (isOfflineErr && attempt === 0) {
          // Allow Firestore experimentalAutoDetectLongPolling to complete fallback handshake before reporting offline
          await new Promise((resolve) => setTimeout(resolve, 1500));
          continue;
        }
        if (isOfflineErr && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
          console.error('Please check your Firebase configuration — Firestore client appears offline.');
        }
        return false;
      }
    }
    return false;
  })().finally(() => {
    connectionTestPromise = null;
  });

  return connectionTestPromise;
}

export type WalletTransactionType =
  | 'earn'
  | 'spend'
  | 'vault_deposit'
  | 'vault_withdraw'
  | 'teacher_adjust';

export interface WalletTransaction {
  id: string;
  userId: string;
  type: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  vaultAfter: number;
  source: string;
  reason: string;
  actorName: string;
  createdAtMs: number;
}

export interface WalletSnapshot {
  eraDollars: number;
  bankVaultDollars: number;
  eraGems: number;
  ownedShopItems: string[];
  loaded: boolean;
}

export interface WalletTxResult {
  ok: boolean;
  error?: string;
  balance: number;
  vault: number;
  gems: number;
  delta: number;
  txId?: string;
}

class InsufficientFundsError extends Error {
  balance: number;
  vault: number;
  gems: number;
  required: number;
  constructor(balance: number, vault: number, gems: number, required: number, label = 'Era Dollars') {
    super(`Insufficient ${label}`);
    this.balance = balance;
    this.vault = vault;
    this.gems = gems;
    this.required = required;
  }
}

export function resolveCanonicalDollars(data?: Record<string, any> | null): number {
  if (!data) return DEFAULT_STARTING_DOLLARS;
  if (typeof data.eraDollars === 'number' && Number.isFinite(data.eraDollars)) {
    const val = Math.max(0, Math.round(data.eraDollars));
    return val >= INFINITE_THRESHOLD ? 250 : val;
  }
  if (typeof data.dollars === 'number' && Number.isFinite(data.dollars)) {
    const val = Math.max(0, Math.round(data.dollars));
    return val >= INFINITE_THRESHOLD ? 250 : val;
  }
  return DEFAULT_STARTING_DOLLARS;
}

export function resolveCanonicalVault(data?: Record<string, any> | null): number {
  if (!data) return 0;
  if (typeof data.bankVaultDollars === 'number' && Number.isFinite(data.bankVaultDollars)) {
    return Math.max(0, Math.round(data.bankVaultDollars));
  }
  return 0;
}

export function resolveCanonicalGems(data?: Record<string, any> | null): number {
  if (!data) return 0;
  if (typeof data.eraGems === 'number' && Number.isFinite(data.eraGems)) {
    return Math.max(0, Math.round(data.eraGems));
  }
  if (typeof data.gems === 'number' && Number.isFinite(data.gems)) {
    return Math.max(0, Math.round(data.gems));
  }
  if (typeof data.points === 'number' && Number.isFinite(data.points)) {
    return Math.max(0, Math.round(data.points));
  }
  return 0;
}

export function resolveOwnedItems(data?: Record<string, any> | null): string[] {
  if (!data) return [];
  const rootList = Array.isArray(data.ownedShopItems) ? data.ownedShopItems : [];
  const avatarList = Array.isArray(data.eraverseAvatar?.ownedShopItems)
    ? data.eraverseAvatar.ownedShopItems
    : [];
  return Array.from(new Set([...rootList, ...avatarList].filter((x) => typeof x === 'string')));
}

function makeTxId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `tx_${Date.now()}_${rand}`;
}

function dispatchWalletUpdatedEvent(detail: {
  uid: string;
  dollars: number;
  vault: number;
  gems: number;
  dollarsDelta: number;
  gemsDelta?: number;
  source: string;
  reason: string;
}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('eraverse-wallet-updated', { detail }));
}

interface LocalWalletMirror {
  eraDollars: number;
  bankVaultDollars: number;
  eraGems: number;
  ownedShopItems: string[];
  updatedAt: number;
  transactions: WalletTransaction[];
}

function getLocalWalletKey(uid: string): string {
  const clean = (uid || 'guest').trim() || 'guest';
  return `eraverse_wallet_mirror_v2_${clean}`;
}

export function readLocalWalletMirror(uid: string): LocalWalletMirror | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getLocalWalletKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      eraDollars:
        typeof parsed.eraDollars === 'number' && Number.isFinite(parsed.eraDollars)
          ? Math.max(0, Math.round(parsed.eraDollars))
          : DEFAULT_STARTING_DOLLARS,
      bankVaultDollars:
        typeof parsed.bankVaultDollars === 'number' && Number.isFinite(parsed.bankVaultDollars)
          ? Math.max(0, Math.round(parsed.bankVaultDollars))
          : 0,
      eraGems:
        typeof parsed.eraGems === 'number' && Number.isFinite(parsed.eraGems)
          ? Math.max(0, Math.round(parsed.eraGems))
          : 0,
      ownedShopItems: Array.isArray(parsed.ownedShopItems)
        ? Array.from(new Set(parsed.ownedShopItems.filter((x: unknown) => typeof x === 'string')))
        : [],
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions.slice(0, 40) : []
    };
  } catch (_e) {
    return null;
  }
}

export function writeLocalWalletMirror(
  uid: string,
  patch: Partial<LocalWalletMirror> & { appendTx?: WalletTransaction }
): LocalWalletMirror {
  const existing = readLocalWalletMirror(uid) || {
    eraDollars: DEFAULT_STARTING_DOLLARS,
    bankVaultDollars: 0,
    eraGems: 0,
    ownedShopItems: [],
    updatedAt: 0,
    transactions: []
  };
  const mergedOwned = patch.ownedShopItems
    ? Array.from(new Set([...existing.ownedShopItems, ...patch.ownedShopItems]))
    : existing.ownedShopItems;
  const nextTxs = patch.appendTx
    ? [patch.appendTx, ...existing.transactions].slice(0, 40)
    : patch.transactions ?? existing.transactions;

  const nextMirror: LocalWalletMirror = {
    eraDollars:
      typeof patch.eraDollars === 'number' && Number.isFinite(patch.eraDollars)
        ? Math.max(0, Math.round(patch.eraDollars))
        : existing.eraDollars,
    bankVaultDollars:
      typeof patch.bankVaultDollars === 'number' && Number.isFinite(patch.bankVaultDollars)
        ? Math.max(0, Math.round(patch.bankVaultDollars))
        : existing.bankVaultDollars,
    eraGems:
      typeof patch.eraGems === 'number' && Number.isFinite(patch.eraGems)
        ? Math.max(0, Math.round(patch.eraGems))
        : existing.eraGems,
    ownedShopItems: mergedOwned,
    updatedAt: Date.now(),
    transactions: nextTxs
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getLocalWalletKey(uid), JSON.stringify(nextMirror));
    } catch (_e) {}
  }
  return nextMirror;
}

export interface TransactWalletParams {
  uid: string;
  type: 'earn' | 'spend' | 'teacher_adjust';
  amount: number;
  source: string;
  reason: string;
  actorName?: string;
  xpDelta?: number;
  gemsDelta?: number;
  itemIdToOwn?: string;
  isSuperAdmin?: boolean;
}

function executeLocalFallbackTransaction(
  params: TransactWalletParams,
  txId: string
): WalletTxResult {
  const {
    uid,
    type,
    amount,
    source,
    reason,
    actorName = 'System',
    gemsDelta = 0,
    itemIdToOwn,
    isSuperAdmin = false
  } = params;
  const effectiveUid = (uid || 'guest').trim() || 'guest';
  const cleanAmount = Math.round(Number(amount) || 0);
  const cleanGemsDelta = Math.round(Number(gemsDelta) || 0);

  const mirror = readLocalWalletMirror(effectiveUid) || {
    eraDollars: DEFAULT_STARTING_DOLLARS,
    bankVaultDollars: 0,
    eraGems: 0,
    ownedShopItems: [],
    updatedAt: 0,
    transactions: []
  };

  const currentDollars =
    mirror.eraDollars >= INFINITE_THRESHOLD ? DEFAULT_STARTING_DOLLARS : mirror.eraDollars;
  const currentVault = mirror.bankVaultDollars;
  const currentGems =
    mirror.eraGems >= INFINITE_THRESHOLD ? 0 : mirror.eraGems;

  let signedDelta = 0;
  let nextDollars = currentDollars;
  let nextGems = currentGems;

  if (type === 'spend') {
    const cost = Math.abs(cleanAmount);
    if (!isSuperAdmin && currentDollars < cost) {
      return {
        ok: false,
        error: `You need $${cost - currentDollars} more Era Dollars.`,
        balance: currentDollars,
        vault: currentVault,
        gems: currentGems,
        delta: 0
      };
    }
    signedDelta = -cost;
    nextDollars = isSuperAdmin ? currentDollars : Math.max(0, currentDollars - cost);
  } else if (type === 'earn') {
    const gain = Math.abs(cleanAmount);
    signedDelta = gain;
    nextDollars = currentDollars + gain;
  } else {
    signedDelta = cleanAmount;
    nextDollars = Math.max(0, currentDollars + signedDelta);
    signedDelta = nextDollars - currentDollars;
  }

  if (cleanGemsDelta !== 0) {
    nextGems = Math.max(0, currentGems + cleanGemsDelta);
  }

  const newTx: WalletTransaction = {
    id: txId,
    userId: effectiveUid,
    type,
    amount: signedDelta,
    balanceAfter: nextDollars,
    vaultAfter: currentVault,
    source: String(source || 'EraVerse').slice(0, 80),
    reason: String(reason || source || 'Wallet transaction').slice(0, 160),
    actorName: String(actorName || 'System').slice(0, 80),
    createdAtMs: Date.now()
  };

  const saved = writeLocalWalletMirror(effectiveUid, {
    eraDollars: nextDollars,
    bankVaultDollars: currentVault,
    eraGems: nextGems,
    ownedShopItems: itemIdToOwn ? [...mirror.ownedShopItems, itemIdToOwn] : mirror.ownedShopItems,
    appendTx: signedDelta !== 0 || itemIdToOwn ? newTx : undefined
  });

  dispatchWalletUpdatedEvent({
    uid: effectiveUid,
    dollars: saved.eraDollars,
    vault: saved.bankVaultDollars,
    gems: saved.eraGems,
    dollarsDelta: signedDelta,
    gemsDelta: cleanGemsDelta,
    source,
    reason
  });

  return {
    ok: true,
    balance: saved.eraDollars,
    vault: saved.bankVaultDollars,
    gems: saved.eraGems,
    delta: signedDelta,
    txId
  };
}

export async function transactWallet(params: TransactWalletParams): Promise<WalletTxResult> {
  const {
    uid,
    type,
    amount,
    source,
    reason,
    actorName = 'System',
    xpDelta = 0,
    gemsDelta = 0,
    itemIdToOwn,
    isSuperAdmin = false
  } = params;

  const cleanAmount = Math.round(Number(amount) || 0);
  const cleanGemsDelta = Math.round(Number(gemsDelta) || 0);
  const cleanXpDelta = Math.round(Number(xpDelta) || 0);
  const txId = makeTxId();

  if (!uid || uid.startsWith('ielts')) {
    return executeLocalFallbackTransaction(params, txId);
  }

  if (cleanAmount === 0 && cleanGemsDelta === 0 && !itemIdToOwn && cleanXpDelta === 0) {
    const mirror = readLocalWalletMirror(uid);
    return {
      ok: true,
      balance: mirror ? mirror.eraDollars : DEFAULT_STARTING_DOLLARS,
      vault: mirror ? mirror.bankVaultDollars : 0,
      gems: mirror ? mirror.eraGems : 0,
      delta: 0
    };
  }

  const userRef = doc(db, 'users', uid);
  const txRef = doc(db, 'users', uid, 'wallet_transactions', txId);

  try {
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const data = snap.exists() ? (snap.data() as Record<string, any>) : {};
      const localMirror = readLocalWalletMirror(uid);

      const firestoreDollars = resolveCanonicalDollars(data);
      const hasFirestoreDollars =
        typeof data.eraDollars === 'number' || typeof data.dollars === 'number';
      const baseDollars =
        !hasFirestoreDollars && localMirror
          ? localMirror.eraDollars
          : localMirror && localMirror.updatedAt > (Number(data.updatedAt) || 0)
          ? localMirror.eraDollars
          : firestoreDollars;

      const currentDollars =
        baseDollars >= INFINITE_THRESHOLD && !isSuperAdmin ? DEFAULT_STARTING_DOLLARS : baseDollars;
      const currentVault = resolveCanonicalVault(data) || localMirror?.bankVaultDollars || 0;
      const currentGems = resolveCanonicalGems(data) || localMirror?.eraGems || 0;

      let signedDelta = 0;
      let nextDollars = currentDollars;
      let nextGems = currentGems;

      if (type === 'spend') {
        const cost = Math.abs(cleanAmount);
        if (!isSuperAdmin && currentDollars < cost) {
          throw new InsufficientFundsError(currentDollars, currentVault, currentGems, cost);
        }
        signedDelta = -cost;
        nextDollars = isSuperAdmin
          ? currentDollars
          : Math.max(0, currentDollars - cost);
      } else if (type === 'earn') {
        const gain = Math.abs(cleanAmount);
        signedDelta = gain;
        nextDollars =
          currentDollars >= INFINITE_THRESHOLD
            ? DEFAULT_STARTING_DOLLARS + gain
            : currentDollars + gain;
      } else {
        // teacher_adjust (positive or negative, clamped at >= 0)
        signedDelta = cleanAmount;
        nextDollars = Math.max(0, currentDollars + signedDelta);
        signedDelta = nextDollars - currentDollars;
      }

      if (cleanGemsDelta !== 0) {
        nextGems = Math.max(0, currentGems + cleanGemsDelta);
      }

      const userUpdates: Record<string, any> = {
        eraDollars: nextDollars,
        dollars: nextDollars,
        bankVaultDollars: currentVault,
        walletUpdatedAt: serverTimestamp(),
        updatedAt: Date.now()
      };

      if (cleanGemsDelta !== 0) {
        userUpdates.eraGems = nextGems;
        userUpdates.gems = nextGems;
      }
      if (cleanXpDelta !== 0) {
        userUpdates.xp = increment(cleanXpDelta);
      }
      if (itemIdToOwn) {
        userUpdates.ownedShopItems = arrayUnion(itemIdToOwn);
      }

      tx.set(userRef, userUpdates, { merge: true });

      if (signedDelta !== 0 || itemIdToOwn) {
        tx.set(txRef, {
          userId: uid,
          type,
          amount: signedDelta,
          balanceAfter: nextDollars,
          vaultAfter: currentVault,
          source: String(source || 'EraVerse').slice(0, 80),
          reason: String(reason || source || 'Wallet transaction').slice(0, 160),
          actorName: String(actorName || 'System').slice(0, 80),
          createdAt: serverTimestamp(),
          createdAtMs: Date.now()
        });
      }

      return {
        ok: true,
        balance: nextDollars,
        vault: currentVault,
        gems: nextGems,
        delta: signedDelta,
        txId
      } satisfies WalletTxResult;
    });

    writeLocalWalletMirror(uid, {
      eraDollars: result.balance,
      bankVaultDollars: result.vault,
      eraGems: result.gems,
      ownedShopItems: itemIdToOwn ? [itemIdToOwn] : undefined,
      appendTx:
        result.delta !== 0 || itemIdToOwn
          ? {
              id: txId,
              userId: uid,
              type,
              amount: result.delta,
              balanceAfter: result.balance,
              vaultAfter: result.vault,
              source: String(source || 'EraVerse').slice(0, 80),
              reason: String(reason || source || 'Wallet transaction').slice(0, 160),
              actorName: String(actorName || 'System').slice(0, 80),
              createdAtMs: Date.now()
            }
          : undefined
    });

    dispatchWalletUpdatedEvent({
      uid,
      dollars: result.balance,
      vault: result.vault,
      gems: result.gems,
      dollarsDelta: result.delta,
      gemsDelta: cleanGemsDelta,
      source,
      reason
    });

    return result;
  } catch (err) {
    if (err instanceof InsufficientFundsError) {
      return {
        ok: false,
        error: `You need $${err.required - err.balance} more Era Dollars.`,
        balance: err.balance,
        vault: err.vault,
        gems: err.gems,
        delta: 0
      };
    }
    // Custom student login or offline fallback: persist locally so fish sales & purchases always count!
    return executeLocalFallbackTransaction(params, txId);
  }
}

export async function transferBankVault(params: {
  uid: string;
  direction: 'deposit' | 'withdraw';
  amount: number;
  actorName?: string;
}): Promise<WalletTxResult> {
  const { uid, direction, amount, actorName = 'ERA Bank' } = params;
  const cleanAmount = Math.round(Number(amount) || 0);

  if (!uid || uid.startsWith('ielts')) {
    return {
      ok: false,
      error: 'Sign in with your student account to use ERA Bank.',
      balance: DEFAULT_STARTING_DOLLARS,
      vault: 0,
      gems: 0,
      delta: 0
    };
  }
  if (cleanAmount <= 0) {
    return {
      ok: false,
      error: 'Enter an amount greater than $0.',
      balance: 0,
      vault: 0,
      gems: 0,
      delta: 0
    };
  }

  const userRef = doc(db, 'users', uid);
  const txId = makeTxId();
  const txRef = doc(db, 'users', uid, 'wallet_transactions', txId);

  try {
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      const data = snap.exists() ? (snap.data() as Record<string, any>) : {};

      const currentDollars = resolveCanonicalDollars(data);
      const currentVault = resolveCanonicalVault(data);
      const currentGems = resolveCanonicalGems(data);

      let nextDollars = currentDollars;
      let nextVault = currentVault;
      let signedWalletDelta = 0;

      if (direction === 'deposit') {
        if (currentDollars < cleanAmount) {
          throw new InsufficientFundsError(currentDollars, currentVault, currentGems, cleanAmount, 'wallet balance');
        }
        nextDollars = currentDollars - cleanAmount;
        nextVault = currentVault + cleanAmount;
        signedWalletDelta = -cleanAmount;
      } else {
        if (currentVault < cleanAmount) {
          throw new InsufficientFundsError(currentDollars, currentVault, currentGems, cleanAmount, 'vault savings');
        }
        nextDollars = currentDollars + cleanAmount;
        nextVault = currentVault - cleanAmount;
        signedWalletDelta = cleanAmount;
      }

      tx.set(
        userRef,
        {
          eraDollars: nextDollars,
          dollars: nextDollars,
          bankVaultDollars: nextVault,
          walletUpdatedAt: serverTimestamp(),
          updatedAt: Date.now()
        },
        { merge: true }
      );

      tx.set(txRef, {
        userId: uid,
        type: direction === 'deposit' ? 'vault_deposit' : 'vault_withdraw',
        amount: signedWalletDelta,
        balanceAfter: nextDollars,
        vaultAfter: nextVault,
        source: 'ERA Bank Vault',
        reason:
          direction === 'deposit'
            ? `Deposited $${cleanAmount} into ERA Bank Savings Vault`
            : `Withdrew $${cleanAmount} from ERA Bank Savings Vault`,
        actorName: String(actorName || 'ERA Bank').slice(0, 80),
        createdAt: serverTimestamp(),
        createdAtMs: Date.now()
      });

      return {
        ok: true,
        balance: nextDollars,
        vault: nextVault,
        gems: currentGems,
        delta: signedWalletDelta,
        txId
      } satisfies WalletTxResult;
    });

    dispatchWalletUpdatedEvent({
      uid,
      dollars: result.balance,
      vault: result.vault,
      gems: result.gems,
      dollarsDelta: result.delta,
      source: 'ERA Bank Vault',
      reason: direction === 'deposit' ? `Deposited $${cleanAmount}` : `Withdrew $${cleanAmount}`
    });

    return result;
  } catch (err) {
    if (err instanceof InsufficientFundsError) {
      return {
        ok: false,
        error:
          direction === 'deposit'
            ? `You only have $${err.balance} available in your wallet.`
            : `You only have $${err.vault} saved in your ERA Bank vault.`,
        balance: err.balance,
        vault: err.vault,
        gems: err.gems,
        delta: 0
      };
    }
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/wallet_transactions/${txId}`);
    return {
      ok: false,
      error: 'ERA Bank transfer failed. Please try again.',
      balance: 0,
      vault: 0,
      gems: 0,
      delta: 0
    };
  }
}

export async function teacherAdjustStudentWallet(params: {
  studentUid: string;
  delta: number;
  reason: string;
  teacherName: string;
}): Promise<WalletTxResult> {
  const { studentUid, delta, reason, teacherName } = params;
  const cleanDelta = Math.round(Number(delta) || 0);
  if (!studentUid) {
    return { ok: false, error: 'Select a student first.', balance: 0, vault: 0, gems: 0, delta: 0 };
  }
  if (cleanDelta === 0) {
    return { ok: false, error: 'Enter a non-zero adjustment amount.', balance: 0, vault: 0, gems: 0, delta: 0 };
  }
  const cleanReason = reason.trim();
  if (!cleanReason) {
    return { ok: false, error: 'Please include a short reason note.', balance: 0, vault: 0, gems: 0, delta: 0 };
  }
  return transactWallet({
    uid: studentUid,
    type: 'teacher_adjust',
    amount: cleanDelta,
    source: 'Teacher Adjustment',
    reason: cleanReason,
    actorName: teacherName || 'Teacher Jan'
  });
}

export function subscribeToUserWallet(
  uid: string,
  onUpdate: (snapshot: WalletSnapshot) => void,
  onError?: (err: FirestoreErrorInfo) => void
): Unsubscribe {
  const effectiveUid = (uid || 'guest').trim() || 'guest';

  if (!uid || uid.startsWith('ielts')) {
    const mirror = readLocalWalletMirror(effectiveUid);
    onUpdate({
      eraDollars: mirror ? mirror.eraDollars : DEFAULT_STARTING_DOLLARS,
      bankVaultDollars: mirror ? mirror.bankVaultDollars : 0,
      eraGems: mirror ? mirror.eraGems : 0,
      ownedShopItems: mirror ? mirror.ownedShopItems : [],
      loaded: true
    });
    const onLocalEvent = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (detail && (!detail.uid || detail.uid === effectiveUid)) {
        const latest = readLocalWalletMirror(effectiveUid);
        if (latest) {
          onUpdate({
            eraDollars: latest.eraDollars,
            bankVaultDollars: latest.bankVaultDollars,
            eraGems: latest.eraGems,
            ownedShopItems: latest.ownedShopItems,
            loaded: true
          });
        }
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('eraverse-wallet-updated', onLocalEvent);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('eraverse-wallet-updated', onLocalEvent);
      }
    };
  }

  const initialMirror = readLocalWalletMirror(uid);
  if (initialMirror) {
    onUpdate({
      eraDollars: initialMirror.eraDollars,
      bankVaultDollars: initialMirror.bankVaultDollars,
      eraGems: initialMirror.eraGems,
      ownedShopItems: initialMirror.ownedShopItems,
      loaded: true
    });
  }

  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      const data = snap.exists() ? (snap.data() as Record<string, any>) : null;
      const mirror = readLocalWalletMirror(uid);
      const hasFirestoreDollars =
        Boolean(data) && (typeof data!.eraDollars === 'number' || typeof data!.dollars === 'number');
      const firestoreUpdatedAt = Number(data?.updatedAt) || 0;
      const useMirrorDollars =
        mirror && (!hasFirestoreDollars || mirror.updatedAt > firestoreUpdatedAt);

      const resolvedDollars = useMirrorDollars
        ? mirror!.eraDollars
        : resolveCanonicalDollars(data);
      const resolvedVault = useMirrorDollars
        ? mirror!.bankVaultDollars
        : resolveCanonicalVault(data);
      const resolvedGems = useMirrorDollars
        ? mirror!.eraGems
        : resolveCanonicalGems(data);
      const resolvedOwned = Array.from(
        new Set([...resolveOwnedItems(data), ...(mirror?.ownedShopItems || [])])
      );

      if (!useMirrorDollars && hasFirestoreDollars) {
        writeLocalWalletMirror(uid, {
          eraDollars: resolvedDollars,
          bankVaultDollars: resolvedVault,
          eraGems: resolvedGems,
          ownedShopItems: resolvedOwned
        });
      }

      onUpdate({
        eraDollars: resolvedDollars,
        bankVaultDollars: resolvedVault,
        eraGems: resolvedGems,
        ownedShopItems: resolvedOwned,
        loaded: true
      });
    },
    (error) => {
      const mirror = readLocalWalletMirror(uid);
      if (mirror) {
        onUpdate({
          eraDollars: mirror.eraDollars,
          bankVaultDollars: mirror.bankVaultDollars,
          eraGems: mirror.eraGems,
          ownedShopItems: mirror.ownedShopItems,
          loaded: true
        });
      }
      const info = handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      onError?.(info);
    }
  );
}

export function subscribeToWalletTransactions(
  uid: string,
  onUpdate: (txs: WalletTransaction[]) => void,
  onError?: (err: FirestoreErrorInfo) => void,
  maxItems = 40
): Unsubscribe {
  const effectiveUid = (uid || 'guest').trim() || 'guest';
  if (!uid || uid.startsWith('ielts')) {
    const mirror = readLocalWalletMirror(effectiveUid);
    onUpdate(mirror ? mirror.transactions.slice(0, maxItems) : []);
    return () => {};
  }

  const q = query(
    collection(db, 'users', uid, 'wallet_transactions'),
    orderBy('createdAtMs', 'desc'),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snap) => {
      const rows: WalletTransaction[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, any>;
        return {
          id: d.id,
          userId: String(data.userId || uid),
          type: (data.type as WalletTransactionType) || 'earn',
          amount: typeof data.amount === 'number' ? data.amount : 0,
          balanceAfter: typeof data.balanceAfter === 'number' ? data.balanceAfter : 0,
          vaultAfter: typeof data.vaultAfter === 'number' ? data.vaultAfter : 0,
          source: String(data.source || 'EraVerse'),
          reason: String(data.reason || ''),
          actorName: String(data.actorName || 'System'),
          createdAtMs:
            typeof data.createdAtMs === 'number'
              ? data.createdAtMs
              : typeof data.createdAt?.toMillis === 'function'
              ? data.createdAt.toMillis()
              : Date.now()
        };
      });
      const mirror = readLocalWalletMirror(uid);
      if (rows.length === 0 && mirror && mirror.transactions.length > 0) {
        onUpdate(mirror.transactions.slice(0, maxItems));
      } else {
        onUpdate(rows);
      }
    },
    (error) => {
      const mirror = readLocalWalletMirror(uid);
      if (mirror) {
        onUpdate(mirror.transactions.slice(0, maxItems));
      }
      const info = handleFirestoreError(error, OperationType.LIST, `users/${uid}/wallet_transactions`);
      onError?.(info);
    }
  );
}
