import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Fish,
  GraduationCap,
  ShoppingBag,
  Sparkles,
  Store,
  X,
  XCircle
} from 'lucide-react';
import {
  NATIVE_COURSE_DECKS,
  normalizeCourseLevel,
  playGameSfx
} from '../data/eraGamesCourseDecks';
import {
  adaptGameForBubbleIsland,
  extractCambridgeCourse,
  fetchLiveHamsterCommunityGames,
  resolveCanonicalEslCourse,
  sanitizeTextQuizQuestion
} from '../lib/hamsterSync';
import type { EslCourseLevel, GameQuestion as GameQuestionItem } from '../types';
import {
  FISHING_ISLANDS,
  type FishingZoneId
} from '../utils/eraverseIslands';

export interface FishSpeciesSpec {
  id: string;
  name: string;
  rarity: 'Trash' | 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
  price: number; // $0 for Trash, $1 on Beach, up to $10 / $50 / $100 on Islands
  xpReward: number;
  emoji: string;
  hexColor: number;
  badgeClass: string;
  chanceWeight: number;
  isTrash?: boolean;
}

export const STARTER_FISH_BAG_CAPACITY = 10;
export const MEDIUM_FISH_BAG_CAPACITY = 25;
export const LARGE_FISH_BAG_CAPACITY = 50;

export interface FishBagTierInfo {
  tierId: 'starter' | 'medium' | 'large';
  name: string;
  capacity: number;
  badgeColor: string;
  nextUpgrade: {
    id: 'fish-bag-medium' | 'fish-bag-large';
    name: string;
    capacity: number;
    dollarPrice: number;
  } | null;
}

export function resolveFishBagTier(ownedShopItems: string[] = []): FishBagTierInfo {
  const owned = new Set(ownedShopItems);
  if (owned.has('fish-bag-large')) {
    return {
      tierId: 'large',
      name: 'Large Fish Bag',
      capacity: LARGE_FISH_BAG_CAPACITY,
      badgeColor: 'from-amber-400 via-yellow-500 to-orange-500',
      nextUpgrade: null
    };
  }
  if (owned.has('fish-bag-medium')) {
    return {
      tierId: 'medium',
      name: 'Medium Fish Bag',
      capacity: MEDIUM_FISH_BAG_CAPACITY,
      badgeColor: 'from-cyan-500 via-sky-500 to-blue-600',
      nextUpgrade: {
        id: 'fish-bag-large',
        name: 'Large Fish Bag',
        capacity: LARGE_FISH_BAG_CAPACITY,
        dollarPrice: 75
      }
    };
  }
  return {
    tierId: 'starter',
    name: 'Starter Fish Bag',
    capacity: STARTER_FISH_BAG_CAPACITY,
    badgeColor: 'from-emerald-500 via-teal-500 to-cyan-600',
    nextUpgrade: {
      id: 'fish-bag-medium',
      name: 'Medium Fish Bag',
      capacity: MEDIUM_FISH_BAG_CAPACITY,
      dollarPrice: 35
    }
  };
}

export const FishBagArtwork: React.FC<{
  tierId: 'starter' | 'medium' | 'large';
  className?: string;
}> = ({ tierId, className = 'w-10 h-10' }) => {
  const palette =
    tierId === 'large'
      ? {
          body: '#F59E0B',
          bodyDark: '#B45309',
          flap: '#FDE68A',
          strap: '#78350F',
          badge: '#10B981',
          label: '50'
        }
      : tierId === 'medium'
      ? {
          body: '#0EA5E9',
          bodyDark: '#0369A1',
          flap: '#BAE6FD',
          strap: '#0C4A6E',
          badge: '#F59E0B',
          label: '25'
        }
      : {
          body: '#10B981',
          bodyDark: '#047857',
          flap: '#A7F3D0',
          strap: '#064E3B',
          badge: '#0284C7',
          label: '10'
        };

  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      {/* Top Carry Handle */}
      <path
        d="M28 20 C28 10, 52 10, 52 20"
        fill="none"
        stroke={palette.strap}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Main Angler Creel / Backpack Body */}
      <rect
        x="14"
        y="20"
        width="52"
        height="48"
        rx="14"
        fill={palette.body}
        stroke={palette.bodyDark}
        strokeWidth="3"
      />
      {/* Side Mesh Pockets */}
      <rect x="8" y="34" width="7" height="24" rx="3.5" fill={palette.bodyDark} />
      <rect x="65" y="34" width="7" height="24" rx="3.5" fill={palette.bodyDark} />
      {/* Little Fish Tail Peeking Out */}
      <path
        d="M52 18 L61 10 L63 19 L55 21 Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="1.5"
      />
      {/* Top Flap */}
      <path
        d="M15 26 C15 19, 65 19, 65 26 L62 37 C62 41, 18 41, 18 37 Z"
        fill={palette.flap}
        stroke={palette.bodyDark}
        strokeWidth="2.5"
      />
      {/* Buckle Straps */}
      <rect x="24" y="22" width="5" height="22" rx="2" fill={palette.strap} />
      <rect x="51" y="22" width="5" height="22" rx="2" fill={palette.strap} />
      <rect x="23" y="33" width="7" height="6" rx="1.5" fill="#FACC15" />
      <rect x="50" y="33" width="7" height="6" rx="1.5" fill="#FACC15" />
      {/* Front Fish Emblem & Capacity Pill */}
      <circle cx="40" cy="52" r="11" fill="#FFFFFF" stroke={palette.bodyDark} strokeWidth="2" />
      <text
        x="40"
        y="56"
        textAnchor="middle"
        fill={palette.bodyDark}
        fontSize="11"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
      >
        {palette.label}
      </text>
    </svg>
  );
};

// ============================================================================
// CUSTOM BESPOKE MULTI-COLOR VECTOR SVG ARTWORK FOR EVERY FISH SPECIES
// ============================================================================
export const FishSpeciesArtwork: React.FC<{
  fish: Pick<FishSpeciesSpec, 'id' | 'name' | 'rarity' | 'isTrash' | 'price'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ fish, size = 'md', className = '' }) => {
  const sizeClass =
    size === 'xl'
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : size === 'lg'
      ? 'w-16 h-16 sm:w-20 sm:h-20'
      : size === 'sm'
      ? 'w-7 h-7'
      : 'w-11 h-11';

  const id = fish.id;

  // 1. OCEAN TRASH ($0)
  if (fish.isTrash || id.startsWith('trash-')) {
    if (id === 'trash-boot') {
      return (
        <svg viewBox="0 0 96 96" className={`${sizeClass} ${className}`} aria-label={fish.name}>
          <path
            d="M30 20 H54 V52 L72 58 C77 60 79 65 78 72 H24 V26 C24 22 26 20 30 20 Z"
            fill="#92400E"
            stroke="#451A03"
            strokeWidth="3.5"
          />
          <rect x="22" y="70" width="58" height="8" rx="3" fill="#451A03" />
          <path d="M32 30 H48 M32 38 H46 M32 46 H46" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="64" cy="63" r="4" fill="#78350F" />
        </svg>
      );
    }
    if (id === 'trash-can') {
      return (
        <svg viewBox="0 0 96 96" className={`${sizeClass} ${className}`} aria-label={fish.name}>
          <rect x="28" y="24" width="40" height="52" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="3.5" />
          <ellipse cx="48" cy="24" rx="20" ry="6" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          <rect x="28" y="38" width="40" height="22" fill="#EF4444" />
          <path d="M34 49 H62" stroke="#FEF2F2" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }
    if (id === 'trash-seaweed') {
      return (
        <svg viewBox="0 0 96 96" className={`${sizeClass} ${className}`} aria-label={fish.name}>
          <path
            d="M32 78 C24 62, 42 50, 32 34 C26 24, 36 16, 40 14 C46 28, 34 42, 42 56 C48 66, 38 74, 32 78 Z"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="2.5"
          />
          <path
            d="M52 80 C46 64, 64 52, 54 32 C48 22, 58 14, 62 12 C68 26, 56 42, 64 58 C70 68, 58 76, 52 80 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="2.5"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 96 96" className={`${sizeClass} ${className}`} aria-label={fish.name}>
        <rect x="38" y="14" width="20" height="9" rx="2" fill="#0284C7" />
        <path
          d="M34 26 L62 26 L66 36 V74 C66 78 62 82 58 82 H38 C34 82 30 78 30 74 V36 Z"
          fill="#BAE6FD"
          stroke="#0284C7"
          strokeWidth="3"
        />
        <rect x="31" y="46" width="34" height="16" fill="#38BDF8" />
      </svg>
    );
  }

  // 2. GOLDEN DRAGON KOI ($100 Mythic Legend)
  if (id === 'golden-dragon-koi') {
    return (
      <svg viewBox="0 0 110 96" className={`${sizeClass} ${className} drop-shadow-md`} aria-label={fish.name}>
        <defs>
          <linearGradient id="dragonKoiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        {/* Flowing Imperial Tail */}
        <path
          d="M28 48 L4 22 C12 36, 12 44, 6 48 C12 52, 12 60, 4 74 Z"
          fill="url(#dragonKoiGrad)"
          stroke="#B45309"
          strokeWidth="2.5"
        />
        {/* Flared Dragon Dorsal Crest */}
        <path
          d="M36 32 C44 12, 64 12, 76 28 L66 35 Z"
          fill="#EF4444"
          stroke="#FBBF24"
          strokeWidth="2"
        />
        {/* Lower Flowing Pectoral & Ventral Fins */}
        <path d="M44 60 L30 78 L54 66 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
        <path d="M66 60 L56 80 L76 64 Z" fill="#EF4444" stroke="#FBBF24" strokeWidth="2" />
        {/* Main Dragon Koi Body */}
        <path
          d="M24 48 C34 26, 74 24, 92 48 C74 72, 34 70, 24 48 Z"
          fill="url(#dragonKoiGrad)"
          stroke="#78350F"
          strokeWidth="2.8"
        />
        {/* Golden Dragon Scales */}
        <path
          d="M42 42 Q48 48 42 54 M54 39 Q61 48 54 57 M66 41 Q72 48 66 55"
          fill="none"
          stroke="#FEF08A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Imperial Whiskers */}
        <path
          d="M90 44 C98 36, 104 38, 107 32 M90 53 C98 61, 104 59, 107 65"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Crown Jewel & Eye */}
        <circle cx="80" cy="44" r="4.5" fill="#FFFFFF" />
        <circle cx="81.2" cy="44" r="2.5" fill="#0F172A" />
        <polygon points="84,26 88,18 92,26" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
      </svg>
    );
  }

  // 3. CELESTIAL SUNFISH ($90)
  if (id === 'golden-sunfish') {
    return (
      <svg viewBox="0 0 110 96" className={`${sizeClass} ${className} drop-shadow-md`} aria-label={fish.name}>
        <defs>
          <linearGradient id="sunfishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        {/* Tall Mola Dorsal & Ventral Wings */}
        <path d="M42 26 L32 4 L58 24 Z" fill="#F59E0B" stroke="#9A3412" strokeWidth="2.5" />
        <path d="M42 70 L32 92 L58 72 Z" fill="#F59E0B" stroke="#9A3412" strokeWidth="2.5" />
        {/* Scalloped Clavus Tail */}
        <path
          d="M28 28 C18 36, 18 60, 28 68 L36 62 L36 34 Z"
          fill="#FDE047"
          stroke="#9A3412"
          strokeWidth="2.5"
        />
        {/* Sun-Disc Body */}
        <ellipse
          cx="56"
          cy="48"
          rx="30"
          ry="24"
          fill="url(#sunfishGrad)"
          stroke="#7C2D12"
          strokeWidth="2.8"
        />
        {/* Starburst Pattern */}
        <circle cx="52" cy="48" r="10" fill="#FEF08A" opacity="0.65" />
        <circle cx="72" cy="43" r="4.8" fill="#FFFFFF" />
        <circle cx="73.5" cy="43" r="2.6" fill="#0F172A" />
      </svg>
    );
  }

  // 4. ABYSSAL RAY ($75 Manta Ray)
  if (id === 'golden-ray') {
    return (
      <svg viewBox="0 0 110 96" className={`${sizeClass} ${className} drop-shadow-md`} aria-label={fish.name}>
        <defs>
          <linearGradient id="mantaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        {/* Whip Tail */}
        <path d="M28 48 L4 48" stroke="#0369A1" strokeWidth="3.5" strokeLinecap="round" />
        {/* Sweeping Manta Wings */}
        <path
          d="M24 48 L52 12 L88 38 L98 34 L92 44 L92 52 L98 62 L88 58 L52 84 Z"
          fill="url(#mantaGrad)"
          stroke="#0C4A6E"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Bioluminescent Gold Markings */}
        <path
          d="M48 32 L64 44 M48 64 L64 52"
          stroke="#FDE047"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="54" cy="48" r="3" fill="#FDE047" />
        <circle cx="80" cy="40" r="2.8" fill="#FFFFFF" />
        <circle cx="80" cy="56" r="2.8" fill="#FFFFFF" />
      </svg>
    );
  }

  // 5. BILLFISH: ROYAL BLUE MARLIN ($50), SAPPHIRE SAILFISH ($38), CRIMSON SWORDFISH ($25)
  if (id === 'emerald-marlin' || id === 'golden-sailfish' || id === 'golden-swordfish') {
    const isCrimson = id === 'golden-swordfish';
    const isSail = id === 'golden-sailfish';
    const bodyTop = isCrimson ? '#E11D48' : isSail ? '#2563EB' : '#4F46E5';
    const bodyBottom = isCrimson ? '#FDE68A' : '#E0F2FE';
    const sailColor = isCrimson ? '#F59E0B' : isSail ? '#38BDF8' : '#A855F7';

    return (
      <svg viewBox="0 0 116 96" className={`${sizeClass} ${className} drop-shadow-md`} aria-label={fish.name}>
        {/* Crescent Forked Tail */}
        <path
          d="M22 48 L6 26 L16 48 L6 70 Z"
          fill={bodyTop}
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        {/* Grand Dorsal Sail */}
        <path
          d={
            isSail
              ? 'M32 38 C38 10, 68 10, 78 36 Z'
              : 'M36 38 L48 16 L68 36 Z'
          }
          fill={sailColor}
          stroke="#0F172A"
          strokeWidth="2.2"
        />
        {/* Spear Bill */}
        <path d="M86 46 L112 44 L86 50 Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
        {/* Streamlined Torpedo Body */}
        <path
          d="M18 48 C34 32, 72 32, 90 47 C72 62, 34 62, 18 48 Z"
          fill={bodyTop}
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <path
          d="M22 50 C38 59, 68 59, 86 49 C68 53, 38 53, 22 50 Z"
          fill={bodyBottom}
        />
        {/* Stripes on Sail */}
        <path d="M46 24 L46 36 M56 22 L56 36 M66 26 L66 36" stroke="#FEF08A" strokeWidth="2" />
        <circle cx="77" cy="45" r="3.8" fill="#FFFFFF" />
        <circle cx="78" cy="45" r="2" fill="#0F172A" />
      </svg>
    );
  }

  // 6. PUFFERFISH: GOLDEN PUFFER ($14)
  if (id === 'emerald-puffer') {
    return (
      <svg viewBox="0 0 100 96" className={`${sizeClass} ${className} drop-shadow-sm`} aria-label={fish.name}>
        {/* Tail */}
        <path d="M24 48 L10 34 L12 62 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
        {/* Cute Spines around Round Body */}
        {[25, 55, 85, 115, 145, 215, 245, 275, 305, 335].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 54 + Math.cos(rad) * 24;
          const y1 = 48 + Math.sin(rad) * 22;
          const x2 = 54 + Math.cos(rad) * 31;
          const y2 = 48 + Math.sin(rad) * 28;
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#B45309"
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}
        {/* Plump Golden Body */}
        <ellipse cx="54" cy="48" rx="26" ry="23" fill="#FACC15" stroke="#92400E" strokeWidth="2.8" />
        <path d="M32 52 C44 68, 66 68, 76 52 Z" fill="#FEF9C3" />
        {/* Spots */}
        <circle cx="44" cy="38" r="3" fill="#D97706" />
        <circle cx="56" cy="34" r="3.5" fill="#D97706" />
        <circle cx="62" cy="42" r="2.5" fill="#D97706" />
        {/* Big Cheerful Eye & Rosy Cheek */}
        <circle cx="69" cy="43" r="5" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.5" />
        <circle cx="70.5" cy="43" r="2.6" fill="#0F172A" />
        <circle cx="66" cy="52" r="3.5" fill="#FB7185" opacity="0.75" />
      </svg>
    );
  }

  // 7. CORAL CLOWNFISH ($5)
  if (id === 'coral-clownfish') {
    return (
      <svg viewBox="0 0 104 96" className={`${sizeClass} ${className} drop-shadow-sm`} aria-label={fish.name}>
        {/* Rounded Tail & Dorsal */}
        <path d="M24 48 L8 32 C6 42, 6 54, 8 64 Z" fill="#F97316" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M38 30 C44 18, 62 18, 68 30 Z" fill="#F97316" stroke="#0F172A" strokeWidth="2.5" />
        <path d="M46 65 L38 78 L58 68 Z" fill="#F97316" stroke="#0F172A" strokeWidth="2.5" />
        {/* Main Orange Body */}
        <ellipse cx="54" cy="48" rx="30" ry="20" fill="#F97316" stroke="#0F172A" strokeWidth="2.8" />
        {/* Signature White Clownfish Bands */}
        <path
          d="M35 31 C39 42, 39 54, 35 65"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M54 29 C58 42, 58 54, 54 67"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <circle cx="72" cy="44" r="4.5" fill="#FFFFFF" />
        <circle cx="73.2" cy="44" r="2.4" fill="#0F172A" />
      </svg>
    );
  }

  // 8. BLUE TANG ($7) & EMERALD BUTTERFLYFISH ($9)
  if (id === 'coral-tang' || id === 'coral-butterfly') {
    const isTang = id === 'coral-tang';
    const bodyFill = isTang ? '#2563EB' : '#10B981';
    const accentFill = '#FACC15';
    const strokeCol = isTang ? '#1E3A8A' : '#065F46';

    return (
      <svg viewBox="0 0 104 96" className={`${sizeClass} ${className} drop-shadow-sm`} aria-label={fish.name}>
        {/* Canary Yellow Tail */}
        <path d="M26 48 L8 30 L12 48 L8 66 Z" fill={accentFill} stroke={strokeCol} strokeWidth="2.5" />
        {/* Dorsal & Ventral */}
        <path d="M36 28 C48 14, 68 16, 76 32 Z" fill={accentFill} stroke={strokeCol} strokeWidth="2.2" />
        <path d="M36 68 C48 82, 68 80, 74 64 Z" fill={accentFill} stroke={strokeCol} strokeWidth="2.2" />
        {/* Oval Disc Body */}
        <ellipse cx="55" cy="48" rx="29" ry="23" fill={bodyFill} stroke={strokeCol} strokeWidth="2.8" />
        {isTang ? (
          <path
            d="M36 42 C46 32, 62 34, 68 44 C58 52, 44 50, 36 42 Z"
            fill="#0F172A"
          />
        ) : (
          <path
            d="M44 28 V68 M54 26 V70 M64 29 V67"
            stroke="#FEF08A"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        <circle cx="72" cy="43" r="4.5" fill="#FFFFFF" />
        <circle cx="73.2" cy="43" r="2.4" fill="#0F172A" />
      </svg>
    );
  }

  // 9. YELLOWFIN TUNA ($30), IMPERIAL TUNA ($55), MAHI-MAHI ($20), BARRACUDA ($40)
  if (
    id === 'emerald-tuna' ||
    id === 'golden-imperial-tuna' ||
    id === 'emerald-mahimahi' ||
    id === 'emerald-barracuda'
  ) {
    const isMahi = id === 'emerald-mahimahi';
    const isImperial = id === 'golden-imperial-tuna';
    const isCuda = id === 'emerald-barracuda';
    const topCol = isMahi
      ? '#10B981'
      : isImperial
      ? '#7C3AED'
      : isCuda
      ? '#0D9488'
      : '#1D4ED8';
    const bellyCol = isMahi ? '#FDE047' : isImperial ? '#FDE68A' : '#E0F2FE';
    const finCol = '#FACC15';

    return (
      <svg viewBox="0 0 112 96" className={`${sizeClass} ${className} drop-shadow-sm`} aria-label={fish.name}>
        {/* Sickle Tail */}
        <path d="M22 48 L6 26 L15 48 L6 70 Z" fill={finCol} stroke="#0F172A" strokeWidth="2.4" />
        {/* Sickle Dorsal & Anal Fins */}
        <path
          d={isMahi ? 'M32 34 C42 16, 72 16, 84 34 Z' : 'M46 33 L36 14 L62 31 Z'}
          fill={finCol}
          stroke="#0F172A"
          strokeWidth="2.2"
        />
        <path d="M48 63 L38 82 L62 65 Z" fill={finCol} stroke="#0F172A" strokeWidth="2.2" />
        {/* Torpedo Body */}
        <path
          d="M18 48 C34 27, 78 27, 94 48 C78 69, 34 69, 18 48 Z"
          fill={topCol}
          stroke="#0F172A"
          strokeWidth="2.6"
        />
        <path
          d="M22 50 C38 66, 74 66, 90 50 C74 56, 38 56, 22 50 Z"
          fill={bellyCol}
        />
        {/* Lateral Metallic Sheen */}
        <path d="M30 46 H74" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="80" cy="44" r="4.2" fill="#FFFFFF" />
        <circle cx="81.2" cy="44" r="2.2" fill="#0F172A" />
      </svg>
    );
  }

  // 10. DEFAULT ATTRACTIVE REEF & BEACH FISH (Minnow, Goby, Sardine, Snapper, Grouper)
  const palette = (() => {
    if (id === 'beach-goby' || id === 'golden-grouper') {
      return { top: '#F59E0B', bottom: '#FEF3C7', fin: '#EA580C', stroke: '#92400E', stripe: '#D97706' };
    }
    if (id === 'coral-snapper' || id === 'emerald-snapper') {
      return { top: '#F43F5E', bottom: '#FFE4E6', fin: '#FBBF24', stroke: '#9F1239', stripe: '#FB7185' };
    }
    if (id === 'beach-sardine' || id === 'coral-sardine') {
      return { top: '#0284C7', bottom: '#E0F2FE', fin: '#FACC15', stroke: '#075985', stripe: '#38BDF8' };
    }
    return { top: '#06B6D4', bottom: '#ECFEFF', fin: '#38BDF8', stroke: '#0E7490', stripe: '#67E8F9' };
  })();

  return (
    <svg viewBox="0 0 104 96" className={`${sizeClass} ${className} drop-shadow-sm`} aria-label={fish.name}>
      {/* Forked Tail */}
      <path
        d="M26 48 L8 28 L15 48 L8 68 Z"
        fill={palette.fin}
        stroke={palette.stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Top Dorsal & Bottom Fin */}
      <path
        d="M40 32 C48 18, 62 18, 68 32 Z"
        fill={palette.fin}
        stroke={palette.stroke}
        strokeWidth="2.2"
      />
      <path
        d="M46 63 L38 77 L58 66 Z"
        fill={palette.fin}
        stroke={palette.stroke}
        strokeWidth="2.2"
      />
      {/* Fish Body */}
      <path
        d="M22 48 C36 27, 74 27, 88 48 C74 69, 36 69, 22 48 Z"
        fill={palette.top}
        stroke={palette.stroke}
        strokeWidth="2.8"
      />
      {/* Shimmering Belly */}
      <path
        d="M26 50 C40 65, 70 65, 84 50 C70 55, 40 55, 26 50 Z"
        fill={palette.bottom}
      />
      {/* Scale Shimmer Arcs */}
      <path
        d="M44 43 Q49 48 44 53 M55 42 Q60 48 55 54"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Eye */}
      <circle cx="74" cy="44" r="4.5" fill="#FFFFFF" />
      <circle cx="75.3" cy="44" r="2.4" fill="#0F172A" />
    </svg>
  );
};

const OCEAN_TRASH_ITEMS: FishSpeciesSpec[] = [
  {
    id: 'trash-boot',
    name: 'Old Muddy Boot',
    rarity: 'Trash',
    price: 0,
    xpReward: 0,
    emoji: '🥾',
    hexColor: 0x78350f,
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-400',
    chanceWeight: 12,
    isTrash: true
  },
  {
    id: 'trash-can',
    name: 'Rusty Tin Can',
    rarity: 'Trash',
    price: 0,
    xpReward: 0,
    emoji: '🥫',
    hexColor: 0x64748b,
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-400',
    chanceWeight: 12,
    isTrash: true
  },
  {
    id: 'trash-seaweed',
    name: 'Tangled Seaweed',
    rarity: 'Trash',
    price: 0,
    xpReward: 0,
    emoji: '🌿',
    hexColor: 0x15803d,
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-400',
    chanceWeight: 12,
    isTrash: true
  },
  {
    id: 'trash-bottle',
    name: 'Plastic Bottle',
    rarity: 'Trash',
    price: 0,
    xpReward: 0,
    emoji: '🧴',
    hexColor: 0x94a3b8,
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-400',
    chanceWeight: 12,
    isTrash: true
  }
];

export const ZONE_FISH_CATALOGS: Record<FishingZoneId, FishSpeciesSpec[]> = {
  // Normal Beach: ONLY $1 fish or $0 trash
  beach: [
    ...OCEAN_TRASH_ITEMS,
    {
      id: 'beach-minnow',
      name: 'Tiny Minnow',
      rarity: 'Common',
      price: 1,
      xpReward: 8,
      emoji: '🐟',
      hexColor: 0x38bdf8,
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-300',
      chanceWeight: 20
    },
    {
      id: 'beach-goby',
      name: 'Sand Goby',
      rarity: 'Common',
      price: 1,
      xpReward: 8,
      emoji: '🐠',
      hexColor: 0xf59e0b,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-300',
      chanceWeight: 18
    },
    {
      id: 'beach-sardine',
      name: 'Shore Sardine',
      rarity: 'Common',
      price: 1,
      xpReward: 10,
      emoji: '🐟',
      hexColor: 0x0ea5e9,
      badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-300',
      chanceWeight: 14
    }
  ],

  // Coral Cove ($20 Boat Ticket): Fish up to $10
  coral_cove: [
    ...OCEAN_TRASH_ITEMS.map((t) => ({ ...t, chanceWeight: 4 })),
    {
      id: 'coral-sardine',
      name: 'Silver Sardine',
      rarity: 'Common',
      price: 3,
      xpReward: 15,
      emoji: '🐟',
      hexColor: 0x38bdf8,
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-300',
      chanceWeight: 28
    },
    {
      id: 'coral-clownfish',
      name: 'Coral Clownfish',
      rarity: 'Common',
      price: 5,
      xpReward: 20,
      emoji: '🐠',
      hexColor: 0xf97316,
      badgeClass: 'bg-orange-50 text-orange-700 border-orange-300',
      chanceWeight: 24
    },
    {
      id: 'coral-tang',
      name: 'Blue Tang',
      rarity: 'Uncommon',
      price: 7,
      xpReward: 25,
      emoji: '🐟',
      hexColor: 0x2563eb,
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-300',
      chanceWeight: 18
    },
    {
      id: 'coral-butterfly',
      name: 'Emerald Butterflyfish',
      rarity: 'Rare',
      price: 9,
      xpReward: 32,
      emoji: '🐠',
      hexColor: 0x10b981,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-300',
      chanceWeight: 9
    },
    {
      id: 'coral-snapper',
      name: 'Starlight Snapper',
      rarity: 'Rare',
      price: 10,
      xpReward: 38,
      emoji: '🐡',
      hexColor: 0xef4444,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-300',
      chanceWeight: 5
    }
  ],

  // Emerald Atoll ($50 Boat Ticket): Fish up to $50 (rare top catch)
  emerald_atoll: [
    ...OCEAN_TRASH_ITEMS.map((t) => ({ ...t, chanceWeight: 2.5 })),
    {
      id: 'emerald-snapper',
      name: 'Reef Snapper',
      rarity: 'Common',
      price: 8,
      xpReward: 25,
      emoji: '🐟',
      hexColor: 0xef4444,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-300',
      chanceWeight: 30
    },
    {
      id: 'emerald-puffer',
      name: 'Golden Puffer',
      rarity: 'Uncommon',
      price: 14,
      xpReward: 35,
      emoji: '🐡',
      hexColor: 0xeab308,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      chanceWeight: 24
    },
    {
      id: 'emerald-mahimahi',
      name: 'Mahi-Mahi',
      rarity: 'Uncommon',
      price: 20,
      xpReward: 45,
      emoji: '🐠',
      hexColor: 0x06b6d4,
      badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-300',
      chanceWeight: 18
    },
    {
      id: 'emerald-tuna',
      name: 'Yellowfin Tuna',
      rarity: 'Rare',
      price: 30,
      xpReward: 65,
      emoji: '🐟',
      hexColor: 0x4f46e5,
      badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-300',
      chanceWeight: 10
    },
    {
      id: 'emerald-barracuda',
      name: 'Silver Barracuda',
      rarity: 'Epic',
      price: 40,
      xpReward: 85,
      emoji: '🦈',
      hexColor: 0x10b981,
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      chanceWeight: 5
    },
    {
      id: 'emerald-marlin',
      name: 'Royal Blue Marlin',
      rarity: 'Legendary',
      price: 50,
      xpReward: 120,
      emoji: '🐋',
      hexColor: 0x9333ea,
      badgeClass: 'bg-purple-50 text-purple-800 border-purple-300',
      chanceWeight: 3
    }
  ],

  // Golden Reef ($100 Boat Ticket): Fish up to $100 (rare top catch)
  golden_reef: [
    ...OCEAN_TRASH_ITEMS.map((t) => ({ ...t, chanceWeight: 2 })),
    {
      id: 'golden-grouper',
      name: 'Tiger Grouper',
      rarity: 'Common',
      price: 15,
      xpReward: 35,
      emoji: '🐟',
      hexColor: 0xd97706,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      chanceWeight: 28
    },
    {
      id: 'golden-swordfish',
      name: 'Crimson Swordfish',
      rarity: 'Uncommon',
      price: 25,
      xpReward: 50,
      emoji: '🐠',
      hexColor: 0xe11d48,
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-300',
      chanceWeight: 24
    },
    {
      id: 'golden-sailfish',
      name: 'Sapphire Sailfish',
      rarity: 'Uncommon',
      price: 38,
      xpReward: 70,
      emoji: '🐟',
      hexColor: 0x2563eb,
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
      chanceWeight: 18
    },
    {
      id: 'golden-imperial-tuna',
      name: 'Imperial Tuna',
      rarity: 'Rare',
      price: 55,
      xpReward: 95,
      emoji: '🦈',
      hexColor: 0x7c3aed,
      badgeClass: 'bg-violet-50 text-violet-800 border-violet-300',
      chanceWeight: 11
    },
    {
      id: 'golden-ray',
      name: 'Abyssal Ray',
      rarity: 'Epic',
      price: 75,
      xpReward: 130,
      emoji: '🪸',
      hexColor: 0x0891b2,
      badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-300',
      chanceWeight: 6
    },
    {
      id: 'golden-sunfish',
      name: 'Celestial Sunfish',
      rarity: 'Legendary',
      price: 90,
      xpReward: 165,
      emoji: '🐡',
      hexColor: 0xf59e0b,
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-400',
      chanceWeight: 3
    },
    {
      id: 'golden-dragon-koi',
      name: 'Golden Dragon Koi',
      rarity: 'Legendary',
      price: 100,
      xpReward: 220,
      emoji: '🐉',
      hexColor: 0xfbbf24,
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-400',
      chanceWeight: 2
    }
  ]
};

export const ERA_FISH_CATALOG: FishSpeciesSpec[] = ZONE_FISH_CATALOGS.beach;

export function pickRandomCaughtFish(zone: FishingZoneId = 'beach'): FishSpeciesSpec {
  const pool = ZONE_FISH_CATALOGS[zone] || ZONE_FISH_CATALOGS.beach;
  const totalW = pool.reduce((sum, item) => sum + item.chanceWeight, 0);
  let roll = Math.random() * totalW;
  for (const fish of pool) {
    roll -= fish.chanceWeight;
    if (roll <= 0) return fish;
  }
  return pool[0];
}

// Curated, clean, high-quality course questions per level
const CURATED_FISHING_QUESTIONS: Record<EslCourseLevel, GameQuestionItem[]> = {
  'Pre-Starter': [
    {
      id: 'ps-fish-1',
      prompt: 'What color is the sun?',
      options: ['Yellow', 'Purple', 'Black', 'Pink'],
      correctIndex: 0
    },
    {
      id: 'ps-fish-2',
      prompt: 'How many eyes do you have?',
      options: ['Two', 'Five', 'Ten', 'Eight'],
      correctIndex: 0
    },
    {
      id: 'ps-fish-3',
      prompt: 'Which animal says "Meow"?',
      options: ['Cat', 'Dog', 'Duck', 'Cow'],
      correctIndex: 0
    },
    {
      id: 'ps-fish-4',
      prompt: 'Which one is a fruit?',
      options: ['Apple', 'Chair', 'Book', 'Pencil'],
      correctIndex: 0
    },
    {
      id: 'ps-fish-5',
      prompt: 'What number comes after 4?',
      options: ['5', '2', '8', '9'],
      correctIndex: 0
    }
  ],
  Starter: [
    {
      id: 'st-fish-1',
      prompt: 'Fish swim in the _____.',
      options: ['sea', 'tree', 'desk', 'shoe'],
      correctIndex: 0
    },
    {
      id: 'st-fish-2',
      prompt: 'She _____ eating an ice cream on the beach.',
      options: ['is', 'are', 'am', 'be'],
      correctIndex: 0
    },
    {
      id: 'st-fish-3',
      prompt: 'We wear _____ on our feet.',
      options: ['shoes', 'hats', 'glasses', 'gloves'],
      correctIndex: 0
    },
    {
      id: 'st-fish-4',
      prompt: 'How _____ apples are in the basket?',
      options: ['many', 'much', 'long', 'old'],
      correctIndex: 0
    },
    {
      id: 'st-fish-5',
      prompt: 'My brother _____ football every Saturday.',
      options: ['plays', 'playing', 'play', 'played'],
      correctIndex: 0
    }
  ],
  Movers: [
    {
      id: 'mv-fish-1',
      prompt: 'A dolphin is _____ than a crab.',
      options: ['bigger', 'biggest', 'big', 'more big'],
      correctIndex: 0
    },
    {
      id: 'mv-fish-2',
      prompt: 'Yesterday, we _____ to the beach with our teacher.',
      options: ['went', 'go', 'goes', 'going'],
      correctIndex: 0
    },
    {
      id: 'mv-fish-3',
      prompt: 'You use a _____ to catch fish.',
      options: ['fishing pole', 'toothbrush', 'blanket', 'pillow'],
      correctIndex: 0
    },
    {
      id: 'mv-fish-4',
      prompt: 'Where _____ you go last weekend?',
      options: ['did', 'do', 'does', 'are'],
      correctIndex: 0
    },
    {
      id: 'mv-fish-5',
      prompt: 'It was raining, _____ we stayed inside the classroom.',
      options: ['so', 'because', 'or', 'than'],
      correctIndex: 0
    }
  ],
  Flyers: [
    {
      id: 'fl-fish-1',
      prompt: 'Have you _____ seen a whale in the ocean?',
      options: ['ever', 'yet', 'since', 'for'],
      correctIndex: 0
    },
    {
      id: 'fl-fish-2',
      prompt: 'If it is sunny tomorrow, we _____ go fishing at the pier.',
      options: ['will', 'would', 'did', 'had'],
      correctIndex: 0
    },
    {
      id: 'fl-fish-3',
      prompt: 'The wooden pier was _____ by local builders last year.',
      options: ['built', 'build', 'building', 'builds'],
      correctIndex: 0
    },
    {
      id: 'fl-fish-4',
      prompt: 'She has studied English _____ three years.',
      options: ['for', 'since', 'during', 'from'],
      correctIndex: 0
    },
    {
      id: 'fl-fish-5',
      prompt: 'While I was walking along the beach, I _____ a seashell.',
      options: ['found', 'find', 'finding', 'finds'],
      correctIndex: 0
    }
  ],
  KET: [
    {
      id: 'ket-fish-1',
      prompt: 'You _____ bring your own fishing pole; you can borrow one here.',
      options: ["don't have to", 'must not', 'cannot', 'should not'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-2',
      prompt: 'The train to the coast leaves _____ 8:30 a.m.',
      options: ['at', 'on', 'in', 'by'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-3',
      prompt: 'There are only a _____ fish left in the bucket.',
      options: ['few', 'little', 'much', 'bit'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-4',
      prompt: 'Could you tell me _____ the Fish Market opens?',
      options: ['when', 'what', 'which', 'who'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-5',
      prompt: 'This beach is much _____ than the city center.',
      options: ['quieter', 'more quiet', 'quietest', 'quiet'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-6',
      prompt: 'My sister is really interested _____ learning how to swim.',
      options: ['in', 'on', 'at', 'for'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-7',
      prompt: 'We _____ dinner when the phone suddenly rang.',
      options: ['were having', 'have', 'had having', 'are having'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-8',
      prompt: 'How _____ does a boat ticket to the island cost?',
      options: ['much', 'many', 'long', 'far'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-9',
      prompt: 'She has worked at the bookshop _____ two years.',
      options: ['for', 'since', 'ago', 'until'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-10',
      prompt: 'Let’s go to the cafe after class, _____ we?',
      options: ['shall', 'will', 'do', 'are'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-11',
      prompt: 'He forgot _____ his homework, so he had to go back home.',
      options: ['to bring', 'bringing', 'bring', 'brought'],
      correctIndex: 0
    },
    {
      id: 'ket-fish-12',
      prompt: 'That blue jacket isn’t mine; I think it belongs _____ Tom.',
      options: ['to', 'with', 'at', 'of'],
      correctIndex: 0
    }
  ],
  PET: [
    {
      id: 'pet-fish-1',
      prompt: 'Despite _____ early, they did not catch the first ferry.',
      options: ['leaving', 'left', 'they left', 'to leave'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-2',
      prompt: 'If I _____ more bait, I would stay at the pier all afternoon.',
      options: ['had', 'have', 'will have', 'would have'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-3',
      prompt: 'The teacher reminded the students _____ their homework before Friday.',
      options: ['to finish', 'finishing', 'finish', 'finished'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-4',
      prompt: 'Marine reefs must be protected _____ future generations can enjoy them.',
      options: ['so that', 'in order', 'although', 'unless'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-5',
      prompt: 'By the time the sunset began, we _____ ten fish.',
      options: ['had caught', 'have caught', 'catch', 'are catching'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-6',
      prompt: 'The match was put _____ until next Saturday because of the heavy storm.',
      options: ['off', 'up', 'out', 'away'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-7',
      prompt: 'She asked me where I _____ the afternoon before.',
      options: ['had been', 'have been', 'was being', 'will be'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-8',
      prompt: 'You won’t improve your pronunciation _____ you practice speaking aloud.',
      options: ['unless', 'if', 'whether', 'although'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-9',
      prompt: 'I really regret _____ so late last night before the exam.',
      options: ['staying up', 'to stay up', 'stayed up', 'stay up'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-10',
      prompt: 'The new community library _____ by the mayor next Monday.',
      options: ['will be opened', 'will open by', 'is opening by', 'has opened'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-11',
      prompt: 'It was _____ an exciting film that nobody wanted it to end.',
      options: ['such', 'so', 'too', 'very'],
      correctIndex: 0
    },
    {
      id: 'pet-fish-12',
      prompt: 'He is the classmate _____ notebook I borrowed yesterday.',
      options: ['whose', 'who', 'which', 'whom'],
      correctIndex: 0
    }
  ],
  IELTS: [
    {
      id: 'ielts-fish-1',
      prompt: 'Sustainable fishing policies are essential to prevent the _____ of marine ecosystems.',
      options: ['depletion', 'expansion', 'abundance', 'innovation'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-2',
      prompt: 'Not only _____ carbon emissions, but coastal mangroves also shelter young fish.',
      options: ['do they absorb', 'they absorb', 'absorb they', 'are they absorb'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-3',
      prompt: 'The research findings provide _____ evidence that ocean temperatures are rising.',
      options: ['compelling', 'reluctant', 'ambiguous', 'trivial'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-4',
      prompt: '_____ strict regulations, overfishing remains a challenge in international waters.',
      options: ['Notwithstanding', 'Whereas', 'Consequently', 'Furthermore'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-5',
      prompt: 'A significant proportion of coastal residents rely _____ fisheries for their livelihood.',
      options: ['predominantly on', 'exclusively at', 'consistently with', 'substantially to'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-6',
      prompt: 'In IELTS Writing Task 1, which phrase best describes a line that stayed unchanged?',
      options: ['remained relatively stable', 'fluctuated erratically', 'plummeted sharply', 'surged exponentially'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-7',
      prompt: 'Rapid urbanisation has _____ the strain on public transportation infrastructure.',
      options: ['exacerbated', 'alleviated', 'reconciled', 'mitigated'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-8',
      prompt: 'Had governments invested earlier in renewables, emissions _____ considerably lower today.',
      options: ['would be', 'will be', 'were', 'had been'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-9',
      prompt: 'The data reveals a stark _____ between rural and metropolitan literacy rates.',
      options: ['disparity', 'consensus', 'proximity', 'redundancy'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-10',
      prompt: 'Which academic verb means "to reduce the severity of a negative problem"?',
      options: ['mitigate', 'aggravate', 'proliferate', 'instigate'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-11',
      prompt: 'Critics contend that short-term subsidies are scarcely _____ to long-term economic reform.',
      options: ['conducive', 'indifferent', 'susceptible', 'adverse'],
      correctIndex: 0
    },
    {
      id: 'ielts-fish-12',
      prompt: 'By 2035, renewable sources are projected _____ over half of the nation’s electricity demand.',
      options: ['to account for', 'accounting for', 'to be accounted', 'having accounted'],
      correctIndex: 0
    }
  ]
};

function cleanQuestionPrompt(text: string): string {
  return text
    .replace(/_{3,}/g, '_____')
    .replace(/^(Question\s*\d+\s*[:.-]\s*)/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveAutoCourse(rawCourse?: string | null, rawCohort?: string | null): EslCourseLevel {
  const resolved = resolveCanonicalEslCourse(rawCourse, rawCohort);
  if (resolved) return resolved;
  const fallback = `${rawCourse || ''} ${rawCohort || ''}`.trim().toLowerCase();
  if (!fallback || fallback.includes('teacher') || fallback.includes('admin')) return 'IELTS';
  return normalizeCourseLevel(fallback);
}

interface EraFishingClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  studentCourse?: string | null;
  studentCohort?: string | null;
  userId?: string | null;
  isAdmin?: boolean;
  baitCount: number;
  onUpdateBaitCount: (nextBait: number) => void;
  eraDollars: number;
  eraGems: number;
  onEarnDollars: (dollarsAdded: number, xpAdded: number, summaryText: string) => void;
  caughtFishBasket?: FishSpeciesSpec[];
  ownedShopItems?: string[];
  onSellFish?: (fishIndex: number) => void;
  onSellAllFish?: () => void;
  onCastFishingPoleIn3D?: () => void;
  onOpenEraShop?: () => void;
  activeFishingZone?: FishingZoneId;
  onOpenPortModal?: () => void;
  initialTab?: 'quiz' | 'market';
  canSellAtMarket?: boolean;
  onGoToFishMarket?: () => void;
}

export const EraFishingClubModal: React.FC<EraFishingClubModalProps> = ({
  isOpen,
  onClose,
  studentCourse,
  studentCohort,
  baitCount,
  onUpdateBaitCount,
  eraDollars,
  onEarnDollars,
  caughtFishBasket = [],
  ownedShopItems = [],
  onSellFish,
  onSellAllFish,
  onCastFishingPoleIn3D,
  onOpenEraShop,
  activeFishingZone = 'beach',
  onOpenPortModal,
  initialTab = 'quiz',
  canSellAtMarket = false,
  onGoToFishMarket
}) => {
  // Strictly automatic course topic matched to the student's enrolled level (never manually switchable)
  const activeCourse = useMemo(
    () => resolveAutoCourse(studentCourse, studentCohort),
    [studentCourse, studentCohort]
  );

  const bagTier = useMemo(() => resolveFishBagTier(ownedShopItems), [ownedShopItems]);
  const realFishInBag = useMemo(
    () => caughtFishBasket.filter((f) => !f.isTrash && f.price > 0),
    [caughtFishBasket]
  );
  const isBagFull = realFishInBag.length >= bagTier.capacity;

  const [activeTab, setActiveTab] = useState<'quiz' | 'market'>(initialTab);
  const [priceZoneTab, setPriceZoneTab] = useState<FishingZoneId>(activeFishingZone);
  const [communityQuestionsByCourse, setCommunityQuestionsByCourse] = useState<
    Record<string, GameQuestionItem[]>
  >({});

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setPriceZoneTab(activeFishingZone);
    }
  }, [activeFishingZone, initialTab, isOpen]);

  const sellableFishCatalog = useMemo(
    () =>
      (ZONE_FISH_CATALOGS[priceZoneTab] || ZONE_FISH_CATALOGS.beach).filter(
        (fish) => !fish.isTrash && fish.price > 0
      ),
    [priceZoneTab]
  );

  useEffect(() => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuestionIndex(0);
  }, [activeCourse]);

  // Load live EraGames questions strictly classified by Cambridge / IELTS course & sanitized
  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    fetchLiveHamsterCommunityGames()
      .then((res) => {
        if (!mounted) return;
        const games = Array.isArray(res) ? res : res?.games || [];
        const grouped: Record<string, GameQuestionItem[]> = {};
        for (const g of games) {
          const cam = extractCambridgeCourse(g);
          if (!cam) continue;
          const adapted = adaptGameForBubbleIsland(g);
          if (adapted.questions && adapted.questions.length > 0) {
            const targetLevels: EslCourseLevel[] =
              cam === 'Starters' ? ['Pre-Starter', 'Starter'] : [cam as EslCourseLevel];
            targetLevels.forEach((lvl) => {
              if (!grouped[lvl]) grouped[lvl] = [];
              adapted.questions.forEach((q, idx) => {
                const clean = sanitizeTextQuizQuestion({
                  text: q.text,
                  options: q.options,
                  answerIndex: q.answerIndex
                });
                if (clean) {
                  grouped[lvl].push({
                    id: `live-${g.id}-${idx}`,
                    prompt: clean.prompt,
                    options: clean.options,
                    correctIndex: clean.correctIndex
                  });
                }
              });
            });
          }
        }
        setCommunityQuestionsByCourse(grouped);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  // Build clean, deduplicated question pool strictly for the student's automatic course
  const questionPool = useMemo<GameQuestionItem[]>(() => {
    const curated = CURATED_FISHING_QUESTIONS[activeCourse] || [];
    const nativeDecks = NATIVE_COURSE_DECKS.filter((d) => d.course === activeCourse);
    const nativeQs = nativeDecks
      .flatMap((d) => d.questions)
      .map((q) => {
        const clean = sanitizeTextQuizQuestion({
          prompt: cleanQuestionPrompt(q.prompt),
          options: q.options,
          correctIndex: q.correctIndex
        });
        return clean ? { ...q, ...clean } : null;
      })
      .filter((q): q is GameQuestionItem => Boolean(q));
    const liveQs = communityQuestionsByCourse[activeCourse] || [];

    const seen = new Set<string>();
    const combined: GameQuestionItem[] = [];
    for (const q of [...curated, ...nativeQs, ...liveQs]) {
      const key = q.prompt.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!key || seen.has(key)) continue;
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) continue;
      seen.add(key);
      combined.push(q);
    }
    return combined.length > 0
      ? combined
      : CURATED_FISHING_QUESTIONS[activeCourse] || CURATED_FISHING_QUESTIONS.IELTS;
  }, [activeCourse, communityQuestionsByCourse]);

  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);

  const shuffledIndices = useMemo(() => {
    const arr = questionPool.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [questionPool]);

  const currentQuestion = useMemo<GameQuestionItem | null>(() => {
    if (questionPool.length === 0) return null;
    const idx = shuffledIndices[questionIndex % shuffledIndices.length] ?? 0;
    return questionPool[idx] || questionPool[0];
  }, [questionPool, shuffledIndices, questionIndex]);

  const displayedOptions = useMemo(() => {
    if (!currentQuestion) return [];
    const entries = currentQuestion.options.map((text, origIdx) => ({
      text,
      isCorrect: origIdx === currentQuestion.correctIndex
    }));
    const seedStr = `${currentQuestion.id}-${questionIndex}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
    }
    for (let i = entries.length - 1; i > 0; i--) {
      hash = (hash * 1664525 + 1013904223) | 0;
      const j = Math.abs(hash) % (i + 1);
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    return entries;
  }, [currentQuestion, questionIndex]);

  const handleSelectQuizAnswer = (optIdx: number) => {
    if (isAnswerSubmitted || !currentQuestion) return;
    setSelectedOption(optIdx);
    setIsAnswerSubmitted(true);

    const chosen = displayedOptions[optIdx];
    if (chosen?.isCorrect) {
      playGameSfx('correct');
      onUpdateBaitCount(baitCount + 1);
      onEarnDollars(0, 10, '+1 Bait 🪱');
    } else {
      playGameSfx('wrong');
    }
  };

  const handleNextQuestion = () => {
    playGameSfx('tick');
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuestionIndex((prev) => prev + 1);
  };

  if (!isOpen) return null;

  const isChosenCorrect =
    isAnswerSubmitted && selectedOption !== null && displayedOptions[selectedOption]?.isCorrect;
  const correctOptionText = displayedOptions.find((o) => o.isCorrect)?.text || '';
  const totalBasketDollars = realFishInBag.reduce((sum, item) => sum + Math.max(0, item.price), 0);
  const formattedDollars =
    eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`;
  const bagFillPct = Math.min(100, Math.round((realFishInBag.length / bagTier.capacity) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-sky-200 overflow-hidden">
        {/* Bright Ocean-Teal Header (No Course Selector Dropdown — Topic is Automatic) */}
        <div className="bg-gradient-to-r from-sky-700 via-teal-700 to-cyan-700 px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 shrink-0 border-b border-cyan-300/30">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-inner">
              <Fish className="w-5 h-5 text-cyan-100" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight whitespace-nowrap">
                  Fishing & Fish Bag
                </h2>
                <span className="inline-flex items-center gap-1 bg-white/15 border border-white/25 rounded-lg px-2 py-0.5 text-[11px] font-extrabold text-cyan-50 whitespace-nowrap">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{activeCourse}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="bg-white/15 border border-white/25 rounded-xl px-2.5 py-1 flex items-center gap-1 text-xs font-black tabular-nums whitespace-nowrap">
              <span>🪱</span>
              <span>{baitCount}</span>
            </div>
            <div
              className={`rounded-xl px-2.5 py-1 flex items-center gap-1 text-xs font-black tabular-nums whitespace-nowrap border ${
                isBagFull
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-white/15 text-white border-white/25'
              }`}
              title={`${bagTier.name}: ${realFishInBag.length}/${bagTier.capacity} fish`}
            >
              <span>🎒</span>
              <span>
                {realFishInBag.length}/{bagTier.capacity}
              </span>
            </div>
            <div className="bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 rounded-xl px-2.5 py-1 flex items-center gap-1 text-xs font-black tabular-nums whitespace-nowrap">
              <span>💵</span>
              <span>{formattedDollars}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-5 bg-sky-50/90 border-b border-sky-200/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`py-3 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'quiz'
                  ? 'border-teal-600 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🪱 Get Bait</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className={`py-3 text-xs sm:text-sm font-extrabold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeTab === 'market'
                  ? 'border-teal-600 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Fish Bag & Market</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                  isBagFull
                    ? 'bg-amber-400 text-slate-950'
                    : realFishInBag.length > 0
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {realFishInBag.length}/{bagTier.capacity}
              </span>
            </button>
          </div>

          {activeTab === 'quiz' && (
            <div className="text-[11px] font-extrabold text-teal-800 bg-teal-100/80 border border-teal-300/70 px-2.5 py-1 rounded-full whitespace-nowrap tabular-nums">
              1 Question = +1 🪱 Bait
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {activeTab === 'quiz' ? (
            <>
              {currentQuestion && (
                <div className="space-y-4">
                  {/* Question Card Header & Prompt Box */}
                  <div className="rounded-2xl bg-gradient-to-br from-sky-50 via-cyan-50/70 to-white border-2 border-sky-200/90 p-4 sm:p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-black uppercase tracking-wider">
                        <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
                        <span>{activeCourse} Question #{questionIndex + 1}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Reward: +1 Bait 🪱</span>
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                      {currentQuestion.prompt}
                    </h3>
                  </div>

                  {/* 2x2 Option Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {displayedOptions.map((opt, idx) => {
                      const letter = ['A', 'B', 'C', 'D'][idx] || 'A';
                      const isSelected = selectedOption === idx;
                      let btnStyle =
                        'bg-white hover:bg-sky-50/90 text-slate-800 border-2 border-slate-200 hover:border-sky-400 shadow-xs hover:shadow-md';

                      if (isAnswerSubmitted) {
                        if (opt.isCorrect) {
                          btnStyle =
                            'bg-emerald-50 text-emerald-950 border-2 border-emerald-500 shadow-md ring-2 ring-emerald-200';
                        } else if (isSelected && !opt.isCorrect) {
                          btnStyle = 'bg-rose-50 text-rose-900 border-2 border-rose-400';
                        } else {
                          btnStyle =
                            'bg-slate-50/80 text-slate-400 border-2 border-slate-200/70 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswerSubmitted}
                          onClick={() => handleSelectQuizAnswer(idx)}
                          className={`p-3.5 sm:p-4 rounded-2xl text-left transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span
                            className={`w-8 h-8 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center shrink-0 transition-colors ${
                              isAnswerSubmitted && opt.isCorrect
                                ? 'bg-emerald-600 text-white'
                                : isAnswerSubmitted && isSelected && !opt.isCorrect
                                ? 'bg-rose-600 text-white'
                                : 'bg-sky-100 text-sky-800 border border-sky-200'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="font-bold text-sm sm:text-[15px] leading-snug">
                            {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quiz Footer Action Bar */}
                  <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-h-[28px] flex items-center">
                      {isAnswerSubmitted &&
                        (isChosenCorrect ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-black text-xs sm:text-sm">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Correct! +1 🪱 Bait Added</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-900 font-bold text-xs sm:text-sm">
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>Answer: {correctOptionText}</span>
                          </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      {baitCount > 0 && !isBagFull && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (onCastFishingPoleIn3D) {
                              onCastFishingPoleIn3D();
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          <span>🎣</span>
                          <span>Cast ({baitCount} 🪱)</span>
                        </button>
                      )}

                      {isBagFull && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('market')}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          <span>🎒 Bag Full — Sell Fish</span>
                        </button>
                      )}

                      {isAnswerSubmitted && (
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-black text-xs sm:text-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          <span>Next Question</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              {/* Fish Bag Status Card & EraSHOP Bag Upgrade Banner */}
              <div className="rounded-2xl bg-gradient-to-br from-sky-50 via-cyan-50 to-emerald-50/70 border-2 border-sky-200 p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FishBagArtwork tierId={bagTier.tierId} className="w-12 h-12 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-black text-slate-900">
                          {bagTier.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-black tabular-nums ${
                            isBagFull
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-sky-600 text-white'
                          }`}
                        >
                          {realFishInBag.length} / {bagTier.capacity} Fish
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-600 mt-0.5">
                        {isBagFull
                          ? 'Your Fish Bag is FULL! Sell your fish below to continue fishing.'
                          : `Carrying ${realFishInBag.length} fish worth $${totalBasketDollars} Era Dollars.`}
                      </p>
                    </div>
                  </div>

                  {bagTier.nextUpgrade && onOpenEraShop && (
                    <button
                      type="button"
                      onClick={onOpenEraShop}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>
                        Upgrade to {bagTier.nextUpgrade.capacity} Fish (${bagTier.nextUpgrade.dollarPrice})
                      </span>
                    </button>
                  )}
                </div>

                {/* Capacity Progress Bar */}
                <div className="mt-3 h-2.5 w-full rounded-full bg-sky-200/80 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isBagFull
                        ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                        : 'bg-gradient-to-r from-emerald-500 to-sky-500'
                    }`}
                    style={{ width: `${bagFillPct}%` }}
                  />
                </div>
              </div>

              {/* Caught Fish in Bag + Instant Sell Actions */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Fish in Your Bag ({realFishInBag.length}/{bagTier.capacity})
                  </span>

                  {realFishInBag.length > 0 && (
                    <div className="flex items-center gap-2">
                      {!canSellAtMarket && onGoToFishMarket && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onGoToFishMarket();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          📍 Teleport to Port Market
                        </button>
                      )}
                      {onSellAllFish && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!canSellAtMarket && onGoToFishMarket) {
                              onGoToFishMarket();
                            }
                            onSellAllFish();
                          }}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap shadow-md"
                        >
                          💵 Sell All Fish (+${totalBasketDollars})
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {realFishInBag.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {caughtFishBasket.map((fish, idx) => {
                      if (fish.isTrash || fish.price <= 0) return null;
                      return (
                        <button
                          key={`${fish.id}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (!canSellAtMarket && onGoToFishMarket) {
                              onGoToFishMarket();
                            }
                            if (onSellFish) {
                              onSellFish(idx);
                            }
                          }}
                          className="p-3 rounded-2xl border-2 border-sky-200 hover:border-emerald-400 bg-gradient-to-r from-sky-50/80 via-white to-emerald-50/50 hover:from-emerald-50 hover:to-teal-50 flex items-center justify-between gap-2.5 transition-all cursor-pointer shadow-xs hover:shadow-md group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-sky-100/90 border border-sky-200 flex items-center justify-center shrink-0">
                              <FishSpeciesArtwork fish={fish} size="md" />
                            </div>
                            <div className="text-left min-w-0">
                              <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                                {fish.name}
                              </div>
                              <div className="text-[11px] font-bold text-sky-700">
                                {fish.rarity} · Tap to Sell
                              </div>
                            </div>
                          </div>

                          <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 group-hover:from-emerald-500 group-hover:to-teal-500 text-white font-black text-xs sm:text-sm shrink-0 tabular-nums shadow-xs">
                            +${fish.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/50 px-4 py-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-slate-800">
                        Your Fish Bag is Empty (0/{bagTier.capacity})
                      </div>
                      <div className="text-xs font-semibold text-slate-500 mt-0.5">
                        Catch fish at the Beach ($1) or sail to the Islands (up to $100) to fill your bag!
                      </div>
                    </div>
                    {baitCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onCastFishingPoleIn3D) {
                            onCastFishingPoleIn3D();
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        🎣 Cast ({baitCount} 🪱)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('quiz')}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        🪱 Get Bait
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Zone Fish Species & Price Guide with Custom Illustrations */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Fish Species & Market Values
                  </span>
                  {onOpenPortModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPortModal();
                      }}
                      className="text-xs font-extrabold text-sky-700 hover:text-sky-600 cursor-pointer whitespace-nowrap"
                    >
                      ⛵ Sail to Islands →
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {[
                    { id: 'beach' as FishingZoneId, label: 'Beach ($1)' },
                    ...FISHING_ISLANDS.map((isl) => ({
                      id: isl.id as FishingZoneId,
                      label: `${isl.name} (up to $${isl.maxFishPrice})`
                    }))
                  ].map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setPriceZoneTab(z.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                        priceZoneTab === z.id
                          ? 'bg-sky-700 text-white border-sky-700 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {sellableFishCatalog.map((fish) => (
                    <div
                      key={fish.id}
                      className="p-2.5 rounded-2xl border border-sky-200/90 bg-gradient-to-br from-sky-50/70 via-white to-cyan-50/50 flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-sky-100/80 border border-sky-200/80 flex items-center justify-center shrink-0">
                          <FishSpeciesArtwork fish={fish} size="sm" className="w-8 h-8" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-800 truncate">
                            {fish.name}
                          </div>
                          <div className="text-[10px] font-bold text-slate-500">
                            {fish.rarity}
                          </div>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-xs font-black text-emerald-800 tabular-nums shrink-0">
                        ${fish.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EraFishingClubModal;
