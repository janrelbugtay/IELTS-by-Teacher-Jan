import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Fish, GraduationCap, Store, X, XCircle } from 'lucide-react';
import {
  ESL_COURSES,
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
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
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
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-300',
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
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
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
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-300',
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

// Curated, clean, high-quality course questions per level (no unnecessary filler text)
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
  isAdmin = false,
  eraDollars,
  onEarnDollars,
  caughtFishBasket = [],
  onSellFish,
  onSellAllFish,
  onCastFishingPoleIn3D,
  activeFishingZone = 'beach',
  onOpenPortModal,
  initialTab = 'quiz',
  canSellAtMarket = false,
  onGoToFishMarket
}) => {
  const autoDetectedCourse = useMemo(
    () => resolveAutoCourse(studentCourse, studentCohort),
    [studentCourse, studentCohort]
  );

  const [activeCourse, setActiveCourse] = useState<EslCourseLevel>(autoDetectedCourse);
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
    () => (ZONE_FISH_CATALOGS[priceZoneTab] || ZONE_FISH_CATALOGS.beach).filter((fish) => !fish.isTrash && fish.price > 0),
    [priceZoneTab]
  );

  useEffect(() => {
    setActiveCourse(autoDetectedCourse);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuestionIndex(0);
  }, [autoDetectedCourse]);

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

  // Build clean, deduplicated question pool strictly for the student's active course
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
    return combined.length > 0 ? combined : CURATED_FISHING_QUESTIONS[activeCourse] || CURATED_FISHING_QUESTIONS.IELTS;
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
  const totalBasketDollars = caughtFishBasket.reduce(
    (sum, item) => sum + (item.isTrash ? 0 : Math.max(0, item.price)),
    0
  );
  const formattedDollars =
    eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200/80 overflow-hidden">
        {/* Single-Row Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 shrink-0 border-b border-teal-500/20">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0">
              <Fish className="w-4 h-4 text-teal-300" />
            </div>
            <h2 className="text-base font-extrabold tracking-tight whitespace-nowrap">Fishing</h2>
            {isAdmin ? (
              <div className="flex items-center gap-1 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg px-2 py-1 transition-colors">
                <GraduationCap className="w-3.5 h-3.5 text-teal-300 shrink-0 hidden sm:block" />
                <select
                  value={activeCourse}
                  onChange={(e) => {
                    setActiveCourse(e.target.value as EslCourseLevel);
                    setSelectedOption(null);
                    setIsAnswerSubmitted(false);
                    setQuestionIndex(0);
                  }}
                  aria-label="Course level"
                  className="bg-transparent text-xs font-bold text-white focus:outline-hidden cursor-pointer max-w-[92px] sm:max-w-none"
                >
                  {ESL_COURSES.map((c) => (
                    <option key={c} value={c} className="text-slate-900">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-white/10 border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-teal-200 whitespace-nowrap">
                <GraduationCap className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                <span>{activeCourse}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="bg-white/10 border border-white/15 rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-extrabold tabular-nums whitespace-nowrap">
              <span>🪱</span>
              <span>{baitCount}</span>
            </div>
            <div className="bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-extrabold tabular-nums whitespace-nowrap">
              <span>{formattedDollars}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="px-4 sm:px-5 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'quiz'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Get Bait
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('market')}
              className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeTab === 'market'
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Fish Market</span>
              {caughtFishBasket.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[11px] font-extrabold tabular-nums">
                  {caughtFishBasket.length}
                </span>
              )}
            </button>
          </div>

          {activeTab === 'quiz' && (
            <div className="text-[11px] font-bold text-slate-500 whitespace-nowrap tabular-nums">
              1 Question = +1 🪱
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {activeTab === 'quiz' ? (
            <>
              {/* Question & Options */}
              {currentQuestion && (
                <div>
                  <h3 className="text-lg sm:text-[21px] font-extrabold text-slate-900 leading-snug mb-5">
                    {currentQuestion.prompt}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {displayedOptions.map((opt, idx) => {
                      const letter = ['A', 'B', 'C', 'D'][idx] || 'A';
                      const isSelected = selectedOption === idx;
                      let btnStyle =
                        'bg-white hover:bg-teal-50/50 text-slate-800 border-slate-200 hover:border-teal-400';

                      if (isAnswerSubmitted) {
                        if (opt.isCorrect) {
                          btnStyle = 'bg-emerald-50 text-emerald-950 border-emerald-500';
                        } else if (isSelected && !opt.isCorrect) {
                          btnStyle = 'bg-rose-50 text-rose-900 border-rose-400';
                        } else {
                          btnStyle = 'bg-slate-50/70 text-slate-400 border-slate-200/80 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswerSubmitted}
                          onClick={() => handleSelectQuizAnswer(idx)}
                          className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 transition-colors ${
                              isAnswerSubmitted && opt.isCorrect
                                ? 'bg-emerald-600 text-white'
                                : isAnswerSubmitted && isSelected && !opt.isCorrect
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="font-semibold text-sm leading-snug">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Footer Action Bar */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-h-[24px] flex items-center">
                      {isAnswerSubmitted && (
                        isChosenCorrect ? (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>+1 🪱 Bait</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-rose-600 font-bold text-sm">
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>{correctOptionText}</span>
                          </div>
                        )
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      {baitCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (onCastFishingPoleIn3D) {
                              onCastFishingPoleIn3D();
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span>🎣</span>
                          <span>Cast ({baitCount})</span>
                        </button>
                      )}

                      {isAnswerSubmitted && (
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span>Next</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              {/* Caught Basket */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Your Fish ({caughtFishBasket.length})
                  </span>
                  {caughtFishBasket.length > 0 && (
                    canSellAtMarket && onSellAllFish ? (
                      <button
                        type="button"
                        onClick={onSellAllFish}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {totalBasketDollars > 0 ? `Exchange All (+$${totalBasketDollars})` : 'Clear ($0)'}
                      </button>
                    ) : onGoToFishMarket ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onGoToFishMarket();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Go to Port Market →
                      </button>
                    ) : null
                  )}
                </div>

                {!canSellAtMarket && caughtFishBasket.length > 0 && (
                  <div className="mb-2.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between gap-2">
                    <span>Visit the Fish Market near the Port to sell fish for $.</span>
                  </div>
                )}

                {caughtFishBasket.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {caughtFishBasket.map((fish, idx) => {
                      const isTrash = fish.isTrash || fish.price <= 0;
                      const interactiveSell = canSellAtMarket && Boolean(onSellFish);
                      return (
                        <button
                          key={`${fish.id}-${idx}`}
                          type="button"
                          disabled={!interactiveSell && !isTrash}
                          onClick={() => {
                            if ((interactiveSell || isTrash) && onSellFish) {
                              onSellFish(idx);
                            }
                          }}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                            interactiveSell || isTrash ? 'cursor-pointer' : 'cursor-default'
                          } ${
                            isTrash
                              ? 'bg-rose-50/70 hover:bg-rose-100/80 border-rose-200 text-rose-900'
                              : interactiveSell
                              ? 'bg-white hover:bg-emerald-50 border-emerald-200 hover:border-emerald-400 text-slate-800'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="text-base shrink-0">{fish.emoji}</span>
                            <span className="truncate">{fish.name}</span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md font-extrabold text-[11px] shrink-0 tabular-nums ${
                              isTrash
                                ? 'bg-rose-200/80 text-rose-800'
                                : interactiveSell
                                ? 'bg-emerald-600 text-white'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isTrash ? '$0' : interactiveSell ? `Sell $${fish.price}` : `$${fish.price}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-500">Basket is empty</span>
                    {baitCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onCastFishingPoleIn3D) {
                            onCastFishingPoleIn3D();
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs cursor-pointer whitespace-nowrap"
                      >
                        🎣 Cast ({baitCount})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('quiz')}
                        className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Get Bait
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Zone Fish Price Grid */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Fish Prices
                  </span>
                  {onOpenPortModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPortModal();
                      }}
                      className="text-xs font-bold text-teal-700 hover:text-teal-600 cursor-pointer whitespace-nowrap"
                    >
                      ⛵ Boat to Islands →
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {(
                    [
                      { id: 'beach' as FishingZoneId, label: 'Beach ($1)' },
                      ...FISHING_ISLANDS.map((isl) => ({
                        id: isl.id as FishingZoneId,
                        label: `${isl.name} (up to $${isl.maxFishPrice})`
                      }))
                    ]
                  ).map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setPriceZoneTab(z.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        priceZoneTab === z.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {sellableFishCatalog.map((fish) => (
                    <div
                      key={fish.id}
                      className="px-3 py-2 rounded-xl border border-slate-200/90 bg-slate-50/70 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{fish.emoji}</span>
                        <span className="text-xs font-bold text-slate-700 truncate">
                          {fish.name}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-700 tabular-nums shrink-0">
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
