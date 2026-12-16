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
import { invalidateCollectionCache } from '../lib/firestoreCache';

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

export interface MonthlyVaultRolloverRecord {
  month: string;
  earned: number;
  vaulted: number;
  rolledAtMs: number;
}

export interface WalletSnapshot {
  eraDollars: number;
  bankVaultDollars: number;
  monthlyEraDollars: number;
  monthlyEraDollarsMonth: string;
  vaultMonthlyHistory: MonthlyVaultRolloverRecord[];
  eraGems: number;
  ownedShopItems: string[];
  loaded: boolean;
}

export interface WalletTxResult {
  ok: boolean;
  error?: string;
  balance: number;
  vault: number;
  monthlyEraDollars?: number;
  monthlyEraDollarsMonth?: string;
  gems: number;
  delta: number;
  txId?: string;
}

export function getCurrentMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthLabel(monthKey: string): string {
  const parts = String(monthKey || '').split('-');
  if (parts.length !== 2) return monthKey || 'This Month';
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return monthKey;
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getDaysRemainingInMonth(date: Date = new Date()): number {
  const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
  const diffMs = Math.max(0, endOfMonth.getTime() - date.getTime());
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

const ADMIN_EXCLUDED_EMAILS = new Set([
  'janrelbugtay03@gmail.com',
  'khaisangschool.edu.vn@gmail.com'
]);

export function isExcludedFromEraDollarLeaderboard(data?: Record<string, any> | null): boolean {
  if (!data) return false;
  const email = String(data.email || '').trim().toLowerCase();
  if (email && ADMIN_EXCLUDED_EMAILS.has(email)) return true;

  const role = String(data.role || '').trim().toLowerCase();
  if (role === 'admin' || role === 'superadmin' || role === 'super_admin' || role === 'teacher') {
    return true;
  }
  if (data.isAdmin === true || data.isSuperAdmin === true) return true;

  const cohortStr = `${data.cohort || ''} ${data.course || ''} ${data.roleTitle || ''}`.toLowerCase();
  if (cohortStr.includes('teacher') || cohortStr.includes('super admin') || cohortStr.includes('admin')) {
    return true;
  }

  const nameStr = `${data.name || ''} ${data.nickname || ''} ${data.displayName || ''} ${data.eraverseAvatar?.name || ''}`.toLowerCase();
  if (nameStr.includes('teacher jan') || nameStr.includes('super admin')) {
    return true;
  }

  const rawEra = typeof data.eraDollars === 'number' ? data.eraDollars : 0;
  const rawDol = typeof data.dollars === 'number' ? data.dollars : 0;
  if (rawEra >= INFINITE_THRESHOLD || rawDol >= INFINITE_THRESHOLD) return true;

  return false;
}

function resolveLegacyAvatarDollars(data?: Record<string, any> | null): number {
  if (!data || data.walletUpdatedAt) return 0;
  const rawAvatar = data.eraverseAvatar?.eraDollars;
  if (typeof rawAvatar === 'number' && Number.isFinite(rawAvatar) && rawAvatar > 0 && rawAvatar < INFINITE_THRESHOLD) {
    return Math.round(rawAvatar);
  }
  return 0;
}

export function hasExplicitFirestoreWallet(data?: Record<string, any> | null): boolean {
  if (!data) return false;
  return (
    (typeof data.eraDollars === 'number' && Number.isFinite(data.eraDollars)) ||
    (typeof data.dollars === 'number' && Number.isFinite(data.dollars)) ||
    (typeof data.bankVaultDollars === 'number' && Number.isFinite(data.bankVaultDollars)) ||
    resolveLegacyAvatarDollars(data) > 0
  );
}

export function resolveLeaderboardWalletDollars(data?: Record<string, any> | null): number {
  if (!data || !hasExplicitFirestoreWallet(data)) return 0;
  return resolveCanonicalDollars(data);
}

export function resolveMonthlyEraDollars(
  data?: Record<string, any> | null,
  monthKey: string = getCurrentMonthKey()
): number {
  if (!data || isExcludedFromEraDollarLeaderboard(data)) return 0;
  const storedMonth = String(data.monthlyEraDollarsMonth || '').trim();
  if (storedMonth) {
    if (storedMonth !== monthKey) return 0;
    const val = Number(data.monthlyEraDollars);
    return Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0;
  }
  // Legacy student account before monthly tracking was stamped:
  // Only count explicitly recorded wallet + vault dollars (never phantom default stipend, and never wipe $1-$25 earners to $0)
  if (!hasExplicitFirestoreWallet(data)) return 0;
  const canonical = resolveCanonicalDollars(data);
  const vault = resolveCanonicalVault(data);
  return Math.max(0, canonical + vault);
}

export function resolveVaultMonthlyHistory(
  data?: Record<string, any> | null
): MonthlyVaultRolloverRecord[] {
  if (!data || !Array.isArray(data.vaultMonthlyHistory)) return [];
  return data.vaultMonthlyHistory
    .filter((r: any) => r && typeof r.month === 'string')
    .map((r: any) => ({
      month: String(r.month),
      earned: Math.max(0, Math.round(Number(r.earned) || 0)),
      vaulted: Math.max(0, Math.round(Number(r.vaulted) || 0)),
      rolledAtMs: Number(r.rolledAtMs) || Date.now()
    }))
    .slice(0, 12);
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
  const legacyAvatar = resolveLegacyAvatarDollars(data);
  if (typeof data.eraDollars === 'number' && Number.isFinite(data.eraDollars)) {
    const val = Math.max(0, Math.round(data.eraDollars));
    if (val === 0 && legacyAvatar > 0) return legacyAvatar;
    return val >= INFINITE_THRESHOLD ? 250 : val;
  }
  if (typeof data.dollars === 'number' && Number.isFinite(data.dollars)) {
    const val = Math.max(0, Math.round(data.dollars));
    if (val === 0 && legacyAvatar > 0) return legacyAvatar;
    return val >= INFINITE_THRESHOLD ? 250 : val;
  }
  if (legacyAvatar > 0) return legacyAvatar;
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
  monthlyEraDollars?: number;
  monthlyEraDollarsMonth?: string;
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
  monthlyEraDollars: number;
  monthlyEraDollarsMonth: string;
  vaultMonthlyHistory: MonthlyVaultRolloverRecord[];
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
      monthlyEraDollars:
        typeof parsed.monthlyEraDollars === 'number' && Number.isFinite(parsed.monthlyEraDollars)
          ? Math.max(0, Math.round(parsed.monthlyEraDollars))
          : 0,
      monthlyEraDollarsMonth:
        typeof parsed.monthlyEraDollarsMonth === 'string' && parsed.monthlyEraDollarsMonth
          ? parsed.monthlyEraDollarsMonth
          : getCurrentMonthKey(),
      vaultMonthlyHistory: Array.isArray(parsed.vaultMonthlyHistory)
        ? parsed.vaultMonthlyHistory.slice(0, 12)
        : [],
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
  const currentMonth = getCurrentMonthKey();
  const existing = readLocalWalletMirror(uid) || {
    eraDollars: DEFAULT_STARTING_DOLLARS,
    bankVaultDollars: 0,
    monthlyEraDollars: 0,
    monthlyEraDollarsMonth: currentMonth,
    vaultMonthlyHistory: [],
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
    monthlyEraDollars:
      typeof patch.monthlyEraDollars === 'number' && Number.isFinite(patch.monthlyEraDollars)
        ? Math.max(0, Math.round(patch.monthlyEraDollars))
        : existing.monthlyEraDollars,
    monthlyEraDollarsMonth: patch.monthlyEraDollarsMonth || existing.monthlyEraDollarsMonth || currentMonth,
    vaultMonthlyHistory: patch.vaultMonthlyHistory ?? existing.vaultMonthlyHistory,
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

  const currentMonth = getCurrentMonthKey();
  const mirror = readLocalWalletMirror(effectiveUid) || {
    eraDollars: DEFAULT_STARTING_DOLLARS,
    bankVaultDollars: 0,
    monthlyEraDollars: 0,
    monthlyEraDollarsMonth: currentMonth,
    vaultMonthlyHistory: [],
    eraGems: 0,
    ownedShopItems: [],
    updatedAt: 0,
    transactions: []
  };

  let currentDollars =
    mirror.eraDollars >= INFINITE_THRESHOLD ? DEFAULT_STARTING_DOLLARS : mirror.eraDollars;
  let currentVault = mirror.bankVaultDollars;
  let currentMonthly = mirror.monthlyEraDollarsMonth === currentMonth ? mirror.monthlyEraDollars : 0;
  let nextHistory = [...mirror.vaultMonthlyHistory];

  if (!isSuperAdmin && mirror.monthlyEraDollarsMonth && mirror.monthlyEraDollarsMonth !== currentMonth) {
    const rolloverAmt = Math.max(0, Math.min(currentDollars, mirror.monthlyEraDollars || currentDollars));
    if (rolloverAmt > 0) {
      currentVault += rolloverAmt;
      currentDollars = Math.max(0, currentDollars - rolloverAmt);
    }
    if (mirror.monthlyEraDollars > 0 || rolloverAmt > 0) {
      nextHistory = [
        {
          month: mirror.monthlyEraDollarsMonth,
          earned: mirror.monthlyEraDollars,
          vaulted: rolloverAmt,
          rolledAtMs: Date.now()
        },
        ...nextHistory
      ].slice(0, 12);
    }
    currentMonthly = 0;
  }

  const currentGems =
    mirror.eraGems >= INFINITE_THRESHOLD ? 0 : mirror.eraGems;

  let signedDelta = 0;
  let nextDollars = currentDollars;
  let nextGems = currentGems;
  let nextMonthly = currentMonthly;

  if (type === 'spend') {
    const cost = Math.abs(cleanAmount);
    if (!isSuperAdmin && currentDollars < cost) {
      return {
        ok: false,
        error: `You need $${cost - currentDollars} more Era Dollars.`,
        balance: currentDollars,
        vault: currentVault,
        monthlyEraDollars: currentMonthly,
        monthlyEraDollarsMonth: currentMonth,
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
    if (!isSuperAdmin) nextMonthly = currentMonthly + gain;
  } else {
    signedDelta = cleanAmount;
    nextDollars = Math.max(0, currentDollars + signedDelta);
    signedDelta = nextDollars - currentDollars;
    if (!isSuperAdmin && signedDelta > 0) nextMonthly = currentMonthly + signedDelta;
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
    monthlyEraDollars: nextMonthly,
    monthlyEraDollarsMonth: currentMonth,
    vaultMonthlyHistory: nextHistory,
    eraGems: nextGems,
    ownedShopItems: itemIdToOwn ? [...mirror.ownedShopItems, itemIdToOwn] : mirror.ownedShopItems,
    appendTx: signedDelta !== 0 || itemIdToOwn ? newTx : undefined
  });

  dispatchWalletUpdatedEvent({
    uid: effectiveUid,
    dollars: saved.eraDollars,
    vault: saved.bankVaultDollars,
    monthlyEraDollars: saved.monthlyEraDollars,
    monthlyEraDollarsMonth: saved.monthlyEraDollarsMonth,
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
    monthlyEraDollars: saved.monthlyEraDollars,
    monthlyEraDollarsMonth: saved.monthlyEraDollarsMonth,
    gems: saved.eraGems,
    delta: signedDelta,
    txId
  };
}

// Per-UID serialization queue so rapid consecutive rewards (selling fish, Bubble Island, shop hunts, football streaks)
// execute sequentially against Firestore and never collide or drop transactions.
const walletTxQueues = new Map<string, Promise<unknown>>();

function enqueueWalletOperation<T>(uid: string, task: () => Promise<T>): Promise<T> {
  const key = (uid || 'guest').trim() || 'guest';
  const prev = walletTxQueues.get(key) || Promise.resolve();
  const next = prev.catch(() => undefined).then(task);
  const cleanup = next.finally(() => {
    if (walletTxQueues.get(key) === cleanup) {
      walletTxQueues.delete(key);
    }
  });
  walletTxQueues.set(key, cleanup);
  return next;
}

function sanitizeTxString(val: unknown, fallback: string, maxLen: number): string {
  const trimmed = String(val ?? '').trim();
  const safe = trimmed.length > 0 ? trimmed : fallback;
  return safe.slice(0, maxLen);
}

function isRetryableFirestoreError(err: unknown): boolean {
  const code = String((err as any)?.code || '').toLowerCase();
  const msg = String((err as any)?.message || '').toLowerCase();
  return (
    code.includes('aborted') ||
    code.includes('failed-precondition') ||
    code.includes('unavailable') ||
    code.includes('deadline-exceeded') ||
    code.includes('internal') ||
    msg.includes('aborted') ||
    msg.includes('contention') ||
    msg.includes('transient') ||
    msg.includes('unavailable')
  );
}

function isPermissionDeniedError(err: unknown): boolean {
  const code = String((err as any)?.code || '').toLowerCase();
  const msg = String((err as any)?.message || '').toLowerCase();
  return code.includes('permission-denied') || msg.includes('missing or insufficient permissions');
}

interface PendingWalletOp {
  txId: string;
  params: TransactWalletParams;
  createdAtMs: number;
}

function getPendingOpsKey(uid: string): string {
  return `eraverse_pending_wallet_ops_v1_${(uid || 'guest').trim() || 'guest'}`;
}

export function readPendingWalletOperations(uid: string): PendingWalletOp[] {
  if (typeof window === 'undefined' || !uid || uid === 'guest' || uid.startsWith('ielts')) return [];
  try {
    const raw = localStorage.getItem(getPendingOpsKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => x && x.txId && x.params) : [];
  } catch (_e) {
    return [];
  }
}

function writePendingWalletOperations(uid: string, ops: PendingWalletOp[]): void {
  if (typeof window === 'undefined' || !uid || uid === 'guest' || uid.startsWith('ielts')) return;
  try {
    if (ops.length === 0) {
      localStorage.removeItem(getPendingOpsKey(uid));
    } else {
      localStorage.setItem(getPendingOpsKey(uid), JSON.stringify(ops.slice(-50)));
    }
  } catch (_e) {}
}

function appendPendingWalletOperation(uid: string, op: PendingWalletOp): void {
  const existing = readPendingWalletOperations(uid);
  if (existing.some((x) => x.txId === op.txId)) return;
  writePendingWalletOperations(uid, [...existing, op]);
}

function summarizePendingOps(ops: PendingWalletOp[]): {
  dollarsDelta: number;
  monthlyDelta: number;
  gemsDelta: number;
  items: string[];
} {
  let dollarsDelta = 0;
  let monthlyDelta = 0;
  let gemsDelta = 0;
  const items: string[] = [];
  for (const op of ops) {
    const amt = Math.round(Number(op.params.amount) || 0);
    if (op.params.type === 'earn') {
      const gain = Math.abs(amt);
      dollarsDelta += gain;
      if (!op.params.isSuperAdmin) monthlyDelta += gain;
    } else if (op.params.type === 'spend') {
      if (!op.params.isSuperAdmin) dollarsDelta -= Math.abs(amt);
    } else if (op.params.type === 'teacher_adjust') {
      dollarsDelta += amt;
      if (!op.params.isSuperAdmin && amt !== 0) monthlyDelta += amt;
    }
    gemsDelta += Math.round(Number(op.params.gemsDelta) || 0);
    if (op.params.itemIdToOwn) items.push(op.params.itemIdToOwn);
  }
  return { dollarsDelta, monthlyDelta, gemsDelta, items };
}

const activePendingFlushUids = new Set<string>();

async function commitWalletTransactionToFirestore(
  params: TransactWalletParams,
  txId: string,
  includeLedgerEntry: boolean
): Promise<WalletTxResult> {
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
  const safeSource = sanitizeTxString(source, 'EraVerse', 80);
  const safeReason = sanitizeTxString(reason || source, 'Wallet transaction', 160);
  const safeActor = sanitizeTxString(actorName, 'Student', 80);

  const userRef = doc(db, 'users', uid);
  const txRef = doc(db, 'users', uid, 'wallet_transactions', txId);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(userRef);
    const data = snap.exists() ? (snap.data() as Record<string, any>) : {};
    const localMirror = readLocalWalletMirror(uid);

    const firestoreDollars = resolveCanonicalDollars(data);
    const hasFirestoreWallet = snap.exists() && hasExplicitFirestoreWallet(data);
    // Firestore is always authoritative whenever wallet fields exist; only seed from localMirror if Firestore doc has none yet
    const baseDollars = hasFirestoreWallet
      ? firestoreDollars
      : localMirror
      ? localMirror.eraDollars
      : firestoreDollars;

    let currentDollars =
      baseDollars >= INFINITE_THRESHOLD && !isSuperAdmin ? DEFAULT_STARTING_DOLLARS : baseDollars;
    let currentVault = hasFirestoreWallet
      ? resolveCanonicalVault(data)
      : localMirror?.bankVaultDollars || 0;
    const currentGems = hasFirestoreWallet
      ? resolveCanonicalGems(data)
      : localMirror?.eraGems || 0;

    const currentMonth = getCurrentMonthKey();
    const storedMonth = String(data.monthlyEraDollarsMonth || '').trim();
    const storedMonthlyVal =
      typeof data.monthlyEraDollars === 'number' && Number.isFinite(data.monthlyEraDollars)
        ? Math.max(0, Math.round(data.monthlyEraDollars))
        : 0;
    let nextHistory = resolveVaultMonthlyHistory(data);
    let currentMonthly =
      storedMonth === currentMonth
        ? storedMonthlyVal
        : !storedMonth
        ? hasFirestoreWallet
          ? Math.max(0, currentDollars + currentVault)
          : 0
        : 0;

    const excludedAdmin = isSuperAdmin || isExcludedFromEraDollarLeaderboard(data);
    let rolloverTxAmount = 0;
    let rolledFromMonth = '';

    if (!excludedAdmin && storedMonth && storedMonth !== currentMonth) {
      rolledFromMonth = storedMonth;
      rolloverTxAmount = Math.max(
        0,
        Math.min(currentDollars, storedMonthlyVal > 0 ? storedMonthlyVal : currentDollars)
      );
      if (rolloverTxAmount > 0) {
        currentVault += rolloverTxAmount;
        currentDollars = Math.max(0, currentDollars - rolloverTxAmount);
      }
      if (storedMonthlyVal > 0 || rolloverTxAmount > 0) {
        nextHistory = [
          {
            month: storedMonth,
            earned: storedMonthlyVal,
            vaulted: rolloverTxAmount,
            rolledAtMs: Date.now()
          },
          ...nextHistory
        ].slice(0, 12);
      }
      currentMonthly = 0;
    }

    let signedDelta = 0;
    let nextDollars = currentDollars;
    let nextGems = currentGems;
    let nextMonthly = currentMonthly;

    if (type === 'spend') {
      const cost = Math.abs(cleanAmount);
      if (!isSuperAdmin && currentDollars < cost) {
        throw new InsufficientFundsError(currentDollars, currentVault, currentGems, cost);
      }
      signedDelta = -cost;
      nextDollars = isSuperAdmin ? currentDollars : Math.max(0, currentDollars - cost);
    } else if (type === 'earn') {
      const gain = Math.abs(cleanAmount);
      signedDelta = gain;
      nextDollars =
        currentDollars >= INFINITE_THRESHOLD
          ? DEFAULT_STARTING_DOLLARS + gain
          : currentDollars + gain;
      if (!excludedAdmin) {
        nextMonthly = currentMonthly + gain;
      }
    } else {
      // teacher_adjust (positive or negative, clamped at >= 0)
      signedDelta = cleanAmount;
      nextDollars = Math.max(0, currentDollars + signedDelta);
      signedDelta = nextDollars - currentDollars;
      if (!excludedAdmin && signedDelta !== 0) {
        nextMonthly = Math.max(0, currentMonthly + signedDelta);
      }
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

    if (!excludedAdmin) {
      userUpdates.monthlyEraDollars = nextMonthly;
      userUpdates.monthlyEraDollarsMonth = currentMonth;
      if (nextHistory.length > 0) {
        userUpdates.vaultMonthlyHistory = nextHistory;
      }
    }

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

    if (includeLedgerEntry) {
      if (rolloverTxAmount > 0 && rolledFromMonth) {
        const rollTxRef = doc(db, 'users', uid, 'wallet_transactions', `roll_${rolledFromMonth}_${Date.now()}`);
        tx.set(rollTxRef, {
          userId: uid,
          type: 'vault_deposit',
          amount: -rolloverTxAmount,
          balanceAfter: currentDollars,
          vaultAfter: currentVault,
          source: 'Monthly Reset Rollover',
          reason: `Moved $${rolloverTxAmount} from ${formatMonthLabel(rolledFromMonth)} into My Dashboard Physical Vault`,
          actorName: 'EraVerse Treasury',
          createdAt: serverTimestamp(),
          createdAtMs: Date.now() - 1
        });
      }

      if (signedDelta !== 0 || itemIdToOwn) {
        tx.set(txRef, {
          userId: uid,
          type,
          amount: signedDelta,
          balanceAfter: nextDollars,
          vaultAfter: currentVault,
          source: safeSource,
          reason: safeReason,
          actorName: safeActor,
          createdAt: serverTimestamp(),
          createdAtMs: Date.now()
        });
      }
    }

    return {
      ok: true,
      balance: nextDollars,
      vault: currentVault,
      monthlyEraDollars: nextMonthly,
      monthlyEraDollarsMonth: currentMonth,
      gems: nextGems,
      delta: signedDelta,
      txId
    } satisfies WalletTxResult;
  });
}

async function runSingleWalletTransaction(
  params: TransactWalletParams,
  explicitTxId?: string,
  allowQueueOnFailure = true
): Promise<WalletTxResult> {
  const {
    uid,
    type,
    amount,
    source,
    reason,
    actorName = 'System',
    xpDelta = 0,
    gemsDelta = 0,
    itemIdToOwn
  } = params;

  const cleanAmount = Math.round(Number(amount) || 0);
  const cleanGemsDelta = Math.round(Number(gemsDelta) || 0);
  const cleanXpDelta = Math.round(Number(xpDelta) || 0);
  const txId = explicitTxId || makeTxId();

  if (!uid || uid === 'guest' || uid.startsWith('ielts')) {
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

  const safeSource = sanitizeTxString(source, 'EraVerse', 80);
  const safeReason = sanitizeTxString(reason || source, 'Wallet transaction', 160);
  const safeActor = sanitizeTxString(actorName, 'Student', 80);

  let lastErr: unknown = null;
  const maxAttempts = 3;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const result = await commitWalletTransactionToFirestore(params, txId, true);
      writeLocalWalletMirror(uid, {
        eraDollars: result.balance,
        bankVaultDollars: result.vault,
        monthlyEraDollars: result.monthlyEraDollars,
        monthlyEraDollarsMonth: result.monthlyEraDollarsMonth,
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
                source: safeSource,
                reason: safeReason,
                actorName: safeActor,
                createdAtMs: Date.now()
              }
            : undefined
      });

      invalidateCollectionCache('users_bounded');

      dispatchWalletUpdatedEvent({
        uid,
        dollars: result.balance,
        vault: result.vault,
        monthlyEraDollars: result.monthlyEraDollars,
        monthlyEraDollarsMonth: result.monthlyEraDollarsMonth,
        gems: result.gems,
        dollarsDelta: result.delta,
        gemsDelta: cleanGemsDelta,
        source: safeSource,
        reason: safeReason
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
      lastErr = err;

      // If the wallet_transactions subcollection rejected the ledger write (e.g., permission rule edge case),
      // still commit the authoritative wallet balance directly onto users/{uid} so earned dollars are NEVER lost!
      if (isPermissionDeniedError(err)) {
        try {
          const fallbackUserResult = await commitWalletTransactionToFirestore(params, txId, false);
          writeLocalWalletMirror(uid, {
            eraDollars: fallbackUserResult.balance,
            bankVaultDollars: fallbackUserResult.vault,
            monthlyEraDollars: fallbackUserResult.monthlyEraDollars,
            monthlyEraDollarsMonth: fallbackUserResult.monthlyEraDollarsMonth,
            eraGems: fallbackUserResult.gems,
            ownedShopItems: itemIdToOwn ? [itemIdToOwn] : undefined
          });
          invalidateCollectionCache('users_bounded');
          dispatchWalletUpdatedEvent({
            uid,
            dollars: fallbackUserResult.balance,
            vault: fallbackUserResult.vault,
            monthlyEraDollars: fallbackUserResult.monthlyEraDollars,
            monthlyEraDollarsMonth: fallbackUserResult.monthlyEraDollarsMonth,
            gems: fallbackUserResult.gems,
            dollarsDelta: fallbackUserResult.delta,
            gemsDelta: cleanGemsDelta,
            source: safeSource,
            reason: safeReason
          });
          return fallbackUserResult;
        } catch (userFallbackErr) {
          lastErr = userFallbackErr;
        }
      }

      if (attempt < maxAttempts - 1 && isRetryableFirestoreError(err)) {
        await new Promise((resolve) => setTimeout(resolve, 160 * (attempt + 1) + Math.floor(Math.random() * 90)));
        continue;
      }
      break;
    }
  }

  handleFirestoreError(lastErr, OperationType.WRITE, `users/${uid}/wallet_transactions/${txId}`);

  if (allowQueueOnFailure) {
    // Queue for automatic Firestore sync as soon as connectivity returns, and apply locally so UI stays responsive
    appendPendingWalletOperation(uid, {
      txId,
      params: {
        ...params,
        source: safeSource,
        reason: safeReason,
        actorName: safeActor
      },
      createdAtMs: Date.now()
    });
    return executeLocalFallbackTransaction(params, txId);
  }

  return {
    ok: false,
    error: 'Could not sync wallet transaction to Firestore yet.',
    balance: 0,
    vault: 0,
    gems: 0,
    delta: 0
  };
}

export async function flushPendingWalletOperations(uid: string): Promise<number> {
  if (!uid || uid === 'guest' || uid.startsWith('ielts')) return 0;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0;
  if (activePendingFlushUids.has(uid)) return 0;

  const initialOps = readPendingWalletOperations(uid);
  if (initialOps.length === 0) return 0;

  activePendingFlushUids.add(uid);
  let flushedCount = 0;
  try {
    await enqueueWalletOperation(uid, async () => {
      const queue = readPendingWalletOperations(uid);
      const remaining: PendingWalletOp[] = [];
      let stoppedOnError = false;
      for (const op of queue) {
        if (stoppedOnError) {
          remaining.push(op);
          continue;
        }
        const res = await runSingleWalletTransaction(op.params, op.txId, false);
        if (res.ok) {
          flushedCount++;
        } else if (res.error && res.error.includes('You need $')) {
          // Drop impossible offline spend instead of blocking later earnings forever
          continue;
        } else {
          remaining.push(op);
          stoppedOnError = true;
        }
      }
      writePendingWalletOperations(uid, remaining);
    });
  } finally {
    activePendingFlushUids.delete(uid);
  }
  return flushedCount;
}

export async function transactWallet(params: TransactWalletParams): Promise<WalletTxResult> {
  const effectiveUid = (params.uid || '').trim();
  if (!effectiveUid || effectiveUid === 'guest' || effectiveUid.startsWith('ielts')) {
    return executeLocalFallbackTransaction(params, makeTxId());
  }
  return enqueueWalletOperation(effectiveUid, async () => {
    return runSingleWalletTransaction(params, undefined, true);
  });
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

  return enqueueWalletOperation(uid, async () => {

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

      const currentMonth = getCurrentMonthKey();
      const monthlyValue = resolveMonthlyEraDollars(data, currentMonth);

      return {
        ok: true,
        balance: nextDollars,
        vault: nextVault,
        monthlyEraDollars: monthlyValue,
        monthlyEraDollarsMonth: currentMonth,
        gems: currentGems,
        delta: signedWalletDelta,
        txId
      } satisfies WalletTxResult;
    });

    writeLocalWalletMirror(uid, {
      eraDollars: result.balance,
      bankVaultDollars: result.vault,
      monthlyEraDollars: result.monthlyEraDollars,
      monthlyEraDollarsMonth: result.monthlyEraDollarsMonth,
      eraGems: result.gems,
      appendTx: {
        id: txId,
        userId: uid,
        type: direction === 'deposit' ? 'vault_deposit' : 'vault_withdraw',
        amount: result.delta,
        balanceAfter: result.balance,
        vaultAfter: result.vault,
        source: 'ERA Bank Vault',
        reason:
          direction === 'deposit'
            ? `Deposited $${cleanAmount} into ERA Bank Savings Vault`
            : `Withdrew $${cleanAmount} from ERA Bank Savings Vault`,
        actorName: String(actorName || 'ERA Bank').slice(0, 80),
        createdAtMs: Date.now()
      }
    });

    invalidateCollectionCache('users_bounded');

    dispatchWalletUpdatedEvent({
      uid,
      dollars: result.balance,
      vault: result.vault,
      monthlyEraDollars: result.monthlyEraDollars,
      monthlyEraDollarsMonth: result.monthlyEraDollarsMonth,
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
  });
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

const attemptedMonthlyRolloverUids = new Set<string>();

export async function ensureMonthlyWalletRollover(
  uid: string,
  isSuperAdmin = false
): Promise<{ rolledOver: boolean; vaultedAmount: number; previousMonth?: string }> {
  if (!uid || uid.startsWith('ielts') || isSuperAdmin) {
    return { rolledOver: false, vaultedAmount: 0 };
  }
  const currentMonth = getCurrentMonthKey();
  const guardKey = `${uid}:${currentMonth}`;
  if (attemptedMonthlyRolloverUids.has(guardKey)) {
    return { rolledOver: false, vaultedAmount: 0 };
  }
  attemptedMonthlyRolloverUids.add(guardKey);

  const userRef = doc(db, 'users', uid);
  try {
    const out = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) return { rolledOver: false, vaultedAmount: 0 };
      const data = snap.data() as Record<string, any>;
      if (isExcludedFromEraDollarLeaderboard(data)) {
        return { rolledOver: false, vaultedAmount: 0 };
      }

      const storedMonth = String(data.monthlyEraDollarsMonth || '').trim();
      if (!storedMonth) {
        // Stamp initial active month without disturbing current dollars
        const initialMonthly = resolveMonthlyEraDollars(data, currentMonth);
        const curDollars = resolveCanonicalDollars(data);
        const curVault = resolveCanonicalVault(data);
        const curGems = resolveCanonicalGems(data);
        tx.set(
          userRef,
          {
            monthlyEraDollars: initialMonthly,
            monthlyEraDollarsMonth: currentMonth,
            updatedAt: Date.now()
          },
          { merge: true }
        );
        return {
          rolledOver: false,
          stamped: true,
          vaultedAmount: 0,
          balance: curDollars,
          vault: curVault,
          monthlyEraDollars: initialMonthly,
          gems: curGems,
          history: resolveVaultMonthlyHistory(data)
        };
      }

      if (storedMonth === currentMonth) {
        return { rolledOver: false, stamped: false, vaultedAmount: 0 };
      }

      const currentDollars = resolveCanonicalDollars(data);
      const currentVault = resolveCanonicalVault(data);
      const currentGems = resolveCanonicalGems(data);
      const prevMonthly =
        typeof data.monthlyEraDollars === 'number' && Number.isFinite(data.monthlyEraDollars)
          ? Math.max(0, Math.round(data.monthlyEraDollars))
          : 0;
      const rolloverAmt = Math.max(
        0,
        Math.min(currentDollars, prevMonthly > 0 ? prevMonthly : currentDollars)
      );
      const nextDollars = Math.max(0, currentDollars - rolloverAmt);
      const nextVault = currentVault + rolloverAmt;
      const nextHistory = [
        {
          month: storedMonth,
          earned: prevMonthly,
          vaulted: rolloverAmt,
          rolledAtMs: Date.now()
        },
        ...resolveVaultMonthlyHistory(data)
      ].slice(0, 12);

      tx.set(
        userRef,
        {
          eraDollars: nextDollars,
          dollars: nextDollars,
          bankVaultDollars: nextVault,
          monthlyEraDollars: 0,
          monthlyEraDollarsMonth: currentMonth,
          vaultMonthlyHistory: nextHistory,
          walletUpdatedAt: serverTimestamp(),
          updatedAt: Date.now()
        },
        { merge: true }
      );

      if (rolloverAmt > 0) {
        const rollTxRef = doc(db, 'users', uid, 'wallet_transactions', `roll_${storedMonth}_${Date.now()}`);
        tx.set(rollTxRef, {
          userId: uid,
          type: 'vault_deposit',
          amount: -rolloverAmt,
          balanceAfter: nextDollars,
          vaultAfter: nextVault,
          source: 'Monthly Reset Rollover',
          reason: `Archived $${rolloverAmt} from ${formatMonthLabel(storedMonth)} into My Dashboard Physical Vault`,
          actorName: 'EraVerse Treasury',
          createdAt: serverTimestamp(),
          createdAtMs: Date.now()
        });
      }

      return {
        rolledOver: true,
        stamped: true,
        vaultedAmount: rolloverAmt,
        previousMonth: storedMonth,
        balance: nextDollars,
        vault: nextVault,
        monthlyEraDollars: 0,
        gems: currentGems,
        history: nextHistory
      };
    });

    if ((out.rolledOver || out.stamped) && typeof out.balance === 'number') {
      writeLocalWalletMirror(uid, {
        eraDollars: out.balance,
        bankVaultDollars: out.vault ?? 0,
        monthlyEraDollars: out.monthlyEraDollars ?? 0,
        monthlyEraDollarsMonth: currentMonth,
        vaultMonthlyHistory: out.history,
        eraGems: out.gems ?? 0
      });
      invalidateCollectionCache('users_bounded');
      dispatchWalletUpdatedEvent({
        uid,
        dollars: out.balance,
        vault: out.vault ?? 0,
        monthlyEraDollars: out.monthlyEraDollars ?? 0,
        monthlyEraDollarsMonth: currentMonth,
        gems: out.gems ?? 0,
        dollarsDelta: out.rolledOver ? -(out.vaultedAmount || 0) : 0,
        source: 'Monthly Reset Rollover',
        reason: out.rolledOver
          ? `Archived $${out.vaultedAmount} into My Dashboard Physical Vault`
          : 'Synced monthly EraDollars tracker'
      });
    }

    return {
      rolledOver: Boolean(out.rolledOver),
      vaultedAmount: out.vaultedAmount || 0,
      previousMonth: out.previousMonth
    };
  } catch (err) {
    attemptedMonthlyRolloverUids.delete(guardKey);
    console.warn('Monthly wallet rollover skipped:', err);
    return { rolledOver: false, vaultedAmount: 0 };
  }
}

export function subscribeToUserWallet(
  uid: string,
  onUpdate: (snapshot: WalletSnapshot) => void,
  onError?: (err: FirestoreErrorInfo) => void
): Unsubscribe {
  const effectiveUid = (uid || 'guest').trim() || 'guest';
  const currentMonth = getCurrentMonthKey();

  if (!uid || uid.startsWith('ielts')) {
    const mirror = readLocalWalletMirror(effectiveUid);
    onUpdate({
      eraDollars: mirror ? mirror.eraDollars : DEFAULT_STARTING_DOLLARS,
      bankVaultDollars: mirror ? mirror.bankVaultDollars : 0,
      monthlyEraDollars:
        mirror && mirror.monthlyEraDollarsMonth === currentMonth ? mirror.monthlyEraDollars : 0,
      monthlyEraDollarsMonth: currentMonth,
      vaultMonthlyHistory: mirror ? mirror.vaultMonthlyHistory : [],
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
            monthlyEraDollars:
              latest.monthlyEraDollarsMonth === currentMonth ? latest.monthlyEraDollars : 0,
            monthlyEraDollarsMonth: currentMonth,
            vaultMonthlyHistory: latest.vaultMonthlyHistory,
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
      monthlyEraDollars:
        initialMirror.monthlyEraDollarsMonth === currentMonth
          ? initialMirror.monthlyEraDollars
          : 0,
      monthlyEraDollarsMonth: currentMonth,
      vaultMonthlyHistory: initialMirror.vaultMonthlyHistory,
      eraGems: initialMirror.eraGems,
      ownedShopItems: initialMirror.ownedShopItems,
      loaded: true
    });
  }

  // Automatically flush any pending offline wallet transactions when subscribing or when connectivity resumes
  flushPendingWalletOperations(uid).catch(() => {});
  const onBrowserOnline = () => {
    flushPendingWalletOperations(uid).catch(() => {});
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('online', onBrowserOnline);
  }

  const userRef = doc(db, 'users', uid);
  const unsubSnapshot = onSnapshot(
    userRef,
    (snap) => {
      const data = snap.exists() ? (snap.data() as Record<string, any>) : null;
      const mirror = readLocalWalletMirror(uid);
      const pendingOps = readPendingWalletOperations(uid);
      const pending = summarizePendingOps(pendingOps);
      const hasFirestoreWallet = Boolean(data) && hasExplicitFirestoreWallet(data);
      // Firestore is always the authoritative source of truth when wallet fields exist
      const useMirrorDollars = Boolean(mirror) && !hasFirestoreWallet;

      const baseDollars = useMirrorDollars
        ? mirror!.eraDollars
        : resolveCanonicalDollars(data);
      const baseVault = useMirrorDollars
        ? mirror!.bankVaultDollars
        : resolveCanonicalVault(data);
      const baseMonthly = useMirrorDollars
        ? mirror!.monthlyEraDollarsMonth === currentMonth
          ? mirror!.monthlyEraDollars
          : 0
        : resolveMonthlyEraDollars(data, currentMonth);
      const resolvedHistory = resolveVaultMonthlyHistory(data);
      const baseGems = useMirrorDollars
        ? mirror!.eraGems
        : resolveCanonicalGems(data);

      // Never let a Firestore snapshot erase locally-queued offline earnings before they finish flushing
      const resolvedDollars = Math.max(0, baseDollars + pending.dollarsDelta);
      const resolvedVault = Math.max(0, baseVault);
      const resolvedMonthly = Math.max(0, baseMonthly + pending.monthlyDelta);
      const resolvedGems = Math.max(0, baseGems + pending.gemsDelta);
      const resolvedOwned = Array.from(
        new Set([...resolveOwnedItems(data), ...(mirror?.ownedShopItems || []), ...pending.items])
      );

      if (hasFirestoreWallet && pendingOps.length === 0) {
        writeLocalWalletMirror(uid, {
          eraDollars: resolvedDollars,
          bankVaultDollars: resolvedVault,
          monthlyEraDollars: resolvedMonthly,
          monthlyEraDollarsMonth: currentMonth,
          vaultMonthlyHistory: resolvedHistory,
          eraGems: resolvedGems,
          ownedShopItems: resolvedOwned
        });
      }

      if (pendingOps.length > 0) {
        flushPendingWalletOperations(uid).catch(() => {});
      }

      onUpdate({
        eraDollars: resolvedDollars,
        bankVaultDollars: resolvedVault,
        monthlyEraDollars: resolvedMonthly,
        monthlyEraDollarsMonth: currentMonth,
        vaultMonthlyHistory: resolvedHistory,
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
          monthlyEraDollars:
            mirror.monthlyEraDollarsMonth === currentMonth ? mirror.monthlyEraDollars : 0,
          monthlyEraDollarsMonth: currentMonth,
          vaultMonthlyHistory: mirror.vaultMonthlyHistory,
          eraGems: mirror.eraGems,
          ownedShopItems: mirror.ownedShopItems,
          loaded: true
        });
      }
      const info = handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      onError?.(info);
    }
  );
  return () => {
    unsubSnapshot();
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', onBrowserOnline);
    }
  };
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
