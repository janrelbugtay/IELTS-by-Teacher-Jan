import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Trophy,
  MessageCircle,
  Send,
  AlertTriangle,
  ExternalLink,
  X,
  Users,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Play,
  Video,
  Clock,
  Calendar,
  MessageSquare,
  Hand,
  Music,
  Armchair,
  PartyPopper,
  Banknote,
  ShieldCheck,
  Coins,
  RefreshCw,
  Zap
} from 'lucide-react';
import {
  StudentSkillScores,
  ChatMessageItem,
  SkillKey,
  SkillSubmissionSummary
} from '../utils/eraverseFeatures';
import { PhysicalMoneyVaultCard } from './PhysicalMoneyVaultCard';
import type { MonthlyEraDollarEntry } from '../utils/eraverseClassroomAndMoney3D';
import { NATIVE_COURSE_DECKS, normalizeCourseLevel } from '../data/eraGamesCourseDecks';
import { useSyncedHamsterQuestions } from '../lib/useHamsterQuestionSync';

interface SportsSideActionsHudProps {
  inSportsZone: 'none' | 'football' | 'tennis' | 'pickleball' | 'playground';
  isCrouching: boolean;
  activeEmote?: 'none' | 'wave' | 'cheer' | 'dance' | 'sit' | 'highfive';
  footballGoals: number;
  aiFootballGoals: number;
  playerFootballTeam?: 'messi' | 'ronaldo';
  footballRunEnergy?: number;
  footballShotPower?: number;
  footballStreak?: number;
  footballPossessor?: 'none' | 'player' | 'messi' | 'ronaldo';
  pickleballScore: number;
  aiPickleballScore: number;
  tennisPlayerGames?: number;
  tennisAiGames?: number;
  tennisWaitingServe?: boolean;
  tennisRally?: number;
  tennisLastCall?: string | null;
  zoomSliderValue: number;
  onZoomChange: (val: number) => void;
  onJump: () => void;
  onToggleCrouch: () => void;
  onKick: () => void;
  onKickChargeStart?: () => void;
  onKickChargeRelease?: () => void;
  onFootballPass?: () => void;
  onOpenFootballQuiz?: () => void;
  onResetFootball?: () => void;
  onResetTennis?: () => void;
  onTennisPowerShot?: () => void;
  onTennisTacticalShot?: () => void;
  onHit: () => void;
  onTriggerEmote?: (emote: 'wave' | 'cheer' | 'dance' | 'sit') => void;
  hideScoreboard?: boolean;
}

export const SportsSideActionsHud: React.FC<SportsSideActionsHudProps> = ({
  inSportsZone,
  isCrouching,
  activeEmote = 'none',
  footballGoals,
  aiFootballGoals,
  playerFootballTeam = 'messi',
  footballRunEnergy = 0,
  footballShotPower = 0,
  footballStreak = 0,
  footballPossessor = 'none',
  pickleballScore,
  aiPickleballScore,
  tennisPlayerGames = 0,
  tennisAiGames = 0,
  tennisWaitingServe = false,
  tennisRally = 0,
  tennisLastCall = null,
  zoomSliderValue,
  onZoomChange,
  onJump,
  onToggleCrouch,
  onKick,
  onKickChargeStart,
  onKickChargeRelease,
  onFootballPass,
  onOpenFootballQuiz,
  onResetTennis,
  onTennisPowerShot,
  onTennisTacticalShot,
  onHit,
  onTriggerEmote,
  hideScoreboard = false
}) => {
  const [showEmotesTray, setShowEmotesTray] = useState<boolean>(false);
  const kickHoldingRef = React.useRef<boolean>(false);
  const rivalFootballId: 'messi' | 'ronaldo' = playerFootballTeam === 'messi' ? 'ronaldo' : 'messi';
  const teammateFootballLabel = playerFootballTeam === 'messi' ? 'Messi' : 'Ronaldo';
  const energyPct = Math.max(0, Math.min(100, Math.round(footballRunEnergy)));
  const formatTennisPoint = (pts: number, oppPts: number) => {
    if (pts >= 3 && oppPts >= 3) {
      if (pts === oppPts) return '40';
      return pts > oppPts ? 'AD' : '40';
    }
    return ['0', '15', '30', '40'][Math.min(3, Math.max(0, pts))];
  };
  const isDeuce = pickleballScore >= 3 && aiPickleballScore >= 3 && pickleballScore === aiPickleballScore;
  const playerTennisDisplay = formatTennisPoint(pickleballScore, aiPickleballScore);
  const coachTennisDisplay = formatTennisPoint(aiPickleballScore, pickleballScore);
  const energyEmpty = energyPct <= 0;
  return (
    <>
      {/* Live Sports Match Scoreboard Banner when on the Football Field or Era Tennis Court */}
      {!hideScoreboard && (inSportsZone === 'football' || inSportsZone === 'tennis' || inSportsZone === 'pickleball') && (
        <div className="eraverse-landscape-scoreboard absolute top-[calc(3.15rem+env(safe-area-inset-top,0px))] sm:top-[calc(4.5rem+env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 z-20 pointer-events-auto w-[min(95vw,26.5rem)]">
          {inSportsZone === 'football' ? (
            <div className="bg-slate-950/92 border border-emerald-400/70 rounded-xl sm:rounded-2xl px-2 py-1 sm:px-3.5 sm:py-2 text-white shadow-2xl flex flex-col gap-1 sm:gap-1.5">
              {/* Row 1: Team Messi vs Team Ronaldo Scoreboard (No Reset Button) */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-2">
                <div
                  className={`rounded-lg sm:rounded-xl px-1.5 py-0.5 sm:px-2 sm:py-1 border text-center transition-colors ${
                    playerFootballTeam === 'messi'
                      ? 'bg-sky-500/20 border-sky-400/80'
                      : 'bg-slate-900/80 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 leading-none">
                    <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider text-sky-300 truncate">
                      TEAM MESSI
                    </span>
                    {playerFootballTeam === 'messi' && (
                      <span className="px-1 py-0.5 rounded bg-emerald-400 text-slate-950 text-[6px] sm:text-[7px] font-black uppercase leading-none shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-base sm:text-2xl font-black text-white tabular-nums leading-none mt-0.5">
                    {footballGoals}
                  </div>
                </div>

                <div className="px-1 py-0.5 sm:px-1.5 sm:py-1 text-center shrink-0 min-w-[66px] sm:min-w-[78px]">
                  <div className="text-[7px] sm:text-[9px] font-black uppercase tracking-widest text-emerald-300 leading-none">
                    $5 / GOAL
                  </div>
                  {footballPossessor !== 'none' ? (
                    <div
                      className={`mt-0.5 sm:mt-1 inline-block px-1.5 py-0.5 rounded-md text-[7px] sm:text-[8px] font-black uppercase tracking-wider border leading-none ${
                        footballPossessor === rivalFootballId
                          ? 'bg-rose-500/25 border-rose-300/70 text-rose-200'
                          : footballPossessor === playerFootballTeam
                          ? 'bg-sky-500/25 border-sky-300/70 text-sky-200'
                          : 'bg-emerald-500/25 border-emerald-300/70 text-emerald-200'
                      }`}
                    >
                      {footballPossessor === 'player'
                        ? 'BALL: YOU'
                        : footballPossessor === 'messi'
                        ? 'BALL: MESSI'
                        : 'BALL: CR7'}
                    </div>
                  ) : (
                    <div className="mt-0.5 sm:mt-1 text-[8px] sm:text-[9px] font-black text-slate-400 leading-none">VS</div>
                  )}
                  {footballStreak >= 2 && (
                    <div className="mt-0.5 text-[7px] sm:text-[8px] font-black text-amber-300 leading-none">
                      {footballStreak}x RUN
                    </div>
                  )}
                </div>

                <div
                  className={`rounded-lg sm:rounded-xl px-1.5 py-0.5 sm:px-2 sm:py-1 border text-center transition-colors ${
                    playerFootballTeam === 'ronaldo'
                      ? 'bg-amber-500/20 border-amber-400/80'
                      : 'bg-slate-900/80 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 leading-none">
                    <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider text-amber-300 truncate">
                      TEAM CR7
                    </span>
                    {playerFootballTeam === 'ronaldo' && (
                      <span className="px-1 py-0.5 rounded bg-emerald-400 text-slate-950 text-[6px] sm:text-[7px] font-black uppercase leading-none shrink-0">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-base sm:text-2xl font-black text-white tabular-nums leading-none mt-0.5">
                    {aiFootballGoals}
                  </div>
                </div>
              </div>

              {/* Row 2: Run Stamina / Answer Question to Run */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                  <Zap className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${energyEmpty ? 'text-amber-400 animate-pulse' : 'text-emerald-300'}`} />
                  <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-slate-200 tabular-nums">
                    RUN {energyPct}%
                  </span>
                </div>
                <div className="relative h-1.5 sm:h-2 flex-1 rounded-full bg-slate-800 overflow-hidden border border-white/15">
                  <div
                    className={`h-full transition-[width] duration-150 ${
                      energyPct > 45
                        ? 'bg-gradient-to-r from-emerald-400 to-cyan-300'
                        : energyPct > 15
                        ? 'bg-amber-400'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${energyPct}%` }}
                  />
                </div>
                {onOpenFootballQuiz && (
                  <button
                    type="button"
                    onClick={onOpenFootballQuiz}
                    className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg text-[8px] sm:text-[10px] font-black uppercase tracking-wider cursor-pointer active:scale-95 shrink-0 transition-colors ${
                      energyEmpty
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 animate-pulse shadow-md'
                        : 'bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-200 border border-emerald-400/50'
                    }`}
                  >
                    {energyEmpty ? 'Quiz to Run' : 'Refill [R]'}
                  </button>
                )}
              </div>

              {footballShotPower > 0 && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-amber-300 shrink-0">
                    {footballShotPower >= 76 && footballShotPower <= 92 ? 'TIMED SHOT!' : 'SHOT POWER'}
                  </span>
                  <div className="relative h-1.5 sm:h-2 flex-1 rounded-full bg-slate-800 overflow-hidden border border-white/15">
                    <div
                      className="absolute top-0 bottom-0 bg-yellow-300/30 border-x border-yellow-300/80 z-10 pointer-events-none"
                      style={{ left: '76%', width: '16%' }}
                    />
                    <div
                      className={`h-full transition-[width] duration-75 ${
                        footballShotPower >= 76 && footballShotPower <= 92
                          ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400'
                          : footballShotPower > 92
                          ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                          : footballShotPower > 42
                          ? 'bg-gradient-to-r from-emerald-400 to-amber-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.round(footballShotPower))}%` }}
                    />
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-black tabular-nums text-white w-7 sm:w-8 text-right">
                    {Math.round(footballShotPower)}%
                  </span>
                </div>
              )}

              <div className="eraverse-landscape-hide hidden sm:block text-[9px] text-slate-300 font-bold text-center truncate leading-tight">
                Attack {playerFootballTeam === 'messi' ? 'EAST →' : '← WEST'} • Hold [F] Shoot • [Q] Pass {teammateFootballLabel} • [G] Lob • [R] Quiz
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/95 border border-emerald-400/80 rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-white shadow-2xl flex items-center justify-between gap-2 sm:gap-3.5">
              <div className="text-center shrink-0 min-w-[46px]">
                <div className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-emerald-300 leading-tight">
                  YOU
                </div>
                <div className="text-lg sm:text-2xl font-black text-white tabular-nums leading-none mt-0.5">
                  {playerTennisDisplay}
                </div>
                <div className="text-[8px] font-bold text-emerald-300/90 tabular-nums mt-0.5">
                  G:{tennisPlayerGames}
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-center min-w-0 flex-1">
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-emerald-300 truncate">
                    ERA TENNIS
                  </span>
                  {isDeuce && (
                    <span className="px-1.5 py-0.5 rounded-md bg-violet-500/30 border border-violet-300/65 text-[8px] sm:text-[9px] font-black text-violet-100 uppercase">
                      DEUCE
                    </span>
                  )}
                  {tennisRally >= 2 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-400/25 border border-amber-300/65 text-[9px] font-black text-amber-200 tabular-nums">
                      RALLY {tennisRally}x
                    </span>
                  )}
                  {tennisLastCall ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-400/25 border border-emerald-300/65 text-[8px] sm:text-[9px] font-black text-emerald-100 uppercase tracking-wider">
                      {tennisLastCall}
                    </span>
                  ) : tennisWaitingServe ? (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-400/25 border border-amber-300/65 text-[8px] sm:text-[9px] font-black text-amber-100 uppercase tracking-wider">
                      YOUR SERVE!
                    </span>
                  ) : null}
                </div>
                <div className="eraverse-landscape-hide text-[8px] sm:text-[9px] text-slate-200 font-bold truncate mt-0.5">
                  <span className="hidden sm:inline">Click Court to Aim • [G] Swing • [F] Power Smash • [Q] Drop/Lob</span>
                  <span className="sm:hidden">Tap Court to Aim • SWING • SMASH • DROP</span>
                </div>
              </div>
              <div className="text-center shrink-0 min-w-[46px]">
                <div className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-amber-300 leading-tight">
                  COACH
                </div>
                <div className="text-lg sm:text-2xl font-black text-white tabular-nums leading-none mt-0.5">
                  {coachTennisDisplay}
                </div>
                <div className="text-[8px] font-bold text-amber-300/90 tabular-nums mt-0.5">
                  G:{tennisAiGames}
                </div>
              </div>
              {onResetTennis && (
                <button
                  type="button"
                  onClick={onResetTennis}
                  title="New Serve / Fresh Rally"
                  className="px-2 py-1.5 rounded-xl bg-emerald-700/90 hover:bg-emerald-600 border border-emerald-300/40 text-[9px] sm:text-[10px] font-extrabold text-white uppercase tracking-wider cursor-pointer active:scale-95 shrink-0"
                >
                  Serve
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Right-Side Action Buttons Cluster (Emotes, Jump, Crouch, Kick, Swing + Desktop Zoom) */}
      <div className="absolute bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] right-[max(0.75rem,env(safe-area-inset-right,0px))] sm:bottom-6 sm:right-5 z-20 flex flex-col items-end gap-1.5 sm:gap-2.5 pointer-events-auto">
        {/* Compact Emote Controls Bar (2x2 compact grid on mobile so it never crosses into joystick/prompts) */}
        {onTriggerEmote && (
          <div className="flex flex-col items-end gap-1.5">
            {showEmotesTray && (
              <div className="bg-slate-950/95 border border-white/15 rounded-2xl p-1.5 shadow-2xl grid grid-cols-2 sm:flex sm:items-center gap-1">
                {(
                  [
                    { id: 'wave', label: 'Wave', keyHint: '1', Icon: Hand, activeCls: 'bg-sky-500 text-slate-950 border-sky-300' },
                    { id: 'cheer', label: 'Cheer', keyHint: '2', Icon: PartyPopper, activeCls: 'bg-amber-400 text-slate-950 border-amber-200' },
                    { id: 'dance', label: 'Dance', keyHint: '3', Icon: Music, activeCls: 'bg-fuchsia-400 text-slate-950 border-fuchsia-200' },
                    { id: 'sit', label: 'Sit', keyHint: '4', Icon: Armchair, activeCls: 'bg-emerald-400 text-slate-950 border-emerald-200' }
                  ] as const
                ).map(({ id, label, keyHint, Icon, activeCls }) => {
                  const isActive = activeEmote === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onTriggerEmote(id);
                        setShowEmotesTray(false);
                      }}
                      title={`${label} (Key: ${keyHint})`}
                      className={`px-2 py-1.5 sm:px-2.5 rounded-xl border text-[10px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
                        isActive
                          ? activeCls
                          : 'bg-slate-900/90 border-white/10 text-slate-200 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowEmotesTray((prev) => !prev)}
              title="Character Emotes (Keys 1-4: Wave, Cheer, Dance, Sit)"
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-xl transition-all cursor-pointer active:scale-95 ${
                showEmotesTray || activeEmote !== 'none'
                  ? 'bg-sky-500 text-slate-950 border-sky-200'
                  : 'bg-slate-950/90 border-white/20 text-slate-100 hover:border-sky-400/60 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>{activeEmote !== 'none' ? activeEmote : 'Emotes'}</span>
            </button>
          </div>
        )}

        {/* Camera Zoom Slider on Tablet/Desktop (Mobile uses 2-finger pinch or Settings Zoom) */}
        <div className="hidden sm:flex eraverse-landscape-hide bg-slate-950/90 border border-amber-500/40 rounded-2xl px-3 py-2 items-center gap-2.5 shadow-xl">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">Zoom</span>
          <input
            type="range"
            min={7}
            max={24}
            value={zoomSliderValue}
            onChange={(e) => onZoomChange(Number(e.target.value))}
            className="w-20 accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Action Cluster: 48x48px+ ergonomic touch targets on mobile, 64x64px on desktop */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5">
          {/* KICK / POWER SMASH BUTTON (F) */}
          <button
            type="button"
            onPointerDown={(e) => {
              if (inSportsZone === 'football' && onKickChargeStart) {
                e.preventDefault();
                kickHoldingRef.current = true;
                onKickChargeStart();
              }
            }}
            onPointerUp={() => {
              if (kickHoldingRef.current && onKickChargeRelease) {
                kickHoldingRef.current = false;
                onKickChargeRelease();
              }
            }}
            onPointerLeave={() => {
              if (kickHoldingRef.current && onKickChargeRelease) {
                kickHoldingRef.current = false;
                onKickChargeRelease();
              }
            }}
            onPointerCancel={() => {
              if (kickHoldingRef.current && onKickChargeRelease) {
                kickHoldingRef.current = false;
                onKickChargeRelease();
              }
            }}
            onClick={() => {
              if (inSportsZone === 'tennis' && onTennisPowerShot) {
                onTennisPowerShot();
              } else if (inSportsZone !== 'football' || !onKickChargeStart) {
                onKick();
              }
            }}
            title={
              inSportsZone === 'football'
                ? 'Tap for Crisp Shot • Hold to Charge Curving Power Shot (Key: F)'
                : inSportsZone === 'tennis'
                ? 'Power Topspin Drive / Overhead Smash (Key: F)'
                : 'Kick Football / Power Shot (Key: F)'
            }
            className={`eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer select-none ${
              footballShotPower > 0
                ? 'bg-amber-500 border-white text-slate-950 ring-4 ring-amber-400/50 scale-110'
                : inSportsZone === 'tennis'
                ? 'bg-amber-950/95 border-amber-400 text-amber-300 ring-2 sm:ring-4 ring-amber-400/35 scale-105'
                : inSportsZone === 'football'
                ? 'bg-[#3b1d06]/95 border-amber-400 text-amber-400 ring-2 sm:ring-4 ring-amber-400/30 scale-105'
                : 'bg-[#2a1505]/92 border-amber-500/80 text-amber-400 hover:border-amber-300'
            }`}
          >
            {inSportsZone === 'tennis' ? (
              <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
                <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
                <path d="M14.5 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM9 8.5c0-.8.7-1.5 1.5-1.5h3c.8 0 1.4.6 1.5 1.3l.8 4.2 3.7 1.8c.7.4 1 1.2.6 1.9-.4.7-1.2 1-1.9.6l-4.5-2.2-.7 5.4c-.1.8-.8 1.3-1.6 1.2-.8-.1-1.3-.8-1.2-1.6l.8-6.1-1.5-1.5V8.5ZM5.5 17a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
              </svg>
            )}
            <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">
              {footballShotPower > 0
                ? `${Math.round(footballShotPower)}%`
                : inSportsZone === 'tennis'
                ? 'SMASH'
                : inSportsZone === 'football' && footballPossessor === rivalFootballId
                ? 'TACKLE'
                : inSportsZone === 'football'
                ? 'SHOOT'
                : 'KICK'}
            </span>
          </button>

          {/* PASS (Football) / DROP-LOB (Tennis) / JUMP BUTTON */}
          {inSportsZone === 'football' && onFootballPass ? (
            <button
              type="button"
              onClick={onFootballPass}
              title={
                footballPossessor === playerFootballTeam
                  ? `Call for Through-Ball from ${teammateFootballLabel} (Key: Q)`
                  : `Pass to ${teammateFootballLabel} for 1-2 Play (Key: Q)`
              }
              className="eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-sky-950/95 border-2 border-sky-400 text-sky-300 ring-2 sm:ring-4 ring-sky-400/35 hover:border-sky-200 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
                <path d="M4 12a1 1 0 0 1 1-1h11.59l-3.3-3.29a1 1 0 1 1 1.42-1.42l5 5a1 1 0 0 1 0 1.42l-5 5a1 1 0 1 1-1.42-1.42L16.59 13H5a1 1 0 0 1-1-1Z" />
              </svg>
              <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">
                {footballPossessor === playerFootballTeam ? 'CALL' : 'PASS'}
              </span>
            </button>
          ) : inSportsZone === 'tennis' && onTennisTacticalShot ? (
            <button
              type="button"
              onClick={onTennisTacticalShot}
              title="Tactical Slice Drop Shot or High Lob (Key: Q)"
              className="eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-cyan-950/95 border-2 border-cyan-400 text-cyan-300 ring-2 sm:ring-4 ring-cyan-400/35 hover:border-cyan-200 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
                <path d="M4 17c2-6 6-10 11-10 2.5 0 4.5 1 6 3l-2 1.4C17.9 9.9 16.5 9.2 15 9.2c-3.8 0-7 3.1-8.8 8.3L4 17Zm13-1 3 3-3 3v-2h-5v-2h5v-2Z" />
              </svg>
              <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">
                DROP/LOB
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onJump}
              title="Jump / Header (Key: Space)"
              className="eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#2a1505]/92 border-2 border-amber-500/85 hover:border-amber-300 text-amber-400 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
                <path d="M12 2a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 2Zm-4.5 6.2 3.2-1.2h2.8l3.5 2.2c.6.4.8 1.2.4 1.8-.4.6-1.2.8-1.8.4l-2.1-1.3-.6 3.4 3.4 3.2c.6.5.6 1.4.1 2-.5.6-1.4.6-2 .1l-3.2-3-2 4.2c-.3.7-1.1 1-1.8.7-.7-.3-1-1.1-.7-1.8l2.5-5.3.4-2.8-1.4.5c-.7.3-1.5-.1-1.7-.8-.3-.7.1-1.5.8-1.7Z" />
              </svg>
              <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">JUMP</span>
            </button>
          )}

          {/* HIT / SWING / SERVE / LOB PASS BUTTON (G) */}
          <button
            type="button"
            onClick={onHit}
            title={
              inSportsZone === 'football'
                ? 'Chip / Lob Pass Over Goalkeeper (Key: G)'
                : tennisWaitingServe
                ? 'Launch Tennis Serve (Key: G or Click Court)'
                : 'Swing Tennis Racket / Topspin Return (Key: G or Click Court)'
            }
            className={`eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer ${
              inSportsZone === 'tennis' || inSportsZone === 'pickleball' || inSportsZone === 'football'
                ? 'bg-emerald-950/95 border-emerald-400 text-emerald-300 ring-2 sm:ring-4 ring-emerald-400/40 scale-105'
                : 'bg-[#2a1505]/92 border-amber-500/80 text-amber-400 hover:border-amber-300'
            }`}
          >
            <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
              <path d="M8.5 5A2.5 2.5 0 0 0 6 7.5v4.2l-1.3-.8a2 2 0 0 0-2.7.7c-.6.9-.3 2.1.6 2.7l5.2 3.5c1.2.8 2.6 1.2 4 1.2h3.2c2.8 0 5-2.2 5-5V9.5a2.5 2.5 0 0 0-4.3-1.7A2.5 2.5 0 0 0 12.2 6a2.5 2.5 0 0 0-3.7-1Z" />
            </svg>
            <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">
              {inSportsZone === 'football' ? 'LOB' : tennisWaitingServe && inSportsZone === 'tennis' ? 'SERVE' : 'SWING'}
            </span>
          </button>

          {/* CROUCH BUTTON (C) */}
          <button
            type="button"
            onClick={onToggleCrouch}
            title="Crouch / Slide Posture (Key: C)"
            className={`eraverse-landscape-action-btn w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer ${
              isCrouching
                ? 'bg-amber-500 text-slate-950 border-white ring-2 sm:ring-4 ring-amber-400/40'
                : 'bg-[#2a1505]/92 border-amber-500/85 hover:border-amber-300 text-amber-400'
            }`}
          >
            <svg className="w-4 h-4 sm:w-7 sm:h-7 fill-current" viewBox="0 0 24 24">
              <path d="M6.5 9a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Zm4.2 3.2h5.1l3.6 2.5c.6.4.8 1.3.4 1.9-.4.6-1.3.8-1.9.4L15 15h-3.2l-2.6 2.6H4.5c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5h3.8l2.4-2.4Z" />
            </svg>
            <span className="text-[7px] sm:text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">
              {isCrouching ? 'STAND' : 'CROUCH'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

interface ProximityEnglishChatProps {
  nearbyPartner: {
    id: string;
    name: string;
    cohort: string;
    roleTitle: string;
  } | null;
  playerName: string;
  messages: ChatMessageItem[];
  englishWarning: string | null;
  canSwitchCharacter?: boolean;
  onSendMessage: (text: string) => void;
  onSelectPartnerCharacter?: () => void;
  onClose: () => void;
}

export const ProximityEnglishChat: React.FC<ProximityEnglishChatProps> = ({
  nearbyPartner,
  playerName,
  messages,
  englishWarning,
  canSwitchCharacter = false,
  onSendMessage,
  onSelectPartnerCharacter,
  onClose
}) => {
  const [inputVal, setInputVal] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onSendMessage(inputVal);
    setInputVal('');
  };

  const isTeacher = nearbyPartner?.cohort.includes('TEACHER') || nearbyPartner?.name.toLowerCase().includes('jan');

  return (
    <div className="eraverse-landscape-panel absolute top-[calc(3.5rem+env(safe-area-inset-top,0px))] sm:top-[calc(4.75rem+env(safe-area-inset-top,0px))] left-[max(0.5rem,env(safe-area-inset-left,0px))] sm:left-4 z-30 w-[calc(100vw-1rem-env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px))] sm:w-full max-w-md pointer-events-auto">
      <div className="bg-slate-950/95 border border-sky-400/60 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden text-white max-h-[calc(100dvh-13rem)] sm:max-h-[75dvh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-4 py-3 border-b border-white/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${nearbyPartner ? 'bg-emerald-400' : 'bg-slate-500'}`} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <MessageCircle className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="font-extrabold text-xs text-white truncate">
                  {nearbyPartner ? `Chatting with ${nearbyPartner.name}` : 'English Campus Chat'}
                </span>
                {nearbyPartner && (
                  <span
                    className={`text-[9px] font-black px-2 py-0.5 rounded-md shrink-0 ${
                      isTeacher
                        ? 'bg-amber-400 text-slate-950'
                        : nearbyPartner.cohort === 'IELTS 2'
                        ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                        : 'bg-blue-500/25 text-blue-300 border border-blue-400/40'
                    }`}
                  >
                    {isTeacher ? 'Teacher' : nearbyPartner.cohort}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-sky-300 font-semibold truncate">
                🇬🇧 English Only Zone • Speak English with classmates
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {nearbyPartner && canSwitchCharacter && onSelectPartnerCharacter && (
              <button
                type="button"
                onClick={onSelectPartnerCharacter}
                className="bg-white/10 hover:bg-white/20 text-[10px] font-bold px-2 py-1 rounded-lg border border-white/15 cursor-pointer"
                title="Switch to preview this character (Super Admin)"
              >
                Preview {nearbyPartner.name}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[10px] font-bold text-slate-300 hover:text-white px-2 py-1 rounded-lg bg-white/5 cursor-pointer"
            >
              {isExpanded ? 'Minimize' : 'Expand'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-red-500/30 hover:text-red-300 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              title="Close Chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="p-3.5 space-y-2.5">
            {!nearbyPartner && (
              <div className="bg-blue-950/60 border border-blue-500/30 text-blue-200 p-3 rounded-2xl text-center space-y-1">
                <div className="font-extrabold text-xs text-white">No one nearby right now</div>
                <div className="text-[11px] text-slate-300">
                  Walk close to any classmate (Suzie, Kai, Sophia, Jack2, May, Dragon, Emily, Hailey, or Teacher Jan) to chat in English!
                </div>
              </div>
            )}

            {englishWarning && (
              <div className="bg-red-600/95 border border-red-300 text-white px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-extrabold shadow-lg">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{englishWarning}</span>
              </div>
            )}

            {nearbyPartner && (
              <>
                <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                  {messages.length === 0 ? (
                    <div className="text-[11px] text-slate-400 text-center py-2">
                      You are next to <strong className="text-white">{nearbyPartner.name}</strong>! Say hello in English below ({playerName}).
                    </div>
                  ) : (
                    messages.slice(-5).map((m) => (
                      <div
                        key={m.id}
                        className={`text-xs px-3 py-1.5 rounded-xl ${
                          m.isWarning
                            ? 'bg-red-950/90 border border-red-500/60 text-red-200 font-bold'
                            : m.senderName === playerName
                            ? 'bg-blue-600/30 border border-blue-400/40 text-blue-100 ml-6'
                            : 'bg-slate-800/90 border border-white/10 text-slate-100 mr-6'
                        }`}
                      >
                        <span className="font-extrabold text-sky-300 mr-1.5">{m.senderName}:</span>
                        <span>{m.text}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Hello! How is your IELTS prep?',
                    "Let's play football!",
                    "Let's check our Dashboard Hall!"
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onSendMessage(preset)}
                      className="text-[10px] font-bold bg-slate-900 hover:bg-blue-950 text-sky-300 border border-sky-500/30 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder={`Chat with ${nearbyPartner.name} in English only...`}
                    className="flex-1 bg-slate-900 border border-white/20 rounded-xl px-3.5 py-2 text-xs font-semibold text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1 cursor-pointer shadow-md shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export type DashboardModalType =
  | 'my_dashboard'
  | 'class_dashboard'
  | 'monthly_dollars_board'
  | 'listening_dashboard'
  | 'reading_dashboard'
  | 'writing_dashboard'
  | 'speaking_dashboard'
  | null;

interface DashboardHallModalsProps {
  activeModal: DashboardModalType;
  onClose: () => void;
  myStats: StudentSkillScores;
  classCohortLabel: string;
  classStudents: StudentSkillScores[];
  allCohortsStudents: StudentSkillScores[];
  isSuperAdminCharacter: boolean;
  activePlayerUid?: string;
  monthlyEraDollarsEntries?: MonthlyEraDollarEntry[];
  currentMonthLabel?: string;
  daysLeftInMonth?: number;
  onRefreshMonthlyBoard?: () => void | Promise<void>;
  onNavigateFullDashboard?: (userId?: string) => void;
  onOpenSkillPractice?: (skill: 'Listening' | 'Reading' | 'Writing' | 'Speaking') => void;
  onSelectAdminCohort?: (cohort: 'IELTS 1' | 'IELTS 2') => void;
}

const SKILL_ACTIVITY_CONFIG: Record<
  SkillKey,
  {
    activityTitle: string;
    chartTitle: string;
    capSkill: 'Listening' | 'Reading' | 'Writing' | 'Speaking';
    barColorClass: string;
    badgeBgClass: string;
    badgeTextClass: string;
    pillBorderClass: string;
    headerBtnClass: string;
  }
> = {
  reading: {
    activityTitle: 'Reading Activity',
    chartTitle: 'Reading',
    capSkill: 'Reading',
    barColorClass: 'bg-blue-500',
    badgeBgClass: 'bg-blue-50',
    badgeTextClass: 'text-blue-600',
    pillBorderClass: 'border-blue-200',
    headerBtnClass: 'bg-blue-600 hover:bg-blue-700'
  },
  listening: {
    activityTitle: 'Listening Activity',
    chartTitle: 'Listening',
    capSkill: 'Listening',
    barColorClass: 'bg-emerald-500',
    badgeBgClass: 'bg-emerald-50',
    badgeTextClass: 'text-emerald-600',
    pillBorderClass: 'border-emerald-200',
    headerBtnClass: 'bg-emerald-600 hover:bg-emerald-700'
  },
  writing: {
    activityTitle: 'Writing Activity',
    chartTitle: 'Writing',
    capSkill: 'Writing',
    barColorClass: 'bg-purple-500',
    badgeBgClass: 'bg-purple-50',
    badgeTextClass: 'text-purple-600',
    pillBorderClass: 'border-purple-200',
    headerBtnClass: 'bg-purple-600 hover:bg-purple-700'
  },
  speaking: {
    activityTitle: 'Speaking Activity',
    chartTitle: 'Speaking',
    capSkill: 'Speaking',
    barColorClass: 'bg-orange-500',
    badgeBgClass: 'bg-orange-50',
    badgeTextClass: 'text-orange-600',
    pillBorderClass: 'border-orange-200',
    headerBtnClass: 'bg-orange-600 hover:bg-orange-700'
  }
};

// Accurate Vertical Bar Graph Component (Matches /src/pages/ielts/Dashboard.tsx lines 750–811 & Screenshot 3)
const SkillScoreBarGraphCard: React.FC<{
  skill: SkillKey;
  submissions: SkillSubmissionSummary[];
}> = ({ skill, submissions }) => {
  const cfg = SKILL_ACTIVITY_CONFIG[skill];
  const chronological = [...submissions].slice(0, 5).reverse();
  const recentScore = submissions.length > 0 ? submissions[0].bandScore : null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div className="flex justify-between items-start mb-6">
        <div>
          <span className="font-extrabold text-slate-900 text-lg block">{cfg.chartTitle}</span>
          <span className="text-xs text-slate-500 font-medium">Recent Score</span>
        </div>
        <div className={`px-3 py-1 rounded-xl ${cfg.badgeBgClass} border ${cfg.pillBorderClass}`}>
          <span className={`text-2xl font-black ${cfg.badgeTextClass}`}>
            {recentScore !== null ? recentScore.toFixed(1) : '-'}
          </span>
        </div>
      </div>

      <div className="h-44 flex items-end gap-3 pt-6 px-2 border-b border-slate-100 relative">
        {/* Background dashed grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-4">
          <div className="border-b border-dashed border-slate-200 w-full h-0" />
          <div className="border-b border-dashed border-slate-200 w-full h-0" />
          <div className="border-b border-dashed border-slate-200 w-full h-0" />
          <div className="border-b border-dashed border-slate-200 w-full h-0" />
        </div>

        {chronological.length > 0 ? (
          chronological.map((sub, i) => {
            const score = sub.bandScore || 0;
            const heightPercent = Math.max(12, Math.min(100, (score / 9) * 100));
            return (
              <div key={sub.id || i} className="flex-1 flex flex-col items-center gap-2 z-10 h-full justify-end group relative">
                <span className="text-[11px] font-extrabold text-slate-700">{score.toFixed(1)}</span>
                <div className="w-full max-w-[36px] bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden">
                  <div
                    className={`w-full ${cfg.barColorClass} rounded-t-lg transition-all duration-500`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 truncate max-w-[68px]" title={sub.title}>
                  {sub.title.replace(/^IELTS\s+(Reading|Listening|Writing|Speaking)\s+/i, '')}
                </span>
              </div>
            );
          })
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 z-10">
            No data available
          </div>
        )}
      </div>
    </div>
  );
};

// Accurate Activity Table Component (Matches Screenshot 4: "Reading Activity", "TEST NAME", "SCORE")
const SkillActivityTableCard: React.FC<{
  title: string;
  submissions: SkillSubmissionSummary[];
}> = ({ title, submissions }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-extrabold text-slate-900 text-lg">{title}</h3>
        <span className="text-xs font-bold text-slate-400">{submissions.length} Tests</span>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 text-slate-400 text-[11px] font-extrabold uppercase tracking-wider">
              <th className="py-3 px-5">Test Name</th>
              <th className="py-3 px-5 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {submissions.length > 0 ? (
              submissions.slice(0, 6).map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-slate-800">{sub.title}</td>
                  <td className="py-3.5 px-5 text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold bg-slate-100 text-slate-800">
                      {sub.bandScore.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="py-8 text-center text-slate-400 text-sm">
                  No tests completed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const DashboardHallModals: React.FC<DashboardHallModalsProps> = ({
  activeModal,
  onClose,
  myStats,
  classCohortLabel,
  classStudents,
  allCohortsStudents,
  isSuperAdminCharacter,
  activePlayerUid,
  monthlyEraDollarsEntries = [],
  currentMonthLabel = 'Current Month',
  daysLeftInMonth = 0,
  onRefreshMonthlyBoard,
  onNavigateFullDashboard,
  onOpenSkillPractice,
  onSelectAdminCohort
}) => {
  const [teacherCohortTab, setTeacherCohortTab] = useState<'IELTS 1' | 'IELTS 2'>(
    classCohortLabel === 'IELTS 2' ? 'IELTS 2' : 'IELTS 1'
  );
  const [monthlyClassFilter, setMonthlyClassFilter] = useState<string>('ALL');
  const [syncingMonthly, setSyncingMonthly] = useState<boolean>(false);
  const [personalTab, setPersonalTab] = useState<'overview' | SkillKey>('overview');
  const [selectedVideoSub, setSelectedVideoSub] = useState<SkillSubmissionSummary | null>(null);
  const [selectedFeedbackSub, setSelectedFeedbackSub] = useState<SkillSubmissionSummary | null>(null);

  useEffect(() => {
    setTeacherCohortTab(classCohortLabel === 'IELTS 2' ? 'IELTS 2' : 'IELTS 1');
  }, [classCohortLabel]);

  useEffect(() => {
    if (activeModal === 'listening_dashboard') setPersonalTab('listening');
    else if (activeModal === 'reading_dashboard') setPersonalTab('reading');
    else if (activeModal === 'writing_dashboard') setPersonalTab('writing');
    else if (activeModal === 'speaking_dashboard') setPersonalTab('speaking');
    else if (activeModal === 'my_dashboard') setPersonalTab('overview');
  }, [activeModal]);

  if (!activeModal) return null;

  const isPersonalOrSkillModal =
    activeModal === 'my_dashboard' ||
    activeModal === 'listening_dashboard' ||
    activeModal === 'reading_dashboard' ||
    activeModal === 'writing_dashboard' ||
    activeModal === 'speaking_dashboard';

  if (isPersonalOrSkillModal) {
    const activeSkillCfg = personalTab !== 'overview' ? SKILL_ACTIVITY_CONFIG[personalTab] : null;
    const readingSubs = myStats.recentSubmissions.filter((s) => s.skill === 'reading');
    const listeningSubs = myStats.recentSubmissions.filter((s) => s.skill === 'listening');
    const writingSubs = myStats.recentSubmissions.filter((s) => s.skill === 'writing');
    const speakingSubs = myStats.recentSubmissions.filter((s) => s.skill === 'speaking');
    const onlineSpeakingSubs = speakingSubs.filter((s) => !s.isOfflineSpeaking);
    const offlineSpeakingSubs = speakingSubs.filter((s) => s.isOfflineSpeaking);

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
        <div className="bg-slate-50 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1E4DB7] via-blue-600 to-indigo-700 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-base text-white border-2 border-white/40 shadow-lg shrink-0"
                style={{ backgroundColor: myStats.shirtColor }}
              >
                {myStats.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-blue-200">
                    PERSONALIZED IELTS ACTIVITY &amp; SCORE GRAPHS
                  </span>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                    {myStats.cohort}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {myStats.name}&apos;s {activeSkillCfg ? activeSkillCfg.activityTitle : 'IELTS Dashboard'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block bg-white/15 border border-white/25 rounded-2xl px-4 py-1.5 text-center">
                <div className="text-[9px] font-extrabold uppercase tracking-widest text-amber-300">OVERALL BAND</div>
                <div className="text-xl font-black text-white">{myStats.overall.toFixed(1)}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Interactive Activity Tabs: All 4 Skills Overview + Reading Activity + Listening Activity + Writing Activity + Speaking (Online & Offline) */}
          <div className="px-6 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'overview', label: 'All 4 Skills Activity', icon: Sparkles },
                  { id: 'reading', label: `Reading Activity (${myStats.reading.toFixed(1)})`, icon: BookOpen },
                  { id: 'listening', label: `Listening Activity (${myStats.listening.toFixed(1)})`, icon: Headphones },
                  { id: 'writing', label: `Writing Activity (${myStats.writing.toFixed(1)})`, icon: PenTool },
                  { id: 'speaking', label: `Speaking Online & Offline (${myStats.speaking.toFixed(1)})`, icon: Mic }
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = personalTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPersonalTab(id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-extrabold text-xs transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#1E4DB7] text-white border-[#1E4DB7] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-6">
            {personalTab === 'overview' ? (
              <>
                {/* Accumulated Physical Money Vault & Monthly EraDollars */}
                <PhysicalMoneyVaultCard
                  userId={activePlayerUid}
                  isAdmin={isSuperAdminCharacter}
                  compact
                />

                {/* 4 Accurate Vertical Bar Graphs Row (Reading, Listening, Writing, Speaking) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <SkillScoreBarGraphCard skill="reading" submissions={readingSubs} />
                  <SkillScoreBarGraphCard skill="listening" submissions={listeningSubs} />
                  <SkillScoreBarGraphCard skill="writing" submissions={writingSubs} />
                  <SkillScoreBarGraphCard skill="speaking" submissions={speakingSubs} />
                </div>

                {/* Activity Tables Row: Reading Activity, Listening Activity, Writing Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <SkillActivityTableCard title="Reading Activity" submissions={readingSubs} />
                  <SkillActivityTableCard title="Listening Activity" submissions={listeningSubs} />
                  <SkillActivityTableCard title="Writing Activity" submissions={writingSubs} />
                </div>
              </>
            ) : personalTab !== 'speaking' ? (
              /* Dedicated Reading Activity, Listening Activity, or Writing Activity View (Bar Graph + Test Name & Score Table) */
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SkillScoreBarGraphCard
                    skill={personalTab}
                    submissions={
                      personalTab === 'reading'
                        ? readingSubs
                        : personalTab === 'listening'
                        ? listeningSubs
                        : writingSubs
                    }
                  />
                  <SkillActivityTableCard
                    title={SKILL_ACTIVITY_CONFIG[personalTab].activityTitle}
                    submissions={
                      personalTab === 'reading'
                        ? readingSubs
                        : personalTab === 'listening'
                        ? listeningSubs
                        : writingSubs
                    }
                  />
                </div>

                {onOpenSkillPractice && activeSkillCfg && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSkillPractice(activeSkillCfg.capSkill);
                      }}
                      className={`px-4 py-2.5 rounded-xl font-extrabold text-xs text-white ${activeSkillCfg.headerBtnClass} flex items-center gap-1.5 cursor-pointer shadow`}
                    >
                      <span>Practice {activeSkillCfg.capSkill} Tests Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {/* Speaking Section (Shown in Speaking tab AND at the bottom of Overview tab): Both Online & Offline Speaking with Video Thumbnails */}
            {(personalTab === 'speaking' || personalTab === 'overview') && (
              <div className="space-y-6">
                {personalTab === 'speaking' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <SkillScoreBarGraphCard skill="speaking" submissions={speakingSubs} />
                    <SkillActivityTableCard title="Online Speaking Tests" submissions={onlineSpeakingSubs} />
                  </div>
                )}

                {/* Offline Speaking Assignments with Video Thumbnails (Exact match to Screenshot 5) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/40">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100">
                        <Video className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-lg">Offline Speaking Assignments</h3>
                        <p className="text-xs text-slate-500">
                          Face-to-face speaking tests &amp; video recordings with teacher feedback
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                      {offlineSpeakingSubs.length} Video Record{offlineSpeakingSubs.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {offlineSpeakingSubs.map((sub) => {
                      const thumbUrl = sub.thumbnailInfo?.imageUrl;
                      const mins = sub.timeSpent ? Math.round(sub.timeSpent / 60) : 15;
                      return (
                        <div
                          key={sub.id}
                          className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300 flex flex-col"
                        >
                          {/* Video Thumbnail Container */}
                          <div
                            onClick={() => setSelectedVideoSub(sub)}
                            className="aspect-video bg-slate-900 relative overflow-hidden cursor-pointer flex items-center justify-center"
                          >
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt={sub.title}
                                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 flex items-center justify-center relative">
                                <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                  <Video className="w-8 h-8 text-slate-400" />
                                </div>
                              </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                            {/* Top-Left "Offline Test" Badge */}
                            <div className="absolute top-3 left-3 z-20">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-black/80 text-white border border-white/15">
                                Offline Test
                              </span>
                            </div>

                            {/* Center Play Button + WATCH VIDEO */}
                            <div className="relative z-10 flex flex-col items-center gap-1.5">
                              <div className="w-12 h-12 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-orange-500 transition-all">
                                <Play className="w-5 h-5 fill-current ml-0.5" />
                              </div>
                              <span className="text-[11px] font-extrabold text-white tracking-wider uppercase bg-black/75 px-2.5 py-0.5 rounded">
                                Watch Video
                              </span>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <h4 className="font-extrabold text-slate-900 text-base">{sub.title}</h4>
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-extrabold bg-orange-50 text-orange-700 border border-orange-200/70 shrink-0">
                                  Band {sub.bandScore.toFixed(1)}
                                </span>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mt-2">
                              <div className="flex items-center gap-3 font-semibold">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  {mins}m
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                  {sub.dateStr}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedFeedbackSub(sub)}
                                className="inline-flex items-center gap-1.5 font-extrabold text-slate-700 hover:text-orange-600 transition-colors bg-slate-50 hover:bg-orange-50 px-2.5 py-1.5 rounded-lg border border-slate-200/80 hover:border-orange-200 cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Feedback</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Open Full Personal Dashboard Button (Admin Only; Students stay in EraVerse) */}
            <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                Back to 3D Dashboard Hall
              </button>
              {onNavigateFullDashboard && (
                <button
                  type="button"
                  onClick={() => onNavigateFullDashboard(myStats.userId)}
                  className="px-6 py-3 rounded-xl font-extrabold text-xs bg-[#1E4DB7] hover:bg-blue-800 text-white flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>Open Full {myStats.name}&apos;s IELTS Dashboard Page</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Video Player Sub-Modal for Offline Speaking Assignments */}
        {selectedVideoSub && (
          <div
            className="fixed inset-0 z-60 bg-slate-950/85 flex items-center justify-center p-4"
            onClick={() => setSelectedVideoSub(null)}
          >
            <div
              className="bg-slate-900 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-700 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base">
                      {myStats.name} — {selectedVideoSub.title} (Band {selectedVideoSub.bandScore.toFixed(1)})
                    </h3>
                    <p className="text-xs text-slate-400">Offline Speaking Video Recording • {selectedVideoSub.dateStr}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVideoSub(null)}
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="aspect-video bg-black w-full relative flex items-center justify-center">
                {selectedVideoSub.thumbnailInfo?.embedUrl &&
                (selectedVideoSub.thumbnailInfo.type === 'youtube' ||
                  selectedVideoSub.thumbnailInfo.type === 'drive') ? (
                  <iframe
                    src={selectedVideoSub.thumbnailInfo.embedUrl}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={selectedVideoSub.title}
                  />
                ) : selectedVideoSub.audioUrl && selectedVideoSub.thumbnailInfo?.type === 'video' ? (
                  <video src={selectedVideoSub.audioUrl} controls autoPlay className="w-full h-full" />
                ) : (
                  <div className="text-center p-8 space-y-3">
                    <div className="w-16 h-16 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center mx-auto">
                      <Video className="w-8 h-8" />
                    </div>
                    <div className="text-white font-extrabold text-base">
                      Offline Speaking Recording — {selectedVideoSub.title}
                    </div>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      {selectedVideoSub.audioUrl
                        ? 'Click below to open the external recording link or open your full IELTS Dashboard.'
                        : `Recorded during ${myStats.cohort} Offline Speaking assessment (${selectedVideoSub.dateStr}).`}
                    </p>
                    {selectedVideoSub.audioUrl && (
                      <a
                        href={selectedVideoSub.audioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs"
                      >
                        <span>Open Video Recording</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Teacher Feedback Sub-Modal for Offline Speaking */}
        {selectedFeedbackSub && (
          <div
            className="fixed inset-0 z-60 bg-slate-950/80 flex items-center justify-center p-4"
            onClick={() => setSelectedFeedbackSub(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                    OFFLINE SPEAKING EVALUATION
                  </span>
                  <h4 className="font-extrabold text-lg text-slate-900">
                    {selectedFeedbackSub.title} — Band {selectedFeedbackSub.bandScore.toFixed(1)}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackSub(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {selectedFeedbackSub.feedback ||
                  `Evaluated by Teacher Jan: Clear pronunciation and steady pacing on ${selectedFeedbackSub.title}. Band Score: ${selectedFeedbackSub.bandScore.toFixed(1)}.`}
              </div>
              {selectedFeedbackSub.vietnameseTranslation && (
                <div className="bg-orange-50/70 border border-orange-200/80 rounded-xl p-4 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  <div className="font-extrabold text-orange-800 mb-1 uppercase">Vietnamese Translation</div>
                  {selectedFeedbackSub.vietnameseTranslation}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackSub(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeModal === 'monthly_dollars_board') {
    const classTabs = ['ALL', 'IELTS 1', 'IELTS 2', 'PET', 'KET', 'FLYERS', 'MOVERS', 'STARTERS'];
    const filteredEntries =
      monthlyClassFilter === 'ALL'
        ? monthlyEraDollarsEntries
        : monthlyEraDollarsEntries.filter(
            (e) => e.cohort.toUpperCase() === monthlyClassFilter
          );

    const hasRealActiveUid = Boolean(
      activePlayerUid && activePlayerUid !== 'guest' && !activePlayerUid.startsWith('ielts')
    );
    const activePlayerIndex = monthlyEraDollarsEntries.findIndex((e) =>
      hasRealActiveUid
        ? e.uid === activePlayerUid || e.id === activePlayerUid
        : e.name.trim().toLowerCase() === myStats.name.trim().toLowerCase()
    );
    const activePlayerEntry = activePlayerIndex >= 0 ? monthlyEraDollarsEntries[activePlayerIndex] : null;
    const totalMonthlyEarned = monthlyEraDollarsEntries.reduce((sum, e) => sum + e.monthlyDollars, 0);

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
        <div className="bg-slate-950 rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl border-2 border-emerald-400/60 overflow-hidden text-white">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 px-6 py-5 border-b border-emerald-400/30 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
                <Banknote className="w-6 h-6 text-emerald-300" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300">
                    WEST QUAD GENERAL BOARD • PET ↔ MOVERS PLAZA
                  </span>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md bg-amber-400/15 text-amber-200 border border-amber-400/35">
                    {currentMonthLabel} • RESETS IN {daysLeftInMonth} {daysLeftInMonth === 1 ? 'DAY' : 'DAYS'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  General Monthly EraDollars Leaderboard ({monthlyEraDollarsEntries.length} Students)
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Info & Filter Bar */}
          <div className="px-6 py-3.5 bg-slate-900/90 border-b border-emerald-500/20 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-100">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Shows <strong>new EraDollars earned this month</strong> across all classes. Admin &amp; Teacher Jan infinite dollars are excluded. Previous months roll into <strong>My Dashboard Vault</strong>.
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-extrabold flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  Campus Month Total: ${totalMonthlyEarned.toLocaleString()}
                </span>
                {activePlayerEntry && !isSuperAdminCharacter && (
                  <span className="px-3 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-200">
                    Your Rank: #{activePlayerIndex + 1} (+${activePlayerEntry.monthlyDollars.toLocaleString()})
                  </span>
                )}
                {onRefreshMonthlyBoard && (
                  <button
                    type="button"
                    disabled={syncingMonthly}
                    onClick={async () => {
                      setSyncingMonthly(true);
                      try {
                        await onRefreshMonthlyBoard();
                      } finally {
                        setSyncingMonthly(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingMonthly ? 'animate-spin' : ''}`} />
                    {syncingMonthly ? 'Syncing…' : 'Sync Live'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {classTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMonthlyClassFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wide cursor-pointer transition-all ${
                    monthlyClassFilter === tab
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-emerald-200 border border-emerald-500/25 hover:bg-slate-700'
                  }`}
                >
                  {tab === 'ALL' ? 'All Classes' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="p-6 overflow-y-auto flex-1">
            <div className="overflow-x-auto rounded-2xl border border-emerald-500/30 bg-slate-900/60">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-emerald-300 text-[11px] font-black uppercase tracking-wider border-b border-emerald-500/25">
                    <th className="py-3.5 px-4">Rank</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Class</th>
                    <th className="py-3.5 px-4 text-right">New This Month</th>
                    <th className="py-3.5 px-4 text-right">Wallet</th>
                    <th className="py-3.5 px-4 text-right">My Dashboard Vault</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold">
                        No students found in {monthlyClassFilter}.
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry, idx) => {
                      const isMe =
                        !isSuperAdminCharacter &&
                        (hasRealActiveUid
                          ? entry.uid === activePlayerUid || entry.id === activePlayerUid
                          : entry.name.trim().toLowerCase() === myStats.name.trim().toLowerCase());
                      const rank = idx + 1;
                      return (
                        <tr
                          key={`${entry.uid}-${idx}`}
                          className={
                            isMe
                              ? 'bg-emerald-500/20 border-l-4 border-l-amber-400'
                              : idx % 2 === 0
                              ? 'bg-slate-900/40 hover:bg-slate-800/50'
                              : 'bg-slate-900/20 hover:bg-slate-800/50'
                          }
                        >
                          <td className="py-3 px-4 font-black text-base">
                            {rank === 1 ? (
                              <span className="text-amber-300">🥇 #1</span>
                            ) : rank === 2 ? (
                              <span className="text-slate-200">🥈 #2</span>
                            ) : rank === 3 ? (
                              <span className="text-orange-300">🥉 #3</span>
                            ) : (
                              <span className="text-slate-400">#{rank}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-bold text-white">
                            <span>{entry.name}</span>
                            {isMe && (
                              <span className="ml-2 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                                YOU
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-slate-800 text-cyan-200 border border-slate-700">
                              {entry.cohort}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-black text-emerald-300 text-base tabular-nums">
                            +${entry.monthlyDollars.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-sky-200 tabular-nums">
                            ${(entry.walletDollars || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-amber-200 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Coins className="w-3.5 h-3.5 text-amber-400" />
                              ${entry.accumulatedVaultDollars.toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3.5 bg-slate-900 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              Monthly rankings automatically archive into each student&apos;s <strong className="text-white">My Dashboard Physical Money Vault</strong> on the 1st of every month.
            </span>
            {onNavigateFullDashboard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateFullDashboard(activePlayerUid);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                Open My Dashboard Vault
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // HOLOGRAPHIC FOUNTAIN CLASS LEADERBOARD MODAL (Filtered strictly to the user's real class: IELTS 1 sees ONLY IELTS 1, IELTS 2 sees ONLY IELTS 2)
  const activeCohort = isSuperAdminCharacter ? teacherCohortTab : classCohortLabel;
  const displayedStudents = isSuperAdminCharacter
    ? allCohortsStudents.filter((s) => s.cohort === teacherCohortTab)
    : classStudents;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
      <div className="bg-slate-950 rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl border-2 border-cyan-400/60 overflow-hidden text-white">
        {/* Holographic Header */}
        <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-emerald-950 px-6 py-5 border-b border-cyan-400/30 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-300">
                  ✦ CENTRAL FOUNTAIN HOLOGRAPHIC PROJECTION
                </span>
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                  {`${activeCohort} LEADERBOARD`}
                </span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                {`Top Students - ${activeCohort} (${displayedStudents.length} Students)`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subheader note */}
        <div className="px-6 py-3.5 bg-slate-900/90 border-b border-cyan-500/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-100">
            <Users className="w-4 h-4 text-cyan-400" />
            {isSuperAdminCharacter ? (
              <span>
                Inspecting <strong>{activeCohort}</strong> Leaderboard ({displayedStudents.length} Students). Admin can switch between IELTS 1 and IELTS 2.
              </span>
            ) : (
              <span>
                Your Class Group Leaderboard: <strong>{classCohortLabel}</strong> ({displayedStudents.length} Students) ranked by Reading, Listening, Writing &amp; Speaking.
              </span>
            )}
          </div>

          {isSuperAdminCharacter && (
            <div className="flex items-center gap-1.5">
              {(['IELTS 1', 'IELTS 2'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setTeacherCohortTab(tab);
                    onSelectAdminCohort?.(tab);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                    teacherCohortTab === tab
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-cyan-200 border border-cyan-500/30 hover:bg-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scores Table */}
        <div className="p-6 overflow-y-auto">
          <div className="overflow-x-auto rounded-2xl border border-cyan-500/30 bg-slate-900/60">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-cyan-300 text-[11px] font-black uppercase tracking-wider border-b border-cyan-500/25">
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4 text-center text-blue-300">Reading</th>
                  <th className="py-3.5 px-4 text-center text-teal-300">Listening</th>
                  <th className="py-3.5 px-4 text-center text-amber-300">Writing</th>
                  <th className="py-3.5 px-4 text-center text-purple-300">Speaking</th>
                  <th className="py-3.5 px-4 text-center text-emerald-300">Overall Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {displayedStudents.map((st, idx) => {
                  const isCurrentPlayer = st.name.toLowerCase() === myStats.name.toLowerCase();
                  const fullLabel = st.fullName || st.name;
                  return (
                    <tr
                      key={st.id}
                      className={
                        isCurrentPlayer
                          ? 'bg-cyan-950/80 font-extrabold'
                          : idx % 2 === 0
                          ? 'bg-slate-900/40 hover:bg-slate-800/60'
                          : 'bg-slate-900/80 hover:bg-slate-800/60'
                      }
                    >
                      <td className="py-3.5 px-4 font-bold text-cyan-300">
                        {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : `#${idx + 1}`}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0 shadow-xs"
                            style={{ backgroundColor: st.shirtColor }}
                          >
                            {st.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-white">{fullLabel}</span>
                              {isCurrentPlayer && (
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950">
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-400">
                              {st.roleTitle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg ${
                            st.cohort === 'IELTS 2'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                          }`}
                        >
                          {st.cohort}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-extrabold text-blue-300">{st.reading.toFixed(1)}</td>
                      <td className="py-3.5 px-4 text-center font-extrabold text-teal-300">{st.listening.toFixed(1)}</td>
                      <td className="py-3.5 px-4 text-center font-extrabold text-amber-300">{st.writing.toFixed(1)}</td>
                      <td className="py-3.5 px-4 text-center font-extrabold text-purple-300">{st.speaking.toFixed(1)}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs">
                          ★ {st.overall.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CharacterInteractionCardProps {
  character: {
    id: string;
    name: string;
    cohort: string;
    roleTitle: string;
    motto?: string;
  };
  onChat: () => void;
  onWave: () => void;
  onHighFive: () => void;
  onClose: () => void;
}

export const CharacterInteractionCard: React.FC<CharacterInteractionCardProps> = ({
  character,
  onChat,
  onWave,
  onHighFive,
  onClose
}) => {
  const isTeacher =
    character.cohort.toUpperCase().includes('TEACHER') ||
    character.cohort.toUpperCase().includes('ADMIN') ||
    character.name.toLowerCase().includes('teacher jan');
  const displayCohort = isTeacher ? 'Teacher' : character.cohort;

  return (
    <div className="absolute bottom-[154px] md:bottom-20 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-[min(92vw,23rem)]">
      <div className="bg-slate-950/95 border border-white/15 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="min-w-0 flex items-center gap-2">
            <div
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isTeacher
                  ? 'bg-amber-400'
                  : character.cohort === 'IELTS 2'
                  ? 'bg-emerald-400'
                  : 'bg-sky-400'
              }`}
            />
            <span className="font-extrabold text-sm text-white truncate">{character.name}</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                isTeacher
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                  : character.cohort === 'IELTS 2'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
              }`}
            >
              {displayCohort}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interaction menu"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onChat}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition-transform active:scale-95 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Chat</span>
          </button>
          <button
            type="button"
            onClick={onWave}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-transform active:scale-95 cursor-pointer"
          >
            <Hand className="w-3.5 h-3.5 shrink-0" />
            <span>Wave</span>
          </button>
          <button
            type="button"
            onClick={onHighFive}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>High-Five</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface FootballRunQuizModalProps {
  open: boolean;
  courseLevel: string;
  team: 'messi' | 'ronaldo';
  onClose: () => void;
  onAnsweredCorrect: () => void;
}

export const FootballRunQuizModal: React.FC<FootballRunQuizModalProps> = ({
  open,
  courseLevel,
  team,
  onClose,
  onAnsweredCorrect
}) => {
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const normalizedCourse = React.useMemo(
    () => normalizeCourseLevel(courseLevel),
    [courseLevel]
  );
  const {
    questions: syncedQuestions,
    isSyncing,
    refreshNow
  } = useSyncedHamsterQuestions(normalizedCourse);

  const pool = React.useMemo(() => {
    const matching = NATIVE_COURSE_DECKS.filter((d) => d.course === normalizedCourse).flatMap((d) => d.questions);
    const nativeFallback = matching.length > 0 ? matching : NATIVE_COURSE_DECKS.flatMap((d) => d.questions);
    const seen = new Set<string>();
    const combined: Array<{ id: string; prompt: string; options: string[]; correctIndex: number }> = [];
    for (const q of [...syncedQuestions, ...nativeFallback]) {
      const key = q.prompt.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!key || seen.has(key)) continue;
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) continue;
      seen.add(key);
      combined.push({
        id: q.id,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex
      });
    }
    return combined;
  }, [normalizedCourse, syncedQuestions]);

  useEffect(() => {
    if (open && pool.length > 0) {
      setQuestionIdx(Math.floor(Math.random() * pool.length));
      setSelectedIdx(null);
      setStatus('idle');
    }
  }, [open, normalizedCourse]);

  if (!open || pool.length === 0) return null;
  const q = pool[questionIdx % pool.length];

  const handleChoose = (idx: number) => {
    if (status !== 'idle') return;
    setSelectedIdx(idx);
    if (idx === q.correctIndex) {
      setStatus('correct');
      setTimeout(() => {
        onAnsweredCorrect();
      }, 650);
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    setQuestionIdx((i) => (i + 1 + Math.floor(Math.random() * Math.max(1, pool.length - 1))) % pool.length);
    setSelectedIdx(null);
    setStatus('idle');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-emerald-400/50 text-white shadow-2xl overflow-hidden">
        <div
          className={`px-4 sm:px-5 py-3 flex items-center justify-between gap-2 shrink-0 ${
            team === 'messi' ? 'bg-sky-600/30' : 'bg-amber-600/30'
          } border-b border-white/10`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <Zap className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0 overflow-hidden">
              <h3 className="text-sm font-black uppercase tracking-wider leading-tight truncate">
                Answer to Run
              </h3>
              <p className="text-[11px] font-semibold text-slate-300 leading-tight truncate">
                {team === 'messi' ? 'Team Messi' : 'Team Ronaldo'} • {normalizedCourse}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void refreshNow()}
              disabled={isSyncing}
              title="Sync latest questions from hamsterenglish.online"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          <div className="text-base font-extrabold leading-snug text-white break-words">
            {q.prompt}
          </div>

          <div className="grid grid-cols-1 gap-2">
            {q.options.map((opt, idx) => {
              const isPicked = selectedIdx === idx;
              const isCorrectOpt = idx === q.correctIndex;
              let btnClass = 'bg-slate-800/90 hover:bg-slate-700 border-white/15 text-white';
              if (status === 'correct' && isCorrectOpt) {
                btnClass = 'bg-emerald-500 border-emerald-300 text-slate-950 font-black';
              } else if (status === 'wrong' && isPicked) {
                btnClass = 'bg-rose-500/80 border-rose-300 text-white';
              } else if (status === 'wrong' && isCorrectOpt) {
                btnClass = 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200';
              }
              return (
                <button
                  key={`${q.id}-${idx}`}
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer active:scale-[0.98] ${btnClass}`}
                >
                  <span className="inline-block w-6 font-black opacity-75">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {status === 'correct' && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-400/60 px-3.5 py-2.5 text-sm font-black text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Run energy restored to 100%!</span>
            </div>
          )}

          {status === 'wrong' && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-rose-500/20 border border-rose-400/50 px-3.5 py-2 text-xs font-bold text-rose-100">
                Not quite — try another question to unlock running.
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-wider cursor-pointer active:scale-95"
              >
                Next Question
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
