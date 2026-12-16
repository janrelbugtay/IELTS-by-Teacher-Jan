import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { resolveCanonicalEslCourse } from '../lib/hamsterSync';

export type CourseLevel =
  | 'Starters'
  | 'Movers'
  | 'Flyers'
  | 'KET'
  | 'PET'
  | 'IELTS';

export type QuestKind = 'academic_sync' | 'classroom_sprint' | 'campus_life';

export interface DailyQuestItem {
  id: string;
  kind: QuestKind;
  title: string;
  description: string;
  targetBuildingId: string;
  targetLabel: string;
  courseLevel: CourseLevel;
  progress: number;
  target: number;
  dollarReward: number;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
  campusActivity?: 'sky_cafe' | 'word_goal' | 'fishing_quiz';
}

export interface DailyQuestState {
  dateKey: string;
  quests: DailyQuestItem[];
  allClaimedBonusAwarded: boolean;
  streak: number;
  lastCompletedDate: string | null;
}

export interface SprintQuestion {
  id: string;
  level: CourseLevel;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type PetSpeciesId = 'corgi' | 'shiba' | 'cat' | 'owl' | 'dragon';

export interface CompanionPetSpec {
  id: PetSpeciesId;
  name: string;
  tagline: string;
  tierLabel: 'Tier I' | 'Tier II' | 'Tier III';
  perkLabel: string;
  xpBonusPct: number;
  fishSellBonusPct: number;
  dollarBonusPct: number;
  priceDollars: number;
  streakUnlock?: number;
  accentHex: string;
  flying?: boolean;
}

export const COMPANION_PETS: CompanionPetSpec[] = [
  {
    id: 'corgi',
    name: 'Golden Corgi',
    tagline: 'Cheerful quad companion with a bouncy trot',
    tierLabel: 'Tier I',
    perkLabel: '+10% Campus XP',
    xpBonusPct: 10,
    fishSellBonusPct: 0,
    dollarBonusPct: 0,
    priceDollars: 50,
    accentHex: '#F59E0B'
  },
  {
    id: 'cat',
    name: 'Calico Cat',
    tagline: 'Graceful study buddy that brings lucky catches at the shore',
    tierLabel: 'Tier I',
    perkLabel: '+10% Fish Market Sales',
    xpBonusPct: 5,
    fishSellBonusPct: 10,
    dollarBonusPct: 0,
    priceDollars: 60,
    accentHex: '#EC4899'
  },
  {
    id: 'shiba',
    name: 'Campus Shiba',
    tagline: 'Loyal crimson-scarf pup built for IELTS sprints & quests',
    tierLabel: 'Tier II',
    perkLabel: '+15% Era Dollar Rewards',
    xpBonusPct: 10,
    fishSellBonusPct: 0,
    dollarBonusPct: 15,
    priceDollars: 75,
    accentHex: '#EA580C'
  },
  {
    id: 'owl',
    name: 'Scholar Owl',
    tagline: 'Glides beside you wearing a mini graduation cap',
    tierLabel: 'Tier II',
    perkLabel: '+20% Campus XP · +10% Dollars',
    xpBonusPct: 20,
    fishSellBonusPct: 5,
    dollarBonusPct: 10,
    priceDollars: 95,
    streakUnlock: 3,
    accentHex: '#6366F1',
    flying: true
  },
  {
    id: 'dragon',
    name: 'Emerald Dragon',
    tagline: 'Playful pocket dragon for dedicated campus scholars',
    tierLabel: 'Tier III',
    perkLabel: '+20% XP · +15% Dollars & Fish',
    xpBonusPct: 20,
    fishSellBonusPct: 15,
    dollarBonusPct: 15,
    priceDollars: 130,
    streakUnlock: 7,
    accentHex: '#10B981',
    flying: true
  }
];

export type DormFurnitureType =
  | 'study_desk'
  | 'bookshelf'
  | 'woven_rug'
  | 'floor_lamp'
  | 'monstera_plant'
  | 'beanbag'
  | 'guitar_stand'
  | 'trophy_shelf';

export interface DormFurnitureCatalogItem {
  type: DormFurnitureType;
  name: string;
  category: 'Study' | 'Decor' | 'Cozy';
  priceDollars: number;
  defaultOwned?: boolean;
  accentHex: string;
}

export const DORM_FURNITURE_CATALOG: DormFurnitureCatalogItem[] = [
  {
    type: 'study_desk',
    name: 'Oak Study Desk',
    category: 'Study',
    priceDollars: 0,
    defaultOwned: true,
    accentHex: '#D97706'
  },
  {
    type: 'bookshelf',
    name: 'Cambridge Bookshelf',
    category: 'Study',
    priceDollars: 0,
    defaultOwned: true,
    accentHex: '#2563EB'
  },
  {
    type: 'woven_rug',
    name: 'Sunlit Woven Rug',
    category: 'Cozy',
    priceDollars: 30,
    accentHex: '#0EA5E9'
  },
  {
    type: 'floor_lamp',
    name: 'Warm Studio Lamp',
    category: 'Decor',
    priceDollars: 35,
    accentHex: '#F59E0B'
  },
  {
    type: 'monstera_plant',
    name: 'Potted Monstera',
    category: 'Decor',
    priceDollars: 25,
    accentHex: '#10B981'
  },
  {
    type: 'beanbag',
    name: 'Reading Beanbag',
    category: 'Cozy',
    priceDollars: 45,
    accentHex: '#8B5CF6'
  },
  {
    type: 'guitar_stand',
    name: 'Acoustic Guitar',
    category: 'Decor',
    priceDollars: 60,
    accentHex: '#EA580C'
  },
  {
    type: 'trophy_shelf',
    name: 'Gold Band Trophy Case',
    category: 'Study',
    priceDollars: 85,
    accentHex: '#EAB308'
  }
];

export type DormThemeId = 'sunlit_oak' | 'sky_atelier' | 'warm_library';

export interface PlacedDormItem {
  instanceId: string;
  type: DormFurnitureType;
  gridX: number; // -4..4
  gridZ: number; // -3..3
  rotSteps: number; // 0, 1, 2, 3 (* 90 deg)
}

export interface StudentDormState {
  theme: DormThemeId;
  ownedFurniture: DormFurnitureType[];
  placedItems: PlacedDormItem[];
}

export const DEFAULT_DORM_STATE: StudentDormState = {
  theme: 'sunlit_oak',
  ownedFurniture: ['study_desk', 'bookshelf', 'monstera_plant'],
  placedItems: [
    { instanceId: 'init_desk', type: 'study_desk', gridX: 0, gridZ: -2, rotSteps: 0 },
    { instanceId: 'init_shelf', type: 'bookshelf', gridX: -3, gridZ: -2, rotSteps: 0 },
    { instanceId: 'init_plant', type: 'monstera_plant', gridX: 3, gridZ: -2, rotSteps: 0 }
  ]
};

export interface StudentLifeProfile {
  campusXp: number;
  questStreak: number;
  lastCompletedDate: string | null;
  ownedPets: PetSpeciesId[];
  equippedPet: PetSpeciesId | null;
  petName: string;
}

export const DEFAULT_LIFE_PROFILE: StudentLifeProfile = {
  campusXp: 150,
  questStreak: 0,
  lastCompletedDate: null,
  ownedPets: [],
  equippedPet: null,
  petName: ''
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function inferCourseLevel(cohortOrClass?: string): CourseLevel {
  const canonical = resolveCanonicalEslCourse(cohortOrClass);
  if (canonical === 'Pre-Starter' || canonical === 'Starter') return 'Starters';
  if (canonical) return canonical;
  return 'IELTS';
}

export function getClassroomBuildingForLevel(level: CourseLevel): {
  id: string;
  label: string;
  route: string;
} {
  switch (level) {
    case 'Starters':
      return { id: 'class_starters', label: 'Starters Classroom', route: '/starters/dashboard' };
    case 'Movers':
      return { id: 'class_movers', label: 'Movers Classroom', route: '/movers/dashboard' };
    case 'Flyers':
      return { id: 'class_flyers', label: 'Flyers Classroom', route: '/flyers/dashboard' };
    case 'KET':
      return { id: 'class_ket', label: 'KET Classroom', route: '/ket/dashboard' };
    case 'PET':
      return { id: 'class_pet', label: 'PET Classroom', route: '/pet/dashboard' };
    default:
      return { id: 'class_ielts1', label: 'IELTS 1 Classroom', route: '/ielts/dashboard' };
  }
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateDailyQuests(
  dateKey: string,
  courseLevel: CourseLevel,
  streak = 0,
  lastCompletedDate: string | null = null
): DailyQuestState {
  const seed = hashSeed(`${dateKey}:${courseLevel}`);
  const cls = getClassroomBuildingForLevel(courseLevel);

  const campusVariants: Array<{
    title: string;
    description: string;
    targetBuildingId: string;
    targetLabel: string;
    campusActivity: 'sky_cafe' | 'word_goal' | 'fishing_quiz';
  }> = [
    {
      title: 'Football Word-Goal Challenge',
      description: 'Score 3 English vocabulary goals on the Sports Park football pitch.',
      targetBuildingId: 'sports_football',
      targetLabel: 'Football Pitch',
      campusActivity: 'word_goal'
    },
    {
      title: 'Order in English at Sky Cafe',
      description: 'Ride the Cable Car to Summit Skywalk and order a drink from Barista Elena.',
      targetBuildingId: 'cable_car',
      targetLabel: 'Mountain Cable Car',
      campusActivity: 'sky_cafe'
    },
    {
      title: 'Lagoon Grammar Catch',
      description: 'Answer a course quiz at East Beach Fishing Lagoon and reel in a catch.',
      targetBuildingId: 'fishing_lagoon',
      targetLabel: 'Fishing Lagoon',
      campusActivity: 'fishing_quiz'
    }
  ];

  const pickedCampus = campusVariants[seed % campusVariants.length];

  const quests: DailyQuestItem[] = [
    {
      id: `q_academic_${dateKey}`,
      kind: 'academic_sync',
      title: `Complete 1 ${courseLevel} Practice Task`,
      description: `Submit any Reading, Listening, Writing, or Speaking task in ${courseLevel} today. Syncs automatically!`,
      targetBuildingId: 'practice_tests',
      targetLabel: 'Practice Test Arena',
      courseLevel,
      progress: 0,
      target: 1,
      dollarReward: 25,
      xpReward: 60,
      completed: false,
      claimed: false
    },
    {
      id: `q_sprint_${dateKey}`,
      kind: 'classroom_sprint',
      title: `${courseLevel} Classroom 3-Question Sprint`,
      description: `Visit ${cls.label} and answer 3 level-matched English questions.`,
      targetBuildingId: cls.id,
      targetLabel: cls.label,
      courseLevel,
      progress: 0,
      target: 3,
      dollarReward: 20,
      xpReward: 45,
      completed: false,
      claimed: false
    },
    {
      id: `q_campus_${dateKey}`,
      kind: 'campus_life',
      title: pickedCampus.title,
      description: pickedCampus.description,
      targetBuildingId: pickedCampus.targetBuildingId,
      targetLabel: pickedCampus.targetLabel,
      courseLevel,
      progress: 0,
      target: pickedCampus.campusActivity === 'word_goal' ? 3 : 1,
      dollarReward: 15,
      xpReward: 35,
      completed: false,
      claimed: false,
      campusActivity: pickedCampus.campusActivity
    }
  ];

  return {
    dateKey,
    quests,
    allClaimedBonusAwarded: false,
    streak,
    lastCompletedDate
  };
}

// ============================================================================
// CURRICULUM-MATCHED ENGLISH SPRINT & FOOTBALL WORD-GOAL QUESTION BANKS
// ============================================================================
export const CLASSROOM_SPRINT_QUESTIONS: Record<CourseLevel, SprintQuestion[]> = {
  Starters: [
    {
      id: 'st_1',
      level: 'Starters',
      prompt: 'Choose the correct word: "The cat is sleeping ___ the sofa."',
      options: ['on', 'at', 'to', 'for'],
      correctIndex: 0,
      explanation: 'We use "on" when something rests on top of a surface like a sofa.'
    },
    {
      id: 'st_2',
      level: 'Starters',
      prompt: 'Which animal lives in water and can swim very fast?',
      options: ['Elephant', 'Dolphin', 'Giraffe', 'Chicken'],
      correctIndex: 1,
      explanation: 'A dolphin is a fast swimmer that lives in the ocean.'
    },
    {
      id: 'st_3',
      level: 'Starters',
      prompt: 'Complete the sentence: "There ___ three red apples in the basket."',
      options: ['is', 'am', 'are', 'be'],
      correctIndex: 2,
      explanation: 'Use "are" with plural nouns like "three red apples".'
    },
    {
      id: 'st_4',
      level: 'Starters',
      prompt: 'What is the opposite of "big"?',
      options: ['Tall', 'Small', 'Happy', 'Fast'],
      correctIndex: 1,
      explanation: '"Small" is the opposite of "big".'
    }
  ],
  Movers: [
    {
      id: 'mv_1',
      level: 'Movers',
      prompt: 'Complete the sentence: "Yesterday, Mai ___ to the library after school."',
      options: ['go', 'goes', 'went', 'going'],
      correctIndex: 2,
      explanation: '"Yesterday" signals the past simple tense, so "go" becomes "went".'
    },
    {
      id: 'mv_2',
      level: 'Movers',
      prompt: 'Which word means "a place where you buy medicine"?',
      options: ['Bakery', 'Chemist', 'Station', 'Cinema'],
      correctIndex: 1,
      explanation: 'A chemist (or pharmacy) is where people buy medicine.'
    },
    {
      id: 'mv_3',
      level: 'Movers',
      prompt: 'Choose the right comparison: "My backpack is ___ than yours."',
      options: ['heavy', 'heavier', 'heaviest', 'more heavy'],
      correctIndex: 1,
      explanation: 'Two-syllable adjectives ending in -y change to -ier: heavier.'
    },
    {
      id: 'mv_4',
      level: 'Movers',
      prompt: 'Choose the best word: "We must be quiet ___ the test."',
      options: ['during', 'under', 'between', 'behind'],
      correctIndex: 0,
      explanation: '"During" refers to the time while an event is happening.'
    }
  ],
  Flyers: [
    {
      id: 'fl_1',
      level: 'Flyers',
      prompt: 'Complete: "If it rains tomorrow, we ___ indoor badminton."',
      options: ['play', 'played', 'will play', 'playing'],
      correctIndex: 2,
      explanation: 'First conditional uses If + present simple, will + base verb.'
    },
    {
      id: 'fl_2',
      level: 'Flyers',
      prompt: 'Which word describes someone who always tells the truth?',
      options: ['Honest', 'Curious', 'Noisy', 'Careless'],
      correctIndex: 0,
      explanation: 'An honest person always tells the truth.'
    },
    {
      id: 'fl_3',
      level: 'Flyers',
      prompt: 'Choose the right form: "She has lived in Phu Hoa ___ five years."',
      options: ['since', 'for', 'from', 'ago'],
      correctIndex: 1,
      explanation: 'Use "for" with a duration of time (five years).'
    },
    {
      id: 'fl_4',
      level: 'Flyers',
      prompt: 'What does an astronomer study?',
      options: ['Ocean fish', 'Stars and planets', 'Ancient coins', 'Weather maps'],
      correctIndex: 1,
      explanation: 'Astronomers study stars, planets, and space.'
    }
  ],
  KET: [
    {
      id: 'ket_1',
      level: 'KET',
      prompt: 'Choose the natural collocation: "Could you ___ me a favour?"',
      options: ['make', 'do', 'give', 'take'],
      correctIndex: 1,
      explanation: 'The natural English collocation is "do someone a favour".'
    },
    {
      id: 'ket_2',
      level: 'KET',
      prompt: 'Complete: "The museum was ___ crowded that we waited twenty minutes."',
      options: ['such', 'too', 'so', 'very'],
      correctIndex: 2,
      explanation: 'Use "so + adjective + that" to express cause and result.'
    },
    {
      id: 'ket_3',
      level: 'KET',
      prompt: 'Notice on a school door: "No food or drink inside the computer lab." What does it mean?',
      options: [
        'Students can eat lunch near the door.',
        'You must not bring snacks into this room.',
        'Free drinks are served after class.',
        'The computer lab is closed today.'
      ],
      correctIndex: 1,
      explanation: '"No food or drink" prohibits bringing snacks or beverages inside.'
    },
    {
      id: 'ket_4',
      level: 'KET',
      prompt: 'Choose the correct phrase: "I am looking forward to ___ you next week."',
      options: ['see', 'seeing', 'saw', 'seen'],
      correctIndex: 1,
      explanation: '"Look forward to" is followed by a gerund (-ing form).'
    }
  ],
  PET: [
    {
      id: 'pet_1',
      level: 'PET',
      prompt: 'Choose the best linker: "___ the heavy traffic, the team arrived on time."',
      options: ['Although', 'Despite', 'However', 'Because'],
      correctIndex: 1,
      explanation: '"Despite" is followed by a noun phrase ("the heavy traffic").'
    },
    {
      id: 'pet_2',
      level: 'PET',
      prompt: 'Which phrasal verb means "to postpone an event"?',
      options: ['Put off', 'Turn up', 'Look after', 'Give away'],
      correctIndex: 0,
      explanation: '"Put off" means to delay or postpone something to a later time.'
    },
    {
      id: 'pet_3',
      level: 'PET',
      prompt: 'Complete: "I wish I ___ speak three foreign languages fluently."',
      options: ['can', 'could', 'will', 'may'],
      correctIndex: 1,
      explanation: 'Use past modal "could" after "I wish" for present unreal wishes.'
    },
    {
      id: 'pet_4',
      level: 'PET',
      prompt: 'Choose the closest meaning to "reliable":',
      options: ['Dependable', 'Expensive', 'Unusual', 'Temporary'],
      correctIndex: 0,
      explanation: 'A reliable person or service is dependable and trustworthy.'
    }
  ],
  IELTS: [
    {
      id: 'ielts_1',
      level: 'IELTS',
      prompt: 'IELTS Writing Task 1: Which verb best describes a sudden, sharp rise?',
      options: ['Fluctuate', 'Surge', 'Plateau', 'Dwindle'],
      correctIndex: 1,
      explanation: '"Surge" conveys a rapid, strong upward trend.'
    },
    {
      id: 'ielts_2',
      level: 'IELTS',
      prompt: 'IELTS Academic Collocation: "Governments must ___ sustainable policies to curb emissions."',
      options: ['implement', 'do', 'open', 'make up'],
      correctIndex: 0,
      explanation: '"Implement policies" is a Band 8+ academic collocation.'
    },
    {
      id: 'ielts_3',
      level: 'IELTS',
      prompt: 'Choose the grammatically accurate Band 8 sentence:',
      options: [
        'Not only urban transport reduces traffic, it cuts pollution.',
        'Not only does public transit reduce congestion, but it also lowers emissions.',
        'Not only public transit reducing congestion, also it lowers emissions.',
        'Not only did public transit reduced congestion, it lowers emissions.'
      ],
      correctIndex: 1,
      explanation: '"Not only" at the start of a clause requires subject-auxiliary inversion ("does public transit reduce").'
    },
    {
      id: 'ielts_4',
      level: 'IELTS',
      prompt: 'IELTS Reading Vocabulary: What does "mitigate" most nearly mean?',
      options: ['Worsen rapidly', 'Make less severe', 'Measure accurately', 'Ignore completely'],
      correctIndex: 1,
      explanation: '"Mitigate" means to reduce the severity or negative impact of a problem.'
    },
    {
      id: 'ielts_5',
      level: 'IELTS',
      prompt: 'IELTS Speaking Part 3: Which phrase introduces a balanced concession?',
      options: [
        'Granted, remote work saves commuting time; nevertheless, it can weaken teamwork.',
        'Because remote work saves time, so teamwork is always gone.',
        'Remote work is good and also good for everything.',
        'Despite of remote work saving time, teamwork suffers.'
      ],
      correctIndex: 0,
      explanation: '"Granted... nevertheless..." demonstrates Band 8+ discourse cohesion.'
    }
  ]
};

export interface WordGoalChallenge {
  cue: string;
  options: string[];
  correctIndex: number;
  zoneLabel: 'Top Left' | 'Top Right' | 'Center Power' | 'Low Corner';
}

export const FOOTBALL_WORD_GOAL_BANK: WordGoalChallenge[] = [
  {
    cue: 'Synonym for "rapidly"',
    options: ['swiftly', 'barely', 'calmly', 'rarely'],
    correctIndex: 0,
    zoneLabel: 'Top Left'
  },
  {
    cue: 'Collocation: "___ a presentation"',
    options: ['deliver', 'eat', 'wear', 'climb'],
    correctIndex: 0,
    zoneLabel: 'Top Right'
  },
  {
    cue: 'Antonym of "scarce"',
    options: ['abundant', 'fragile', 'narrow', 'silent'],
    correctIndex: 0,
    zoneLabel: 'Center Power'
  },
  {
    cue: 'Meaning of "inevitable"',
    options: ['unavoidable', 'invisible', 'unfinished', 'unfriendly'],
    correctIndex: 0,
    zoneLabel: 'Low Corner'
  },
  {
    cue: 'Collocation: "___ an agreement"',
    options: ['reach', 'jump', 'paint', 'borrow'],
    correctIndex: 0,
    zoneLabel: 'Top Right'
  },
  {
    cue: 'Synonym for "beneficial"',
    options: ['advantageous', 'hazardous', 'repetitive', 'hesitant'],
    correctIndex: 0,
    zoneLabel: 'Top Left'
  },
  {
    cue: 'Meaning of "innovative"',
    options: ['original and creative', 'old-fashioned', 'overly cautious', 'easily broken'],
    correctIndex: 0,
    zoneLabel: 'Center Power'
  },
  {
    cue: 'Collocation: "___ research"',
    options: ['conduct', 'cook', 'fold', 'mend'],
    correctIndex: 0,
    zoneLabel: 'Low Corner'
  }
];

export function pickSprintQuestions(level: CourseLevel, dateKey: string, count = 3): SprintQuestion[] {
  const pool = CLASSROOM_SPRINT_QUESTIONS[level] || CLASSROOM_SPRINT_QUESTIONS.IELTS;
  const start = hashSeed(`${dateKey}:${level}:sprint`) % pool.length;
  const picked: SprintQuestion[] = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    picked.push(pool[(start + i) % pool.length]);
  }
  return picked;
}

// ============================================================================
// FIRESTORE + LOCALSTORAGE PERSISTENCE FOR QUESTS, DORM & LIFE PROFILE
// ============================================================================
export async function checkTodayRealExamSubmission(userId: string | undefined): Promise<boolean> {
  if (!userId) return false;
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const startMs = startOfDay.getTime();
    const q = query(collection(db, 'submissions'), where('userId', '==', userId));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data() as Record<string, unknown>;
      const createdAt = data.createdAt;
      let tsMs = 0;
      if (typeof createdAt === 'number') {
        tsMs = createdAt;
      } else if (createdAt && typeof (createdAt as { toMillis?: () => number }).toMillis === 'function') {
        tsMs = (createdAt as { toMillis: () => number }).toMillis();
      } else if (createdAt && typeof (createdAt as { seconds?: number }).seconds === 'number') {
        tsMs = (createdAt as { seconds: number }).seconds * 1000;
      }
      if (tsMs >= startMs) return true;
    }
  } catch {
    // Non-fatal; offline or guest
  }
  return false;
}

export async function loadDailyQuestState(
  userId: string | undefined,
  courseLevel: CourseLevel,
  currentStreak: number,
  lastCompletedDate: string | null
): Promise<DailyQuestState> {
  const dateKey = getLocalDateKey();
  const localKey = `eraverse_quests_${userId || 'guest'}_${dateKey}`;

  if (userId) {
    try {
      const ref = doc(db, 'eraverse_quests', `${userId}_${dateKey}`);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as DailyQuestState;
        if (Array.isArray(data.quests) && data.quests.length > 0) {
          return {
            ...data,
            streak: Math.max(currentStreak, data.streak || 0),
            lastCompletedDate: data.lastCompletedDate || lastCompletedDate
          };
        }
      }
    } catch {
      // Fallback to localStorage
    }
  }

  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyQuestState;
      if (parsed.dateKey === dateKey && Array.isArray(parsed.quests) && parsed.quests.length > 0) {
        return parsed;
      }
    }
  } catch {}

  return generateDailyQuests(dateKey, courseLevel, currentStreak, lastCompletedDate);
}

export async function saveDailyQuestState(
  userId: string | undefined,
  state: DailyQuestState
): Promise<void> {
  const localKey = `eraverse_quests_${userId || 'guest'}_${state.dateKey}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(state));
  } catch {}
  if (userId) {
    try {
      await setDoc(
        doc(db, 'eraverse_quests', `${userId}_${state.dateKey}`),
        {
          ...state,
          userId,
          updatedAt: Date.now()
        },
        { merge: true }
      );
    } catch {}
  }
}

export async function loadStudentDormState(userId: string | undefined): Promise<StudentDormState> {
  const localKey = `eraverse_dorm_${userId || 'guest'}_v1`;
  if (userId) {
    try {
      const snap = await getDoc(doc(db, 'eraverse_rooms', userId));
      if (snap.exists()) {
        const data = snap.data() as Partial<StudentDormState>;
        return {
          theme: data.theme || DEFAULT_DORM_STATE.theme,
          ownedFurniture:
            Array.isArray(data.ownedFurniture) && data.ownedFurniture.length > 0
              ? data.ownedFurniture
              : DEFAULT_DORM_STATE.ownedFurniture,
          placedItems: Array.isArray(data.placedItems)
            ? data.placedItems
            : DEFAULT_DORM_STATE.placedItems
        };
      }
    } catch {}
  }
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentDormState>;
      return {
        theme: parsed.theme || DEFAULT_DORM_STATE.theme,
        ownedFurniture:
          Array.isArray(parsed.ownedFurniture) && parsed.ownedFurniture.length > 0
            ? parsed.ownedFurniture
            : DEFAULT_DORM_STATE.ownedFurniture,
        placedItems: Array.isArray(parsed.placedItems)
          ? parsed.placedItems
          : DEFAULT_DORM_STATE.placedItems
      };
    }
  } catch {}
  return DEFAULT_DORM_STATE;
}

export async function saveStudentDormState(
  userId: string | undefined,
  state: StudentDormState
): Promise<void> {
  const localKey = `eraverse_dorm_${userId || 'guest'}_v1`;
  try {
    localStorage.setItem(localKey, JSON.stringify(state));
  } catch {}
  if (userId) {
    try {
      await setDoc(
        doc(db, 'eraverse_rooms', userId),
        {
          ...state,
          userId,
          updatedAt: Date.now()
        },
        { merge: true }
      );
    } catch {}
  }
}

export async function loadStudentLifeProfile(
  userId: string | undefined
): Promise<StudentLifeProfile> {
  const localKey = `eraverse_life_${userId || 'guest'}_v1`;
  if (userId) {
    try {
      const snap = await getDoc(doc(db, 'users', userId));
      if (snap.exists()) {
        const data = snap.data() as Record<string, unknown>;
        return {
          campusXp: typeof data.campusXp === 'number' ? data.campusXp : 150,
          questStreak: typeof data.questStreak === 'number' ? data.questStreak : 0,
          lastCompletedDate:
            typeof data.lastQuestCompletedDate === 'string' ? data.lastQuestCompletedDate : null,
          ownedPets: Array.isArray(data.ownedPets) ? (data.ownedPets as PetSpeciesId[]) : [],
          equippedPet:
            typeof data.equippedPet === 'string' ? (data.equippedPet as PetSpeciesId) : null,
          petName: typeof data.petName === 'string' ? data.petName : ''
        };
      }
    } catch {}
  }
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      return { ...DEFAULT_LIFE_PROFILE, ...(JSON.parse(raw) as Partial<StudentLifeProfile>) };
    }
  } catch {}
  return DEFAULT_LIFE_PROFILE;
}

export async function saveStudentLifeProfile(
  userId: string | undefined,
  profile: StudentLifeProfile
): Promise<void> {
  const localKey = `eraverse_life_${userId || 'guest'}_v1`;
  try {
    localStorage.setItem(localKey, JSON.stringify(profile));
  } catch {}
  if (userId) {
    try {
      await setDoc(
        doc(db, 'users', userId),
        {
          campusXp: profile.campusXp,
          questStreak: profile.questStreak,
          lastQuestCompletedDate: profile.lastCompletedDate,
          ownedPets: profile.ownedPets,
          equippedPet: profile.equippedPet,
          petName: profile.petName,
          updatedAt: Date.now()
        },
        { merge: true }
      );
    } catch {}
  }
}
