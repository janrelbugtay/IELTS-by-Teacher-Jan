import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Coins, Gift, Sparkles, Users, X } from 'lucide-react';
import {
  teacherAdjustStudentWallet,
  transactWallet
} from '../services/eraWalletService';

export interface ClassroomAssignedSeatSummary {
  seatNumber: number;
  studentName: string;
  studentUid: string;
  cohort: string;
  monthlyDollars: number;
  isCurrentPlayer: boolean;
}

export interface ClassroomMoneyModalState {
  buildingId: string;
  buildingName: string;
  cohortLabel: string;
  focusedStudentName?: string;
  seats: ClassroomAssignedSeatSummary[];
}

interface ClassroomPhysicalMoneyModalProps {
  modalState: ClassroomMoneyModalState | null;
  onClose: () => void;
  activePlayerUid: string;
  activePlayerName: string;
  isSuperAdmin: boolean;
  onCashUpdated?: (message: string) => void;
}

const getTodayKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const ClassroomPhysicalMoneyModal: React.FC<ClassroomPhysicalMoneyModalProps> = ({
  modalState,
  onClose,
  activePlayerUid,
  activePlayerName,
  isSuperAdmin,
  onCashUpdated
}) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [localSeatBonus, setLocalSeatBonus] = useState<Record<string, number>>({});

  useEffect(() => {
    setLocalSeatBonus({});
    setStatusBanner(null);
  }, [modalState?.buildingId]);

  const todayKey = useMemo(() => getTodayKey(), []);
  const claimStorageKey = `era_classroom_cash_claim_${activePlayerUid || 'guest'}_${todayKey}`;
  const [claimedToday, setClaimedToday] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(claimStorageKey) === '1';
  });

  if (!modalState) return null;

  const seatsWithLive = modalState.seats.map((seat) => ({
    ...seat,
    monthlyDollars: seat.monthlyDollars + (localSeatBonus[seat.studentUid || seat.studentName] || 0)
  }));

  const totalDeskCash = seatsWithLive.reduce((sum, s) => sum + s.monthlyDollars, 0);

  const handleStudentDailyClaim = async () => {
    if (claimedToday || busyKey || isSuperAdmin) return;
    if (!activePlayerUid || activePlayerUid === 'guest') {
      setStatusBanner({ type: 'err', text: 'Please sign in with your student account to claim daily classroom cash.' });
      return;
    }
    setBusyKey('daily-claim');
    setStatusBanner(null);
    try {
      const res = await transactWallet({
        uid: activePlayerUid,
        type: 'earn',
        amount: 5,
        reason: `Daily Physical Classroom Cash (${modalState.buildingName})`,
        source: 'classroom_physical_cash',
        actorName: activePlayerName,
        isSuperAdmin: false
      });
      if (!res.ok) {
        setStatusBanner({ type: 'err', text: res.error || 'Could not claim classroom cash.' });
      } else {
        if (typeof window !== 'undefined') {
          localStorage.setItem(claimStorageKey, '1');
        }
        setClaimedToday(true);
        setLocalSeatBonus((prev) => ({
          ...prev,
          [activePlayerUid]: (prev[activePlayerUid] || 0) + 5
        }));
        const msg = `Collected +$5 physical EraDollars in ${modalState.buildingName}!`;
        setStatusBanner({ type: 'ok', text: msg });
        onCashUpdated?.(msg);
      }
    } catch (err: any) {
      setStatusBanner({ type: 'err', text: err?.message || 'Transaction failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  const handleTeacherAward = async (seat: ClassroomAssignedSeatSummary, amount: number) => {
    if (!isSuperAdmin || busyKey) return;
    if (!seat.studentUid || seat.studentUid.startsWith('preset-')) {
      setStatusBanner({
        type: 'err',
        text: `${seat.studentName} does not have a linked Firestore student account yet.`
      });
      return;
    }
    const key = `${seat.studentUid}-${amount}`;
    setBusyKey(key);
    setStatusBanner(null);
    try {
      const res = await teacherAdjustStudentWallet({
        studentUid: seat.studentUid,
        delta: amount,
        reason: `Physical Classroom Cash Award (${modalState.buildingName} • Seat #${seat.seatNumber})`,
        teacherName: activePlayerName || 'Teacher Jan'
      });
      if (!res.ok) {
        setStatusBanner({ type: 'err', text: res.error || 'Could not award physical cash.' });
      } else {
        setLocalSeatBonus((prev) => ({
          ...prev,
          [seat.studentUid]: (prev[seat.studentUid] || 0) + amount
        }));
        const msg = `Handed +$${amount} physical EraDollars to ${seat.studentName} (Seat #${seat.seatNumber})!`;
        setStatusBanner({ type: 'ok', text: msg });
        onCashUpdated?.(msg);
      }
    } catch (err: any) {
      setStatusBanner({ type: 'err', text: err?.message || 'Award failed.' });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border-2 border-emerald-500/40 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 px-6 py-5 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center shrink-0">
              <Banknote className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-200">
                  CLASSROOM PHYSICAL ERADOLLARS • {modalState.cohortLabel}
                </span>
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-white/15 text-amber-200">
                  {seatsWithLive.length} ASSIGNED DESKS
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {modalState.buildingName} — Physical Cash Box &amp; Seating
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Strip */}
        <div className="px-6 py-4 bg-emerald-50/70 border-b border-emerald-200/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
              <Coins className="w-4 h-4 text-amber-600" />
              <span>Classroom Desk Cash (This Month): ${totalDeskCash.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Every chair &amp; desk nameplate is assigned to a student</span>
            </div>
          </div>

          {!isSuperAdmin ? (
            <button
              type="button"
              disabled={claimedToday || busyKey === 'daily-claim'}
              onClick={handleStudentDailyClaim}
              className={`px-4 py-2 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all ${
                claimedToday
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow cursor-pointer'
              }`}
            >
              {claimedToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Daily +$5 Cash Claimed Today</span>
                </>
              ) : (
                <>
                  <Gift className="w-4 h-4" />
                  <span>{busyKey === 'daily-claim' ? 'Collecting...' : 'Claim Daily Classroom Cash (+$5)'}</span>
                </>
              )}
            </button>
          ) : (
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-xs inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Teacher Jan Mode: Hand out physical EraDollars to any desk below
            </span>
          )}
        </div>

        {statusBanner && (
          <div
            className={`mx-6 mt-4 px-4 py-2.5 rounded-xl text-xs font-bold border ${
              statusBanner.type === 'ok'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        {/* Assigned Desks & Physical Money Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {seatsWithLive.map((seat) => {
              const isFocused =
                modalState.focusedStudentName &&
                seat.studentName.toLowerCase() === modalState.focusedStudentName.toLowerCase();
              const hasRealAccount = Boolean(seat.studentUid && !seat.studentUid.startsWith('preset-'));

              return (
                <div
                  key={`${seat.seatNumber}-${seat.studentName}`}
                  className={`rounded-2xl p-4 border flex flex-col gap-3 transition-all ${
                    seat.isCurrentPlayer || isFocused
                      ? 'bg-emerald-50/80 border-emerald-400 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-300 font-black text-xs flex items-center justify-center shrink-0">
                        #{seat.seatNumber}
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-slate-900 text-sm truncate flex items-center gap-1.5">
                          <span className="truncate">{seat.studentName}</span>
                          {seat.isCurrentPlayer && (
                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 shrink-0">
                              YOUR DESK
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500">
                          {seat.cohort} • Desk Nameplate Assigned
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-emerald-700 tabular-nums">
                        ${seat.monthlyDollars.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">This Month</div>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/80">
                      <span className="text-[10px] font-extrabold uppercase text-slate-500">
                        {hasRealAccount ? 'Give Physical Cash:' : 'Demo seat (no UID)'}
                      </span>
                      <div className="flex items-center gap-1">
                        {[5, 10, 20, 50].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            disabled={!hasRealAccount || Boolean(busyKey)}
                            onClick={() => handleTeacherAward(seat, amt)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-black transition-all ${
                              hasRealAccount
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            +${amt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Physical classroom cash counts toward the monthly <strong>General EraDollars Leaderboard</strong> and rolls into <strong>My Dashboard Vault</strong> each month.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs cursor-pointer shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassroomPhysicalMoneyModal;
