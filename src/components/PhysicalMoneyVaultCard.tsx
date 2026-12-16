import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, Vault, CalendarClock, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import {
  subscribeToUserWallet,
  ensureMonthlyWalletRollover,
  transferBankVault,
  formatMonthLabel,
  getCurrentMonthKey,
  getDaysRemainingInMonth,
  type WalletSnapshot,
} from '../services/eraWalletService';

interface PhysicalMoneyVaultCardProps {
  userId: string;
  isParentMode?: boolean;
  isAdmin?: boolean;
  isVi?: boolean;
  compact?: boolean;
}

interface BillBreakdownItem {
  denom: number;
  count: number;
  bg: string;
  border: string;
  text: string;
}

function breakdownPhysicalBills(total: number): BillBreakdownItem[] {
  let rem = Math.max(0, Math.round(total));
  const specs = [
    { denom: 100, bg: 'bg-emerald-50', border: 'border-emerald-700', text: 'text-emerald-900' },
    { denom: 50, bg: 'bg-teal-50', border: 'border-teal-700', text: 'text-teal-900' },
    { denom: 20, bg: 'bg-green-50', border: 'border-green-700', text: 'text-green-900' },
    { denom: 10, bg: 'bg-amber-50', border: 'border-amber-700', text: 'text-amber-900' },
    { denom: 5, bg: 'bg-sky-50', border: 'border-sky-700', text: 'text-sky-900' },
    { denom: 1, bg: 'bg-slate-50', border: 'border-slate-500', text: 'text-slate-800' },
  ];
  const out: BillBreakdownItem[] = [];
  for (const s of specs) {
    const count = Math.floor(rem / s.denom);
    if (count > 0) {
      out.push({ ...s, count });
      rem -= count * s.denom;
    }
  }
  return out;
}

export const PhysicalMoneyVaultCard: React.FC<PhysicalMoneyVaultCardProps> = ({
  userId,
  isParentMode = false,
  isAdmin = false,
  isVi = false,
  compact = false,
}) => {
  const [wallet, setWallet] = useState<WalletSnapshot>({
    eraDollars: 0,
    bankVaultDollars: 0,
    monthlyEraDollars: 0,
    monthlyEraDollarsMonth: getCurrentMonthKey(),
    vaultMonthlyHistory: [],
    eraGems: 0,
    ownedShopItems: [],
    loaded: false,
  });
  const [transferBusy, setTransferBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    if (!isParentMode) {
      ensureMonthlyWalletRollover(userId, isAdmin).catch(() => {});
    }
    const unsub = subscribeToUserWallet(userId, (snap) => {
      setWallet(snap);
    });
    return () => unsub();
  }, [userId, isParentMode, isAdmin]);

  const totalAccumulated = wallet.bankVaultDollars + wallet.eraDollars;
  const monthLabel = formatMonthLabel(wallet.monthlyEraDollarsMonth || getCurrentMonthKey());
  const daysLeft = getDaysRemainingInMonth();
  const billBreakdown = useMemo(
    () => breakdownPhysicalBills(wallet.bankVaultDollars > 0 ? wallet.bankVaultDollars : wallet.eraDollars),
    [wallet.bankVaultDollars, wallet.eraDollars]
  );

  const handleQuickVaultTransfer = async (direction: 'deposit' | 'withdraw') => {
    if (isParentMode || !userId || transferBusy) return;
    const amt = direction === 'deposit' ? wallet.eraDollars : wallet.bankVaultDollars;
    if (amt <= 0) return;
    setTransferBusy(true);
    setStatusMsg(null);
    const res = await transferBankVault({
      uid: userId,
      direction,
      amount: amt,
      actorName: 'My Dashboard Physical Vault',
    });
    setTransferBusy(false);
    if (res.ok) {
      setStatusMsg(
        direction === 'deposit'
          ? isVi
            ? `Đã cất $${amt.toLocaleString()} vào Két Tiền Vật Lý.`
            : `Stored $${amt.toLocaleString()} into your Physical Money Vault.`
          : isVi
          ? `Đã rút $${amt.toLocaleString()} sang ví chi tiêu EraVerse.`
          : `Moved $${amt.toLocaleString()} to your active EraVerse wallet.`
      );
    } else if (res.error) {
      setStatusMsg(res.error);
    }
  };

  if (!userId) return null;

  return (
    <section
      aria-label="EraDollars Physical Money Vault"
      className={`bg-white border border-slate-200 rounded-2xl overflow-hidden ${
        compact ? 'p-4 space-y-4' : 'p-6 space-y-5'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <Vault className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-emerald-700">
              {isVi
                ? 'Kho Tiền Vật Lý EraDollars • Tích Lũy Theo Tháng'
                : 'My Dashboard Physical Money Vault • EraDollars'}
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {isVi ? 'Tiền Tích Lũy & Thưởng Tháng Này' : 'Accumulated EraDollars & Monthly Earnings'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isVi
                ? `Bảng xếp hạng EraDollars đặt lại mỗi tháng (còn ${daysLeft} ngày). Tiền tích lũy được lưu an toàn tại đây.`
                : `General EraDollars leaderboard resets monthly (${daysLeft}d left). Accumulated dollars are archived here.`}
            </p>
          </div>
        </div>

        {!isParentMode && !isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
            <button
              type="button"
              disabled={transferBusy || wallet.eraDollars <= 0}
              onClick={() => handleQuickVaultTransfer('deposit')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>{isVi ? 'Cất vào két' : 'Store Wallet in Vault'}</span>
            </button>
            <button
              type="button"
              disabled={transferBusy || wallet.bankVaultDollars <= 0}
              onClick={() => handleQuickVaultTransfer('withdraw')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowUpFromLine className="w-3.5 h-3.5" />
              <span>{isVi ? 'Rút ra ví' : 'Withdraw'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 3 Clean Metric Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/40 p-4">
          <div className="text-xs font-semibold text-emerald-800">
            {isVi ? 'Két Tiền Tích Lũy (Vault)' : 'Stored Physical Vault'}
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-950 tabular-nums mt-1">
            ${wallet.bankVaultDollars.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 mt-0.5">
            {isVi ? 'Tổng tích lũy từ các tháng' : 'Accumulated savings stored'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
            <span>{isVi ? `Mới kiếm (${monthLabel})` : `New in ${monthLabel}`}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-1">
            +${wallet.monthlyEraDollars.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {isVi ? `Đặt lại sau ${daysLeft} ngày` : `Leaderboard resets in ${daysLeft} days`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <Banknote className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isVi ? 'Ví EraVerse + Tổng Tài Sản' : 'Active Wallet · Net Total'}</span>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums mt-1">
            ${wallet.eraDollars.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
            {isVi ? 'Tổng cộng' : 'Total accumulated'}: ${totalAccumulated.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Physical EraDollar Banknote Visual Stack */}
      <div className="pt-3 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            {isVi ? 'Tờ tiền vật lý EraDollar trong két' : 'Physical EraDollar Banknotes'}
          </span>
          <span className="text-slate-500 font-mono tabular-nums">
            {wallet.bankVaultDollars > 0
              ? `$${wallet.bankVaultDollars.toLocaleString()} vaulted`
              : `$${wallet.eraDollars.toLocaleString()} in pocket`}
          </span>
        </div>

        {billBreakdown.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {billBreakdown.map((b) => (
              <div
                key={b.denom}
                className={`relative flex items-center gap-2.5 px-3 py-2 rounded-lg border-2 ${b.bg} ${b.border} ${b.text} shadow-2xs`}
              >
                <div className="font-mono font-black text-sm tabular-nums">${b.denom}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                  ERA BILL
                </div>
                <div className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-white/80 border border-current/20 tabular-nums">
                  ×{b.count}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            {isVi
              ? 'Tham gia lớp học và trò chơi EraVerse để nhận những tờ EraDollar đầu tiên!'
              : 'Earn EraDollars in EraVerse classrooms and games to grow your physical banknote stack.'}
          </p>
        )}
      </div>

      {/* Monthly Rollover Archive */}
      {wallet.vaultMonthlyHistory.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="text-xs font-semibold text-slate-700">
            {isVi ? 'Lịch sử chốt sổ cuối tháng' : 'Monthly Rollover Archive'}
          </div>
          <div className="flex flex-wrap gap-2">
            {wallet.vaultMonthlyHistory.slice(0, 6).map((rec) => (
              <div
                key={rec.month}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums text-slate-700"
              >
                <span className="font-sans font-semibold text-slate-900 mr-1.5">
                  {formatMonthLabel(rec.month)}
                </span>
                · +${rec.earned.toLocaleString()} → Vault ${rec.vaulted.toLocaleString()}
              </div>
            ))}
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          {statusMsg}
        </div>
      )}
    </section>
  );
};
