import React, { useEffect, useRef, useState } from 'react';
import {
  Map,
  Compass,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  PawPrint,
  Target,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Clock,
  RotateCw,
  Trash2,
  X,
  Trophy,
  Flame,
  Navigation,
  Users,
  Volume2,
  VolumeX
} from 'lucide-react';
import {
  COMPANION_PETS,
  CourseLevel,
  DailyQuestItem,
  DailyQuestState,
  DORM_FURNITURE_CATALOG,
  DormFurnitureType,
  DormThemeId,
  FOOTBALL_WORD_GOAL_BANK,
  PetSpeciesId,
  pickSprintQuestions,
  StudentDormState,
  StudentLifeProfile
} from '../utils/eraverseQuestsAndLife';
import { DORM_THEME_PALETTES, SkyPresetMode } from '../utils/eraverseWorldUpgrades';
import { LivePeerSummary } from '../utils/eraverseMultiplayer';
import { useSyncedHamsterQuestions } from '../lib/useHamsterQuestionSync';
import { normalizeCourseLevel } from '../data/eraGamesCourseDecks';

export interface MinimapLandmark {
  id: string;
  label: string;
  shortLabel: string;
  x: number;
  z: number;
  color: string;
  category: 'academic' | 'campus' | 'activity';
}

export const CAMPUS_FAST_TRAVEL_LANDMARKS: MinimapLandmark[] = [
  { id: 'dashboard', label: 'My Dashboard', shortLabel: 'My Dashboard', x: 0, z: -50, color: '#4F46E5', category: 'academic' },
  { id: 'practice_tests', label: 'Practice Test Arena', shortLabel: 'Practice', x: 40, z: -30, color: '#2563EB', category: 'academic' },
  { id: 'homework', label: 'Homework Hub', shortLabel: 'Homework', x: -40, z: -30, color: '#D97706', category: 'academic' },
  { id: 'reading', label: 'ERA SHOP', shortLabel: 'ERA SHOP', x: 44, z: 30, color: '#DB2777', category: 'campus' },
  { id: 'speaking', label: 'EraGames Arcade', shortLabel: 'EraGames', x: -44, z: 30, color: '#7C3AED', category: 'campus' },
  { id: 'listening', label: 'Era Gallery', shortLabel: 'Gallery', x: 0, z: 50, color: '#0891B2', category: 'campus' },
  { id: 'class_starters', label: 'Starters Classroom', shortLabel: 'Starters', x: -68, z: -26, color: '#0EA5E9', category: 'academic' },
  { id: 'class_movers', label: 'Movers Classroom', shortLabel: 'Movers', x: -92, z: -26, color: '#F97316', category: 'academic' },
  { id: 'class_flyers', label: 'Flyers Classroom', shortLabel: 'Flyers', x: -116, z: -26, color: '#10B981', category: 'academic' },
  { id: 'class_ket', label: 'KET Classroom', shortLabel: 'KET', x: -68, z: 26, color: '#E11D48', category: 'academic' },
  { id: 'class_pet', label: 'PET Classroom', shortLabel: 'PET', x: -92, z: 26, color: '#0D9488', category: 'academic' },
  { id: 'class_ielts1', label: 'IELTS 1 Classroom', shortLabel: 'IELTS 1', x: -116, z: 26, color: '#4F46E5', category: 'academic' },
  { id: 'class_ielts2', label: 'IELTS 2 Classroom', shortLabel: 'IELTS 2', x: -142, z: 26, color: '#7C3AED', category: 'academic' },
  { id: 'monthly_dollars_board', label: 'Monthly EraDollars Board', shortLabel: '$ Board', x: -92, z: 0, color: '#10B981', category: 'campus' },
  { id: 'sports_football', label: 'Football Pitch', shortLabel: 'Football', x: -88, z: 66.5, color: '#16A34A', category: 'activity' },
  { id: 'sports_tennis', label: 'Era Tennis Court', shortLabel: 'Tennis', x: -46, z: 66.5, color: '#10B981', category: 'activity' },
  { id: 'mega_stadium', label: 'Mega Battle Stadium', shortLabel: 'Mega Stadium', x: 76, z: -69, color: '#EC4899', category: 'activity' },
  { id: 'town_supermarket', label: 'ERA Supermarket', shortLabel: 'Supermarket', x: -116, z: -94, color: '#16A34A', category: 'campus' },
  { id: 'town_toy_shop', label: 'ERA Toy Shop', shortLabel: 'Toy Shop', x: -86, z: -94, color: '#2563EB', category: 'campus' },
  { id: 'town_gift_shop', label: 'ERA Gift Shop', shortLabel: 'Gift Shop', x: -56, z: -94, color: '#EC4899', category: 'campus' },
  { id: 'north_cafe', label: 'ERA Café', shortLabel: 'ERA Café', x: -31, z: -94, color: '#F59E0B', category: 'campus' },
  { id: 'town_bakery', label: 'ERA Bakery', shortLabel: 'Bakery', x: -6, z: -94, color: '#EA580C', category: 'campus' },
  { id: 'north_bookshop', label: 'ERA Bookshop', shortLabel: 'Bookshop', x: 20, z: -94, color: '#D97706', category: 'academic' },
  { id: 'town_pet_shop', label: 'ERA Pet Shop', shortLabel: 'Pet Shop', x: -124, z: -128, color: '#0D9488', category: 'campus' },
  { id: 'town_flower_shop', label: 'ERA Flower Shop', shortLabel: 'Flower Shop', x: -98, z: -128, color: '#E11D48', category: 'campus' },
  { id: 'town_ice_cream', label: 'ERA Ice Cream Shop', shortLabel: 'Ice Cream', x: -72, z: -128, color: '#06B6D4', category: 'campus' },
  { id: 'town_restaurant', label: 'ERA Restaurant', shortLabel: 'Restaurant', x: -46, z: -128, color: '#DC2626', category: 'campus' },
  { id: 'town_pharmacy', label: 'ERA Pharmacy', shortLabel: 'Pharmacy', x: -20, z: -128, color: '#059669', category: 'campus' },
  { id: 'town_post_office', label: 'ERA Post Office', shortLabel: 'Post Office', x: 6, z: -128, color: '#1D4ED8', category: 'campus' },
  { id: 'town_cinema', label: 'ERA Cinema', shortLabel: 'Cinema', x: 32, z: -128, color: '#9333EA', category: 'campus' },
  { id: 'town_bank', label: 'ERA Bank', shortLabel: 'Bank', x: 58, z: -128, color: '#B45309', category: 'campus' },
  { id: 'fishing_lagoon', label: 'East Beach Lagoon', shortLabel: 'Fishing', x: 108, z: 16, color: '#06B6D4', category: 'activity' },
  { id: 'cable_car', label: 'Mountain Cable Car', shortLabel: 'Cable Car', x: -148, z: 46, color: '#F59E0B', category: 'activity' }
];

// ============================================================================
// 1. INTERACTIVE CAMPUS MINIMAP + ONE-CLICK FAST TRAVEL OVERLAY
// ============================================================================
interface MinimapProps {
  playerPosRef: React.MutableRefObject<{ x: number; z: number; rotY: number }>;
  livePeers: LivePeerSummary[];
  trackedTargetId: string | null;
  expanded: boolean;
  onToggleExpand: () => void;
  onFastTravel: (landmarkId: string) => void;
  insideBuildingName: string | null;
}

export const EraVerseMinimapWidget: React.FC<MinimapProps> = ({
  playerPosRef,
  livePeers,
  trackedTargetId,
  expanded,
  onToggleExpand,
  onFastTravel,
  insideBuildingName
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const draw = () => {
      if (document.hidden) return;
      if (
        !expanded &&
        typeof window !== 'undefined' &&
        (window.innerWidth < 768 || window.innerHeight <= 500)
      ) {
        return;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Campus island map bounds: X in [-175, 135], Z in [-142, 115]
          const minX = -175;
          const maxX = 135;
          const minZ = -142;
          const maxZ = 115;
          const toMx = (wx: number) => ((wx - minX) / (maxX - minX)) * w;
          const toMy = (wz: number) => ((wz - minZ) / (maxZ - minZ)) * h;

          // Ocean background
          ctx.fillStyle = '#0c4a6e';
          ctx.fillRect(0, 0, w, h);

          // Island landmass
          ctx.fillStyle = '#14532d';
          ctx.beginPath();
          ctx.roundRect(w * 0.05, h * 0.04, w * 0.86, h * 0.88, 16);
          ctx.fill();

          // East beach sand & lagoon strip
          ctx.fillStyle = '#d97706';
          ctx.globalAlpha = 0.35;
          ctx.fillRect(toMx(96), h * 0.14, w * 0.12, h * 0.72);
          ctx.globalAlpha = 1;

          // North Metropolitan Boulevard & North Campus Avenue Road Loop
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
          ctx.lineWidth = expanded ? 5.5 : 3.2;
          ctx.beginPath();
          ctx.moveTo(toMx(-152), toMy(-112));
          ctx.lineTo(toMx(112), toMy(-112));
          ctx.moveTo(toMx(-146), toMy(-76));
          ctx.lineTo(toMx(44), toMy(-76));
          ctx.moveTo(toMx(-146), toMy(-76));
          ctx.lineTo(toMx(-146), toMy(-112));
          ctx.moveTo(toMx(44), toMy(-76));
          ctx.lineTo(toMx(44), toMy(-112));
          ctx.stroke();

          // Emerald Protected Bike Lane along North Campus Avenue
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.88)';
          ctx.lineWidth = expanded ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.moveTo(toMx(-146), toMy(-69));
          ctx.lineTo(toMx(44), toMy(-69));
          ctx.stroke();

          // Central Plaza & Academic Promenades
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
          ctx.lineWidth = expanded ? 5 : 3;
          ctx.beginPath();
          ctx.moveTo(toMx(-145), toMy(0));
          ctx.lineTo(toMx(95), toMy(0));
          ctx.moveTo(toMx(0), toMy(-76));
          ctx.lineTo(toMx(0), toMy(55));
          ctx.stroke();

          ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
          ctx.beginPath();
          ctx.arc(toMx(0), toMy(0), expanded ? 18 : 10, 0, Math.PI * 2);
          ctx.fill();

          // Relocated South-West Beachside Football Stadium Pitch Footprint (X: -110..-66, Z: 53.5..79.5)
          const fpX1 = toMx(-110);
          const fpY1 = toMy(53.5);
          const fpW = toMx(-66) - fpX1;
          const fpH = toMy(79.5) - fpY1;
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(fpX1, fpY1, fpW, fpH);
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
          ctx.lineWidth = expanded ? 1.5 : 1;
          ctx.strokeRect(fpX1, fpY1, fpW, fpH);
          ctx.beginPath();
          ctx.moveTo(fpX1 + fpW / 2, fpY1);
          ctx.lineTo(fpX1 + fpW / 2, fpY1 + fpH);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(fpX1 + fpW / 2, fpY1 + fpH / 2, Math.max(2, fpH * 0.2), 0, Math.PI * 2);
          ctx.stroke();

          // Relocated Open Era Tennis Court Footprint right next to Football Pitch (X: -55.5..-36.5, Z: 51..82)
          const tcX1 = toMx(-55.5);
          const tcY1 = toMy(51.0);
          const tcW = toMx(-36.5) - tcX1;
          const tcH = toMy(82.0) - tcY1;
          ctx.fillStyle = '#10b981';
          ctx.fillRect(tcX1, tcY1, tcW, tcH);
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
          ctx.lineWidth = expanded ? 1.4 : 0.9;
          ctx.strokeRect(tcX1 + tcW * 0.14, tcY1 + tcH * 0.11, tcW * 0.72, tcH * 0.78);
          ctx.beginPath();
          ctx.moveTo(tcX1 + tcW * 0.08, tcY1 + tcH / 2);
          ctx.lineTo(tcX1 + tcW * 0.92, tcY1 + tcH / 2);
          ctx.stroke();

          // Landmarks
          CAMPUS_FAST_TRAVEL_LANDMARKS.forEach((lm) => {
            const mx = toMx(lm.x);
            const my = toMy(lm.z);
            const isTracked = lm.id === trackedTargetId;

            if (isTracked) {
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(mx, my, expanded ? 10 : 7, 0, Math.PI * 2);
              ctx.stroke();
            }

            ctx.fillStyle = lm.color;
            ctx.beginPath();
            ctx.arc(mx, my, expanded ? 5.2 : 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();

            if (expanded) {
              ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
              ctx.fillStyle = '#f8fafc';
              ctx.textAlign = 'center';
              ctx.fillText(lm.shortLabel, mx, my - 8);
            }
          });

          // Live multiplayer classmates
          livePeers.forEach((peer) => {
            if (peer.zone !== 'campus') return;
            const px = toMx(peer.x);
            const py = toMy(peer.z);
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(px, py, expanded ? 4.5 : 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          });

          // Local Player dot + directional heading cone
          const p = playerPosRef.current;
          const pmx = toMx(p.x);
          const pmy = toMy(p.z);
          const headingX = Math.sin(p.rotY);
          const headingZ = Math.cos(p.rotY);

          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.beginPath();
          ctx.moveTo(pmx, pmy);
          const ang = Math.atan2(headingZ, headingX);
          ctx.arc(pmx, pmy, expanded ? 18 : 12, ang - 0.45, ang + 0.45);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(pmx, pmy, expanded ? 5.5 : 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    };
    draw();
    const redrawMs = typeof window !== 'undefined' && window.innerWidth < 1024 ? 360 : 240;
    const intervalId = window.setInterval(draw, redrawMs);
    return () => window.clearInterval(intervalId);
  }, [expanded, livePeers, trackedTargetId, playerPosRef]);

  if (!expanded) {
    return (
      <div className="hidden md:flex eraverse-landscape-hide flex-col bg-slate-950/92 border border-white/15 rounded-2xl p-2 shadow-2xl pointer-events-auto w-[176px]">
        <div className="flex items-center justify-between px-1 pb-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span className="truncate max-w-[96px]">{insideBuildingName || 'Campus Map'}</span>
          </div>
          <button
            type="button"
            onClick={onToggleExpand}
            className="text-[10px] font-bold text-sky-300 hover:text-white px-1.5 py-0.5 rounded-md bg-white/5 hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            Travel
          </button>
        </div>
        <button
          type="button"
          onClick={onToggleExpand}
          className="relative rounded-xl overflow-hidden border border-white/10 cursor-pointer group"
          title="Open Campus Map & Fast Travel"
        >
          <canvas ref={canvasRef} width={160} height={116} className="block w-full h-[116px]" />
          <span className="absolute bottom-1 right-1 text-[9px] font-bold text-white bg-slate-950/85 px-1.5 py-0.5 rounded-md border border-white/10 group-hover:bg-sky-600 transition-colors">
            Fast Travel
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-2.5 sm:p-6 eraverse-safe-top eraverse-safe-bottom eraverse-safe-x pointer-events-auto">
      <div className="bg-slate-950 border border-white/15 rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[92dvh] overflow-y-auto shadow-2xl text-white">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Map className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="text-base font-extrabold tracking-tight">EraVerse Campus Map & Fast Travel</h2>
              <p className="text-xs text-slate-400">
                Click any classroom, campus building, or activity zone to travel instantly.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleExpand}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3 rounded-2xl overflow-hidden border border-white/15 bg-slate-900">
            <canvas ref={canvasRef} width={480} height={330} className="block w-full h-auto" />
            <div className="px-3 py-2 bg-slate-900 border-t border-white/10 flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 inline-block" /> You
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Live Classmates ({livePeers.length})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-yellow-400 inline-block" /> Daily Quest Beacon
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-2 max-h-[370px] overflow-y-auto pr-1">
            {CAMPUS_FAST_TRAVEL_LANDMARKS.map((lm) => {
              const isTracked = lm.id === trackedTargetId;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    onFastTravel(lm.id);
                    onToggleExpand();
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isTracked
                      ? 'bg-amber-500/15 border-amber-400/60 text-white'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: lm.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{lm.label}</div>
                      {isTracked && (
                        <div className="text-[10px] font-semibold text-amber-300">Active Daily Quest</div>
                      )}
                    </div>
                  </div>
                  <Navigation className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. DAILY ENGLISH QUESTS DRAWER
// ============================================================================
interface DailyQuestsPanelProps {
  open: boolean;
  onClose: () => void;
  questState: DailyQuestState;
  lifeProfile: StudentLifeProfile;
  trackedQuestId: string | null;
  onTrackQuest: (quest: DailyQuestItem) => void;
  onLaunchQuestAction: (quest: DailyQuestItem) => void;
  onClaimQuest: (questId: string) => void;
  onRefreshRealSubmissions: () => void;
}

export const DailyQuestsPanel: React.FC<DailyQuestsPanelProps> = ({
  open,
  onClose,
  questState,
  lifeProfile,
  trackedQuestId,
  onTrackQuest,
  onLaunchQuestAction,
  onClaimQuest,
  onRefreshRealSubmissions
}) => {
  if (!open) return null;
  const completedCount = questState.quests.filter((q) => q.completed).length;
  const level = Math.floor(lifeProfile.campusXp / 200) + 1;
  const xpIntoLevel = lifeProfile.campusXp % 200;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-5 pointer-events-auto">
      <div className="bg-slate-950 border border-white/15 rounded-3xl w-full max-w-xl max-h-[88vh] overflow-y-auto shadow-2xl text-white">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">Daily English Quests</h2>
              <p className="text-xs text-slate-400">
                Complete all 3 missions to grow your study streak & earn Era Dollars.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Streak & Campus Level Bar */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-white/10 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-950 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daily Streak</div>
              <div className="text-lg font-black text-amber-300 tabular-nums">
                {lifeProfile.questStreak} {lifeProfile.questStreak === 1 ? 'Day' : 'Days'}
              </div>
            </div>
            <Flame className="w-6 h-6 text-amber-400" />
          </div>
          <div className="rounded-2xl bg-slate-950 border border-white/10 px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              <span>Campus Level {level}</span>
              <span className="tabular-nums text-sky-300">{xpIntoLevel}/200 XP</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, (xpIntoLevel / 200) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3 Daily Quests */}
        <div className="p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold">
              Today&apos;s Progress: <strong className="text-white tabular-nums">{completedCount}/3</strong>
            </span>
            <button
              type="button"
              onClick={onRefreshRealSubmissions}
              className="text-sky-300 hover:text-sky-200 font-bold cursor-pointer"
            >
              Sync IELTS/Cambridge Work
            </button>
          </div>

          {questState.quests.map((q) => {
            const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
            const isTracked = trackedQuestId === q.id;
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  q.claimed
                    ? 'bg-emerald-950/25 border-emerald-500/30'
                    : q.completed
                    ? 'bg-amber-950/25 border-amber-400/50'
                    : 'bg-slate-900/90 border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white flex items-center gap-2">
                      {q.claimed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      <span>{q.title}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{q.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-black text-emerald-300 tabular-nums">+${q.dollarReward}</div>
                    <div className="text-[11px] font-bold text-sky-300 tabular-nums">+{q.xpReward} XP</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        q.completed ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-300 tabular-nums">
                    {q.progress}/{q.target}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onTrackQuest(q)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer whitespace-nowrap ${
                      isTracked
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                    }`}
                  >
                    {isTracked ? `Beacon Active · ${q.targetLabel}` : `Guide to ${q.targetLabel}`}
                  </button>

                  {q.claimed ? (
                    <span className="text-xs font-extrabold text-emerald-400 px-2">Reward Claimed</span>
                  ) : q.completed ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(q.id)}
                      className="text-xs font-extrabold px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      Claim +${q.dollarReward} & +{q.xpReward} XP
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onLaunchQuestAction(q)}
                      className="text-xs font-extrabold px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      {q.kind === 'classroom_sprint'
                        ? 'Start 3-Question Sprint'
                        : q.kind === 'academic_sync'
                        ? 'Go to Practice Arena'
                        : 'Start Activity'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. CLASSROOM 3-QUESTION ENGLISH SPRINT MODAL
// ============================================================================
interface ClassroomSprintModalProps {
  open: boolean;
  courseLevel: CourseLevel;
  dateKey: string;
  onClose: () => void;
  onCompleteSprint: (correctCount: number) => void;
}

export const ClassroomSprintModal: React.FC<ClassroomSprintModalProps> = ({
  open,
  courseLevel,
  dateKey,
  onClose,
  onCompleteSprint
}) => {
  const normalizedLevel = normalizeCourseLevel(courseLevel);
  const { questions: syncedQuestions } = useSyncedHamsterQuestions(normalizedLevel);
  const questions = React.useMemo(() => {
    const base = pickSprintQuestions(courseLevel, dateKey, 3);
    if (syncedQuestions.length === 0) return base;
    // Rotate live hamsterenglish.online questions deterministically by dateKey so every day feels fresh
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) {
      hash = (hash * 31 + dateKey.charCodeAt(i)) | 0;
    }
    const start = Math.abs(hash) % syncedQuestions.length;
    const pickedLive = [];
    for (let i = 0; i < Math.min(2, syncedQuestions.length); i++) {
      const item = syncedQuestions[(start + i) % syncedQuestions.length];
      pickedLive.push({
        id: item.id,
        prompt: item.prompt,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: `Synced from ${item.sourceTitle}.`
      });
    }
    const combined = [...pickedLive, ...base];
    const seen = new Set<string>();
    return combined
      .filter((q) => {
        const key = q.prompt.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 3);
  }, [courseLevel, dateKey, syncedQuestions]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (open) {
      setIdx(0);
      setSelected(null);
      setScore(0);
      setFinished(false);
    }
  }, [open, courseLevel, dateKey]);

  if (!open) return null;
  const q = questions[idx];

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      onCompleteSprint(score);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-slate-950 border border-white/15 rounded-3xl w-full max-w-lg shadow-2xl text-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-slate-900">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
              {courseLevel} Classroom Sprint
            </div>
            <h3 className="text-base font-extrabold">
              {finished ? 'Sprint Complete' : `Question ${idx + 1} of ${questions.length}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {finished ? (
            <div className="text-center py-4">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <div className="text-2xl font-black tabular-nums">
                {score} / {questions.length} Correct
              </div>
              <p className="text-sm text-slate-300 mt-1.5">
                Great practice! Your Classroom Sprint progress has been recorded.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm cursor-pointer"
              >
                Return to Campus
              </button>
            </div>
          ) : (
            <>
              <p className="text-base font-bold leading-snug text-white mb-4">{q.prompt}</p>
              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isPicked = selected === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  let cls = 'bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-100';
                  if (selected !== null) {
                    if (isCorrect) cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
                    else if (isPicked) cls = 'bg-rose-500/20 border-rose-400 text-rose-200';
                    else cls = 'bg-slate-900/50 border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleChoose(oIdx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="mt-4 p-3.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-300 leading-relaxed">{q.explanation}</p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {idx + 1 < questions.length ? 'Next' : 'Finish'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. FOOTBALL ENGLISH WORD-GOAL CHALLENGE MODAL
// ============================================================================
interface FootballWordGoalModalProps {
  open: boolean;
  onClose: () => void;
  onGoalScored: (totalGoals: number) => void;
}

export const FootballWordGoalModal: React.FC<FootballWordGoalModalProps> = ({
  open,
  onClose,
  onGoalScored
}) => {
  const [round, setRound] = useState(0);
  const [goals, setGoals] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'goal' | 'saved'>('none');
  const [shuffledOpts, setShuffledOpts] = useState<Array<{ text: string; correct: boolean }>>([]);

  const activeChallenge = FOOTBALL_WORD_GOAL_BANK[round % FOOTBALL_WORD_GOAL_BANK.length];

  useEffect(() => {
    if (!open) return;
    const items = activeChallenge.options.map((text, i) => ({
      text,
      correct: i === activeChallenge.correctIndex
    }));
    // Deterministic shuffle per round
    const shift = (round * 3 + 1) % items.length;
    setShuffledOpts([...items.slice(shift), ...items.slice(0, shift)]);
    setFeedback('none');
  }, [open, round, activeChallenge]);

  useEffect(() => {
    if (open) {
      setRound(0);
      setGoals(0);
      setFeedback('none');
    }
  }, [open]);

  if (!open) return null;

  const handleShoot = (correct: boolean) => {
    if (feedback !== 'none') return;
    if (correct) {
      const nextGoals = goals + 1;
      setGoals(nextGoals);
      setFeedback('goal');
      onGoalScored(nextGoals);
    } else {
      setFeedback('saved');
    }
    window.setTimeout(() => {
      setRound((r) => r + 1);
    }, 950);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-slate-950 border border-emerald-400/35 rounded-3xl w-full max-w-lg shadow-2xl text-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-emerald-950/60 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-extrabold">Football English Word-Goal</h3>
              <p className="text-xs text-emerald-200/80">
                Pick the right word to bend your shot past the keeper (+$4 & +12 XP per goal)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Target Zone: <strong className="text-amber-300">{activeChallenge.zoneLabel}</strong>
            </span>
            <span className="text-sm font-black text-emerald-400 tabular-nums">
              Goals Scored: {goals}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-white/10 p-4 text-center mb-4">
            <div className="text-xs uppercase tracking-wider font-bold text-sky-400 mb-1">
              English Power Shot Prompt
            </div>
            <div className="text-lg font-extrabold text-white">{activeChallenge.cue}</div>
          </div>

          {feedback !== 'none' && (
            <div
              className={`mb-4 rounded-xl px-4 py-2.5 text-center text-sm font-extrabold ${
                feedback === 'goal'
                  ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-300'
                  : 'bg-rose-500/20 border border-rose-400/60 text-rose-300'
              }`}
            >
              {feedback === 'goal'
                ? 'GOAL! Top-corner strike (+$4 Era Dollars, +12 XP)'
                : 'Saved by the keeper! Next ball coming up...'}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {shuffledOpts.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleShoot(opt.correct)}
                className="py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-emerald-600 hover:text-slate-950 border border-white/15 font-extrabold text-sm transition-colors cursor-pointer"
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. ADOPTABLE 3D COMPANION PET STUDIO MODAL
// ============================================================================
interface CompanionPetModalProps {
  open: boolean;
  onClose: () => void;
  lifeProfile: StudentLifeProfile;
  eraDollars: number;
  isSuperAdmin: boolean;
  onAdoptPet: (petId: PetSpeciesId) => void;
  onEquipPet: (petId: PetSpeciesId | null, customName: string) => void;
}

export const CompanionPetModal: React.FC<CompanionPetModalProps> = ({
  open,
  onClose,
  lifeProfile,
  eraDollars,
  isSuperAdmin,
  onAdoptPet,
  onEquipPet
}) => {
  const [petNameInput, setPetNameInput] = useState(lifeProfile.petName || 'Buddy');

  useEffect(() => {
    if (open) {
      setPetNameInput(lifeProfile.petName || 'Buddy');
    }
  }, [open, lifeProfile.petName]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-5 pointer-events-auto">
      <div className="bg-slate-950 border border-white/15 rounded-3xl w-full max-w-2xl max-h-[88vh] overflow-y-auto shadow-2xl text-white">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <PawPrint className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-extrabold">Campus Companion Pets</h2>
              <p className="text-xs text-slate-400">
                Adopt a 3D companion that trots or flies beside you—and appears live to classmates!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {/* Custom Pet Name Input */}
          <div className="mb-4 flex flex-wrap items-center gap-2.5 bg-slate-900 border border-white/10 rounded-2xl p-3">
            <label className="text-xs font-bold text-slate-300 whitespace-nowrap">Pet Name:</label>
            <input
              type="text"
              maxLength={18}
              value={petNameInput}
              onChange={(e) => setPetNameInput(e.target.value)}
              placeholder="Name your companion..."
              className="flex-1 min-w-[140px] bg-slate-950 border border-white/15 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-400"
            />
            {lifeProfile.equippedPet && (
              <button
                type="button"
                onClick={() => onEquipPet(lifeProfile.equippedPet, petNameInput)}
                className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs cursor-pointer whitespace-nowrap"
              >
                Update Name
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COMPANION_PETS.map((pet) => {
              const owned =
                isSuperAdmin ||
                lifeProfile.ownedPets.includes(pet.id) ||
                (pet.streakUnlock !== undefined && lifeProfile.questStreak >= pet.streakUnlock);
              const equipped = lifeProfile.equippedPet === pet.id;
              const canAfford = isSuperAdmin || eraDollars >= pet.priceDollars;

              return (
                <div
                  key={pet.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    equipped
                      ? 'bg-amber-500/15 border-amber-400/70'
                      : 'bg-slate-900 border-white/10'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: pet.accentHex }}
                        />
                        <h3 className="text-sm font-extrabold text-white">{pet.name}</h3>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400">
                        {pet.flying ? 'Flying' : 'Ground'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{pet.tagline}</p>
                    {pet.streakUnlock && !owned && (
                      <p className="text-[11px] font-semibold text-amber-300 mt-1.5">
                        Free at {pet.streakUnlock}-day streak (or adopt for ${pet.priceDollars})
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {equipped ? (
                      <button
                        type="button"
                        onClick={() => onEquipPet(null, petNameInput)}
                        className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
                      >
                        Rest Pet
                      </button>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onEquipPet(pet.id, petNameInput)}
                        className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs cursor-pointer"
                      >
                        Bring Along
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onAdoptPet(pet.id)}
                        className={`w-full py-2 rounded-xl font-extrabold text-xs cursor-pointer ${
                          canAfford
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Adopt for ${pet.priceDollars}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. MY STUDY ROOM DECORATOR DOCK (VISIBLE INSIDE MY_DORM)
// ============================================================================
interface StudyDormDecoratorPanelProps {
  visible: boolean;
  dormState: StudentDormState;
  eraDollars: number;
  isSuperAdmin: boolean;
  onPlaceFurniture: (type: DormFurnitureType) => void;
  onRotateLast: () => void;
  onRemoveLast: () => void;
  onChangeTheme: (theme: DormThemeId) => void;
}

export const StudyDormDecoratorPanel: React.FC<StudyDormDecoratorPanelProps> = ({
  visible,
  dormState,
  eraDollars,
  isSuperAdmin,
  onPlaceFurniture,
  onRotateLast,
  onRemoveLast,
  onChangeTheme
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  if (!visible) return null;

  return (
    <div className="absolute left-2.5 sm:left-4 top-14 sm:top-20 z-20 w-[min(17rem,calc(100vw-1.25rem))] sm:w-68 bg-slate-950/95 border border-white/15 rounded-2xl shadow-2xl text-white pointer-events-auto overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-900 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Home className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-extrabold">My Dashboard Studio</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="text-slate-300 hover:text-white cursor-pointer"
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-3 space-y-3 max-h-[42dvh] sm:max-h-[62vh] overflow-y-auto">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Room Theme
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(DORM_THEME_PALETTES) as DormThemeId[]).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onChangeTheme(tid)}
                  className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold border cursor-pointer truncate ${
                    dormState.theme === tid
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {DORM_THEME_PALETTES[tid].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRotateLast}
              disabled={dormState.placedItems.length === 0}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 text-sky-400" />
              <span>Rotate Last</span>
            </button>
            <button
              type="button"
              onClick={onRemoveLast}
              disabled={dormState.placedItems.length === 0}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 border border-white/10 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Remove Last</span>
            </button>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Place Furniture ({dormState.placedItems.length}/14)
            </div>
            <div className="space-y-1.5">
              {DORM_FURNITURE_CATALOG.map((item) => {
                const owned =
                  isSuperAdmin ||
                  item.defaultOwned ||
                  dormState.ownedFurniture.includes(item.type);
                const canBuy = isSuperAdmin || eraDollars >= item.priceDollars;
                return (
                  <button
                    key={item.type}
                    type="button"
                    disabled={!owned && !canBuy}
                    onClick={() => onPlaceFurniture(item.type)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-left disabled:opacity-40 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.accentHex }}
                      />
                      <span className="text-xs font-bold truncate">{item.name}</span>
                    </div>
                    <span className="text-[11px] font-extrabold text-emerald-300 shrink-0 tabular-nums">
                      {owned ? 'Place' : `$${item.priceDollars}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. COLLAPSIBLE PERIMETER BOTTOM ACTION DOCK
// ============================================================================
interface BottomDockProps {
  questClaimableCount: number;
  onlineCount: number;
  skyPreset: SkyPresetMode;
  ambientAudioOn: boolean;
  onOpenQuests: () => void;
  onOpenMap: () => void;
  onOpenPets: () => void;
  onEnterDorm: () => void;
  onOpenWordGoal: () => void;
  onCycleSky: () => void;
  onToggleAmbientAudio: () => void;
}

const SKY_ICON_MAP: Record<SkyPresetMode, { label: string; Icon: React.FC<{ className?: string }> }> = {
  morning: { label: 'Morning', Icon: Sunrise },
  noon: { label: 'Noon', Icon: Sun },
  golden: { label: 'Golden', Icon: Sunset },
  twilight: { label: 'Twilight', Icon: Moon },
  auto: { label: 'Auto Sky', Icon: Clock }
};

export const EraVerseBottomDock: React.FC<BottomDockProps> = ({
  questClaimableCount,
  onlineCount,
  skyPreset,
  ambientAudioOn,
  onOpenQuests,
  onOpenMap,
  onOpenPets,
  onEnterDorm,
  onOpenWordGoal,
  onCycleSky,
  onToggleAmbientAudio
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const skyMeta = SKY_ICON_MAP[skyPreset] || SKY_ICON_MAP.noon;
  const SkyIcon = skyMeta.Icon;

  return (
    <div className="hidden md:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 bg-slate-950/95 border border-white/15 rounded-2xl px-2.5 py-1.5 shadow-2xl pointer-events-auto max-w-[calc(100%-15rem)]">
      {!collapsed && (
        <>
          <button
            type="button"
            onClick={onOpenQuests}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Quests</span>
            {questClaimableCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[10px] font-black tabular-nums">
                {questClaimableCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Map className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Fast Travel</span>
          </button>

          <button
            type="button"
            onClick={onOpenPets}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <PawPrint className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Pets</span>
          </button>

          <button
            type="button"
            onClick={onEnterDorm}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>My Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenWordGoal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-100 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Target className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Word Goal</span>
          </button>

          <button
            type="button"
            onClick={onCycleSky}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            title="Switch Dynamic Sky Preset"
          >
            <SkyIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{skyMeta.label}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbientAudio}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 cursor-pointer shrink-0"
            title={ambientAudioOn ? 'Mute 3D Ambient Sounds' : 'Enable 3D Ambient Sounds'}
          >
            {ambientAudioOn ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>

          <div
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-[11px] font-bold text-slate-300 whitespace-nowrap shrink-0 tabular-nums"
            title="Live classmates currently online in EraVerse"
          >
            <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{onlineCount} Online</span>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer shrink-0"
        title={collapsed ? 'Expand Campus Bar' : 'Minimize Campus Bar'}
      >
        {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
    </div>
  );
};
