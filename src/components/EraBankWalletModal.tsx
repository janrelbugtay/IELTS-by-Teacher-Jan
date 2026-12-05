import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  History,
  Landmark,
  Loader2,
  Search,
  ShieldCheck,
  Wallet,
  X
} from 'lucide-react';
import {
  INFINITE_THRESHOLD,
  resolveCanonicalDollars,
  resolveCanonicalVault,
  teacherAdjustStudentWallet,
  transferBankVault,
  type WalletTransaction
} from '../services/eraWalletService';

export interface EraBankStudentRow {
  uid: string;
  name: string;
  email: string;
  course: string;
  eraDollars: number;
  bankVaultDollars: number;
}

interface EraBankWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeUid: string;
  playerName: string;
  eraDollars: number;
  bankVaultDollars: number;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  transactions: WalletTransaction[];
  firestoreUsers: Array<any>;
  initialTab?: 'overview' | 'history' | 'teacher';
  onStatusToast?: (title: string, desc: string, color?: string) => void;
}

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  try {
    return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const EraBankWalletModal: React.FC<EraBankWalletModalProps> = ({
  isOpen,
  onClose,
  activeUid,
  playerName,
  eraDollars,
  bankVaultDollars,
  isSuperAdmin,
  isAdmin,
  transactions,
  firestoreUsers,
  initialTab = 'overview',
  onStatusToast
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'teacher'>(initialTab);
  const [vaultDirection, setVaultDirection] = useState<'deposit' | 'withdraw'>('deposit');
  const [vaultAmountStr, setVaultAmountStr] = useState<string>('25');
  const [vaultBusy, setVaultBusy] = useState(false);
  const [vaultFeedback, setVaultFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [txFilter, setTxFilter] = useState<'all' | 'earn' | 'spend' | 'teacher'>('all');

  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentUid, setSelectedStudentUid] = useState<string>('');
  const [adjustAmountStr, setAdjustAmountStr] = useState<string>('25');
  const [adjustReason, setAdjustReason] = useState<string>('');
  const [adjustBusy, setAdjustBusy] = useState(false);
  const [adjustFeedback, setAdjustFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setVaultFeedback(null);
      setAdjustFeedback(null);
    }
  }, [isOpen, initialTab]);

  const isInfinite = isSuperAdmin || eraDollars >= INFINITE_THRESHOLD;
  const isSignedInAccount = Boolean(activeUid && !activeUid.startsWith('ielts'));

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (txFilter === 'all') return true;
      if (txFilter === 'earn') return tx.type === 'earn' || tx.type === 'vault_withdraw';
      if (txFilter === 'spend') return tx.type === 'spend' || tx.type === 'vault_deposit';
      if (txFilter === 'teacher') return tx.type === 'teacher_adjust';
      return true;
    });
  }, [transactions, txFilter]);

  const studentRoster = useMemo<EraBankStudentRow[]>(() => {
    const rows: EraBankStudentRow[] = [];
    for (const u of firestoreUsers || []) {
      const uid = String(u.id || u.uid || '');
      if (!uid) continue;
      const email = String(u.email || '').trim();
      if (
        email.toLowerCase() === 'janrelbugtay03@gmail.com' ||
        email.toLowerCase() === 'khaisangschool.edu.vn@gmail.com'
      ) {
        continue;
      }
      const name = String(
        u.nickname || u.eraverseAvatar?.name || u.name || u.displayName || email.split('@')[0] || 'Student'
      ).trim();
      const course = String(u.course || u.cohort || 'Student').trim();
      rows.push({
        uid,
        name,
        email,
        course,
        eraDollars: resolveCanonicalDollars(u),
        bankVaultDollars: resolveCanonicalVault(u)
      });
    }
    rows.sort((a, b) => a.name.localeCompare(b.name));
    return rows;
  }, [firestoreUsers]);

  const visibleStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return studentRoster;
    return studentRoster.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q)
    );
  }, [studentRoster, studentQuery]);

  const selectedStudent = useMemo(
    () => studentRoster.find((s) => s.uid === selectedStudentUid) || null,
    [studentRoster, selectedStudentUid]
  );

  if (!isOpen) return null;

  const handleVaultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vaultBusy || isInfinite) return;
    const amount = Math.round(Number(vaultAmountStr) || 0);
    if (amount <= 0) {
      setVaultFeedback({ ok: false, text: 'Enter a whole dollar amount greater than $0.' });
      return;
    }
    setVaultBusy(true);
    setVaultFeedback(null);
    const res = await transferBankVault({
      uid: activeUid,
      direction: vaultDirection,
      amount,
      actorName: playerName || 'Student'
    });
    setVaultBusy(false);
    if (res.ok) {
      const msg =
        vaultDirection === 'deposit'
          ? `Deposited $${amount} into ERA Bank Vault.`
          : `Withdrew $${amount} to your spendable wallet.`;
      setVaultFeedback({ ok: true, text: msg });
      onStatusToast?.('ERA Bank Transfer', msg, '#10B981');
    } else {
      setVaultFeedback({ ok: false, text: res.error || 'Transfer failed.' });
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adjustBusy || !isAdmin) return;
    if (!selectedStudent) {
      setAdjustFeedback({ ok: false, text: 'Select a student from the roster first.' });
      return;
    }
    const delta = Math.round(Number(adjustAmountStr) || 0);
    if (delta === 0) {
      setAdjustFeedback({ ok: false, text: 'Enter a positive or negative dollar amount.' });
      return;
    }
    if (!adjustReason.trim()) {
      setAdjustFeedback({ ok: false, text: 'Add a short note explaining this adjustment.' });
      return;
    }

    setAdjustBusy(true);
    setAdjustFeedback(null);
    const res = await teacherAdjustStudentWallet({
      studentUid: selectedStudent.uid,
      delta,
      reason: adjustReason.trim(),
      teacherName: playerName || 'Teacher Jan'
    });
    setAdjustBusy(false);

    if (res.ok) {
      const sign = delta > 0 ? '+' : '-';
      const msg = `Updated ${selectedStudent.name} (${sign}$${Math.abs(delta)}) — New balance: $${res.balance.toLocaleString()}`;
      setAdjustFeedback({ ok: true, text: msg });
      setAdjustReason('');
      onStatusToast?.('Student Wallet Updated', msg, '#10B981');
    } else {
      setAdjustFeedback({ ok: false, text: res.error || 'Could not update student wallet.' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-tight text-white truncate">
                ERA Bank &amp; Wallet
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {playerName} {isSignedInAccount ? '· Synced to Firestore' : '· Sign in to save balances'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ERA Bank"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-800 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'border-emerald-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Overview &amp; Vault
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'border-emerald-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Transactions
            {transactions.length > 0 && (
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                ({transactions.length})
              </span>
            )}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('teacher')}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'teacher'
                  ? 'border-emerald-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Teacher Controls
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Balance Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Spendable Wallet</div>
                  <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-emerald-400">
                    {isInfinite ? '$∞' : `$${eraDollars.toLocaleString()}`}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Available for shops &amp; pets</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">ERA Bank Vault</div>
                  <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-sky-400">
                    ${bankVaultDollars.toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Protected savings</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Total Net Worth</div>
                  <div className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-white">
                    {isInfinite ? '$∞' : `$${(eraDollars + bankVaultDollars).toLocaleString()}`}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">Wallet + Vault combined</div>
                </div>
              </div>

              {/* Vault Transfer Form */}
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Savings Vault Transfer</h3>
                    <p className="text-xs text-slate-400">
                      Move Era Dollars between your wallet and ERA Bank vault.
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setVaultDirection('deposit');
                        setVaultFeedback(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        vaultDirection === 'deposit'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVaultDirection('withdraw');
                        setVaultFeedback(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        vaultDirection === 'withdraw'
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Withdraw
                    </button>
                  </div>
                </div>

                {isInfinite ? (
                  <p className="text-xs text-slate-400">
                    Teacher Super Admin accounts have unlimited personal testing funds. Use the{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('teacher')}
                      className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                    >
                      Teacher Controls
                    </button>{' '}
                    tab to award or deduct student Era Dollars.
                  </p>
                ) : !isSignedInAccount ? (
                  <p className="text-xs text-amber-300">
                    Sign in with your student account to deposit or withdraw from ERA Bank.
                  </p>
                ) : (
                  <form onSubmit={handleVaultSubmit} className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[140px]">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono text-slate-400">
                          $
                        </span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={vaultAmountStr}
                          onChange={(e) => setVaultAmountStr(e.target.value)}
                          placeholder="Amount"
                          className="w-full pl-7 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      {[10, 25, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setVaultAmountStr(String(preset))}
                          className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-600 text-xs font-mono tabular-nums text-slate-300 transition-colors"
                        >
                          ${preset}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setVaultAmountStr(
                            String(vaultDirection === 'deposit' ? eraDollars : bankVaultDollars)
                          )
                        }
                        className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-600 text-xs font-medium text-slate-300 transition-colors"
                      >
                        All
                      </button>
                      <button
                        type="submit"
                        disabled={vaultBusy}
                        className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        {vaultBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {vaultDirection === 'deposit' ? 'Deposit' : 'Withdraw'}
                      </button>
                    </div>

                    {vaultFeedback && (
                      <div
                        className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                          vaultFeedback.ok
                            ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                            : 'bg-rose-950/50 border-rose-800 text-rose-300'
                        }`}
                      >
                        {vaultFeedback.ok ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{vaultFeedback.text}</span>
                      </div>
                    )}
                  </form>
                )}
              </div>

              {/* Earning Reference */}
              <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 text-xs font-semibold text-slate-300">
                  Ways to Earn Era Dollars
                </div>
                <div className="divide-y divide-slate-800/80 text-xs">
                  <div className="px-4 py-2.5 flex items-center justify-between gap-4">
                    <span className="text-slate-300">ERA Bookshop &amp; Town Shop Vocab Hunts</span>
                    <span className="font-mono tabular-nums text-emerald-400">+$5 / word · +$25 bonus</span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-4">
                    <span className="text-slate-300">Bubble Island &amp; EraGames</span>
                    <span className="font-mono tabular-nums text-emerald-400">+$5 / answer · +$20 win</span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-4">
                    <span className="text-slate-300">Daily Campus Quests</span>
                    <span className="font-mono tabular-nums text-emerald-400">+$15 – $35</span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between gap-4">
                    <span className="text-slate-300">Era Fishing Club (Fish Sale &amp; Quiz)</span>
                    <span className="font-mono tabular-nums text-emerald-400">+$4 – $40 / fish · +$3 quiz</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-0.5">
                  {(
                    [
                      ['all', 'All'],
                      ['earn', 'Earned'],
                      ['spend', 'Spent'],
                      ['teacher', 'Teacher']
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTxFilter(key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        txFilter === key
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  Showing {filteredTransactions.length} {filteredTransactions.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="py-12 px-4 text-center rounded-xl bg-slate-900 border border-slate-800">
                  <p className="text-sm font-medium text-slate-300">No transactions recorded yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Complete a vocabulary hunt, sell fish, or make a purchase to see live history here.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-slate-900 border border-slate-800 divide-y divide-slate-800/80">
                  {filteredTransactions.map((tx) => {
                    const isPositive = tx.amount >= 0;
                    return (
                      <div
                        key={tx.id}
                        className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isPositive
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-rose-500/10 text-rose-400'
                            }`}
                          >
                            {isPositive ? (
                              <ArrowDownLeft className="w-4 h-4" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {tx.source}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {tx.reason}
                              {tx.type === 'teacher_adjust' && tx.actorName ? ` · by ${tx.actorName}` : ''}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div
                            className={`text-sm font-semibold font-mono tabular-nums ${
                              isPositive ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {isPositive ? '+' : '-'}${Math.abs(tx.amount).toLocaleString()}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                            {tx.balanceAfter >= INFINITE_THRESHOLD
                              ? 'Bal $∞'
                              : `Bal $${tx.balanceAfter.toLocaleString()}`}{' '}
                            · {formatRelativeTime(tx.createdAtMs)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'teacher' && isAdmin && (
            <div className="space-y-5">
              {/* Search & Roster */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Search student by name, email, or course..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="max-h-52 overflow-y-auto rounded-xl bg-slate-900 border border-slate-800 divide-y divide-slate-800/80">
                  {visibleStudents.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      No matching student accounts found.
                    </div>
                  ) : (
                    visibleStudents.map((student) => {
                      const isSelected = student.uid === selectedStudentUid;
                      return (
                        <button
                          key={student.uid}
                          type="button"
                          onClick={() => {
                            setSelectedStudentUid(student.uid);
                            setAdjustFeedback(null);
                          }}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-4 transition-colors ${
                            isSelected ? 'bg-emerald-500/15' : 'hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {student.name}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {student.course}
                              {student.email ? ` · ${student.email}` : ''}
                            </div>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <div className="text-xs font-semibold text-emerald-400">
                              ${student.eraDollars.toLocaleString()}
                            </div>
                            {student.bankVaultDollars > 0 && (
                              <div className="text-[10px] text-sky-400">
                                Vault ${student.bankVaultDollars.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Adjustment Form */}
              <form
                onSubmit={handleTeacherSubmit}
                className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {selectedStudent ? `Adjust ${selectedStudent.name}'s Wallet` : 'Select a Student Above'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {selectedStudent
                        ? `Current wallet: $${selectedStudent.eraDollars.toLocaleString()} · Vault: $${selectedStudent.bankVaultDollars.toLocaleString()}`
                        : 'Choose any student from the roster to award or deduct Era Dollars.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[10, 25, 50, -10, -25].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAdjustAmountStr(String(preset))}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors ${
                        preset > 0
                          ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-300 hover:bg-emerald-900/50'
                          : 'bg-rose-950/40 border-rose-800/70 text-rose-300 hover:bg-rose-900/50'
                      }`}
                    >
                      {preset > 0 ? `+$${preset}` : `-$${Math.abs(preset)}`}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Signed Amount (+/-)
                    </label>
                    <input
                      type="number"
                      step={1}
                      value={adjustAmountStr}
                      onChange={(e) => setAdjustAmountStr(e.target.value)}
                      placeholder="e.g. 25 or -10"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Reason Note (shown in student ledger)
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={adjustReason}
                      onChange={(e) => setAdjustReason(e.target.value)}
                      placeholder="e.g. Speaking fluency bonus, Homework award"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    Writes atomically to Firestore and logs an audited entry.
                  </span>
                  <button
                    type="submit"
                    disabled={adjustBusy || !selectedStudent}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    {adjustBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Apply Adjustment
                  </button>
                </div>

                {adjustFeedback && (
                  <div
                    className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                      adjustFeedback.ok
                        ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                        : 'bg-rose-950/50 border-rose-800 text-rose-300'
                    }`}
                  >
                    {adjustFeedback.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{adjustFeedback.text}</span>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
