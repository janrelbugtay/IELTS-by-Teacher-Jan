import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Crosshair,
  Shield,
  Heart,
  Zap,
  Trophy,
  X,
  RotateCcw,
  BookOpen,
  Volume2,
  VolumeX,
  Users,
  Bot,
  Sparkles,
  GraduationCap,
  Smartphone,
  Monitor,
  SwitchCamera,
  ZoomIn
} from 'lucide-react';
import {
  ARENA_HALF_D,
  ARENA_HALF_W,
  ArenaBuiltPresetData,
  ArenaPowerupItem,
  buildAvatarPaintballFighter3D,
  buildHamsterFighter3D,
  buildMegaArenaPresetObjects,
  createArenaTurfTexture,
  getMegaArenaGroundHeight,
  HAMSTER_SKINS,
  MEGA_ARENA_PRESETS,
  MegaArenaPresetId
} from '../utils/eraverseMegaStadium3D';
import {
  ESL_COURSES,
  NATIVE_COURSE_DECKS,
  normalizeCourseLevel
} from '../data/eraGamesCourseDecks';
import {
  adaptGameForBubbleIsland,
  extractCambridgeCourse,
  fetchLiveHamsterCommunityGames
} from '../lib/hamsterSync';
import type { EslCourseLevel } from '../types';

interface MegaStadiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerProfile?: Record<string, any> | null;
  studentCourse?: string | null;
  studentCohort?: string | null;
  userId?: string | null;
  isAdmin?: boolean;
  onFinishMatch?: (result: {
    playerScore: number;
    playerKos: number;
    teamWon: boolean;
    dollarsEarned: number;
    xpEarned: number;
  }) => void;
}

type PlayerStance = 'stand' | 'crouch' | 'crawl';
type AimControlMode = 'shoulder' | 'separate';
type CameraViewPreset = 'standard' | 'tactical' | 'wide';

interface StadiumQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  sourceTitle: string;
  isCommunity: boolean;
}

const CAMERA_PRESETS: Record<
  CameraViewPreset,
  { dist: number; height: number; shoulder: number; lookRight: number; lookDist: number; label: string }
> = {
  standard: { dist: 7.4, height: 3.15, shoulder: 1.12, lookRight: 0.55, lookDist: 26, label: 'Standard' },
  tactical: { dist: 5.5, height: 2.38, shoulder: 1.05, lookRight: 0.45, lookDist: 28, label: 'Tactical' },
  wide: { dist: 9.8, height: 4.1, shoulder: 1.25, lookRight: 0.65, lookDist: 28, label: 'Wide' }
};

function cleanQuestionPrompt(text: string): string {
  return text
    .replace(/_{3,}/g, '_____')
    .replace(/^(Question\s*\d+\s*[:.-]\s*)/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveAutoCourse(rawCourse?: string | null, rawCohort?: string | null): EslCourseLevel {
  const combined = `${rawCourse || ''} ${rawCohort || ''}`.trim().toLowerCase();
  if (!combined) return 'IELTS';
  if (combined.includes('pre-starter') || combined.includes('pre starter')) return 'Pre-Starter';
  if (combined.includes('starter')) return 'Starter';
  if (combined.includes('mover')) return 'Movers';
  if (combined.includes('flyer')) return 'Flyers';
  if (combined.includes('ket') || combined.includes('a2')) return 'KET';
  if (combined.includes('pet') || combined.includes('b1')) return 'PET';
  if (combined.includes('ielts') || combined.includes('teacher') || combined.includes('admin')) {
    return 'IELTS';
  }
  return normalizeCourseLevel(combined);
}

// Course-specific curated backup questions (used alongside Native Course Decks & Live Community Games)
const COURSE_FALLBACK_QUESTIONS: Record<EslCourseLevel, StadiumQuizQuestion[]> = {
  'Pre-Starter': [
    {
      id: 'ps-ms-1',
      prompt: 'What color is the bright sun in the sky?',
      options: ['Yellow', 'Purple', 'Black', 'Brown'],
      correctIndex: 0,
      sourceTitle: 'Pre-Starter Core',
      isCommunity: false
    },
    {
      id: 'ps-ms-2',
      prompt: 'Complete: "I _____ a happy student."',
      options: ['am', 'is', 'are', 'be'],
      correctIndex: 0,
      sourceTitle: 'Pre-Starter Core',
      isCommunity: false
    },
    {
      id: 'ps-ms-3',
      prompt: 'Which animal says "Meow"?',
      options: ['Dog', 'Cat', 'Duck', 'Cow'],
      correctIndex: 1,
      sourceTitle: 'Pre-Starter Core',
      isCommunity: false
    },
    {
      id: 'ps-ms-4',
      prompt: 'How many legs does a dog have?',
      options: ['Two', 'Three', 'Four', 'Six'],
      correctIndex: 2,
      sourceTitle: 'Pre-Starter Core',
      isCommunity: false
    }
  ],
  Starter: [
    {
      id: 'st-ms-1',
      prompt: 'Complete: "She _____ playing in the park now."',
      options: ['is', 'are', 'am', 'be'],
      correctIndex: 0,
      sourceTitle: 'Starters Core',
      isCommunity: false
    },
    {
      id: 'st-ms-2',
      prompt: 'What do you wear on your feet when you run?',
      options: ['Hat', 'Shoes', 'Gloves', 'Glasses'],
      correctIndex: 1,
      sourceTitle: 'Starters Core',
      isCommunity: false
    },
    {
      id: 'st-ms-3',
      prompt: 'Complete: "There _____ three apples on the table."',
      options: ['is', 'am', 'are', 'be'],
      correctIndex: 2,
      sourceTitle: 'Starters Core',
      isCommunity: false
    },
    {
      id: 'st-ms-4',
      prompt: 'Choose the opposite of "BIG":',
      options: ['Tall', 'Small', 'Fast', 'Hot'],
      correctIndex: 1,
      sourceTitle: 'Starters Core',
      isCommunity: false
    }
  ],
  Movers: [
    {
      id: 'mv-ms-1',
      prompt: 'Complete: "Yesterday, Tom _____ to the zoo with his sister."',
      options: ['go', 'goes', 'went', 'going'],
      correctIndex: 2,
      sourceTitle: 'Movers Core',
      isCommunity: false
    },
    {
      id: 'mv-ms-2',
      prompt: 'Complete: "An elephant is _____ than a hamster."',
      options: ['big', 'bigger', 'biggest', 'more big'],
      correctIndex: 1,
      sourceTitle: 'Movers Core',
      isCommunity: false
    },
    {
      id: 'mv-ms-3',
      prompt: 'Where do you go to borrow books to read?',
      options: ['Library', 'Cinema', 'Station', 'Hospital'],
      correctIndex: 0,
      sourceTitle: 'Movers Core',
      isCommunity: false
    },
    {
      id: 'mv-ms-4',
      prompt: 'Complete: "You _____ wear a helmet when you ride a bike."',
      options: ['must', 'did', 'was', 'does'],
      correctIndex: 0,
      sourceTitle: 'Movers Core',
      isCommunity: false
    }
  ],
  Flyers: [
    {
      id: 'fl-ms-1',
      prompt: 'Complete: "If it rains tomorrow, we _____ stay indoors."',
      options: ['will', 'would', 'did', 'were'],
      correctIndex: 0,
      sourceTitle: 'Flyers Core',
      isCommunity: false
    },
    {
      id: 'fl-ms-2',
      prompt: 'Complete: "Emma has lived in this town _____ 2021."',
      options: ['for', 'since', 'during', 'from'],
      correctIndex: 1,
      sourceTitle: 'Flyers Core',
      isCommunity: false
    },
    {
      id: 'fl-ms-3',
      prompt: 'What do you call a person who flies a spaceship?',
      options: ['Mechanic', 'Astronaut', 'Journalist', 'Photographer'],
      correctIndex: 1,
      sourceTitle: 'Flyers Core',
      isCommunity: false
    },
    {
      id: 'fl-ms-4',
      prompt: 'Complete: "The museum was closed, _____ we visited the park instead."',
      options: ['because', 'so', 'although', 'unless'],
      correctIndex: 1,
      sourceTitle: 'Flyers Core',
      isCommunity: false
    }
  ],
  KET: [
    {
      id: 'ket-ms-1',
      prompt: 'Complete: "I have _____ finished my homework, so I can play now."',
      options: ['already', 'yet', 'still', 'ever'],
      correctIndex: 0,
      sourceTitle: 'KET (A2) Core',
      isCommunity: false
    },
    {
      id: 'ket-ms-2',
      prompt: 'Complete: "He is interested _____ learning how to play tennis."',
      options: ['on', 'at', 'in', 'with'],
      correctIndex: 2,
      sourceTitle: 'KET (A2) Core',
      isCommunity: false
    },
    {
      id: 'ket-ms-3',
      prompt: 'Complete: "While I _____ walking home, I met my best friend."',
      options: ['am', 'was', 'were', 'have'],
      correctIndex: 1,
      sourceTitle: 'KET (A2) Core',
      isCommunity: false
    },
    {
      id: 'ket-ms-4',
      prompt: 'Which word means "a trip from one place to another"?',
      options: ['Journey', 'Luggage', 'Ticket', 'Passenger'],
      correctIndex: 0,
      sourceTitle: 'KET (A2) Core',
      isCommunity: false
    }
  ],
  PET: [
    {
      id: 'pet-ms-1',
      prompt: 'Complete: "Despite _____ exhausted, she completed the final lap."',
      options: ['she was', 'be', 'being', 'to be'],
      correctIndex: 2,
      sourceTitle: 'PET (B1) Core',
      isCommunity: false
    },
    {
      id: 'pet-ms-2',
      prompt: 'Complete: "I look forward to _____ from you next week."',
      options: ['hear', 'hearing', 'heard', 'be hearing'],
      correctIndex: 1,
      sourceTitle: 'PET (B1) Core',
      isCommunity: false
    },
    {
      id: 'pet-ms-3',
      prompt: 'Complete: "The match had to be _____ off because of the storm."',
      options: ['put', 'taken', 'given', 'made'],
      correctIndex: 0,
      sourceTitle: 'PET (B1) Core',
      isCommunity: false
    },
    {
      id: 'pet-ms-4',
      prompt: 'Complete: "If I _____ more free time, I would learn the guitar."',
      options: ['have', 'had', 'will have', 'would have'],
      correctIndex: 1,
      sourceTitle: 'PET (B1) Core',
      isCommunity: false
    }
  ],
  IELTS: [
    {
      id: 'ielts-ms-1',
      prompt: 'Which word means "to make a problem less severe"?',
      options: ['Mitigate', 'Exaggerate', 'Provoke', 'Neglect'],
      correctIndex: 0,
      sourceTitle: 'IELTS Academic',
      isCommunity: false
    },
    {
      id: 'ielts-ms-2',
      prompt: 'Choose the best synonym for "UBIQUITOUS":',
      options: ['Rarely seen', 'Present everywhere', 'Very expensive', 'Outdated'],
      correctIndex: 1,
      sourceTitle: 'IELTS Academic',
      isCommunity: false
    },
    {
      id: 'ielts-ms-3',
      prompt: 'Complete: "_____ the tight deadline, the research team delivered a thorough report."',
      options: ['Notwithstanding', 'Whereas', 'Consequently', 'Furthermore'],
      correctIndex: 0,
      sourceTitle: 'IELTS Academic',
      isCommunity: false
    },
    {
      id: 'ielts-ms-4',
      prompt: 'Choose the most accurate academic collocation: "_____ significant progress"',
      options: ['Do', 'Make', 'Take', 'Perform'],
      correctIndex: 1,
      sourceTitle: 'IELTS Academic',
      isCommunity: false
    }
  ]
};

// Procedural Web Audio SFX Engine (ported from hamsterenglish.online)
class MegaStadiumSfx {
  ctx: AudioContext | null = null;
  enabled = true;

  private ensure() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playShot() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playSplat() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.07);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playBounce() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.14);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playCameraSwitch() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.06);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playWrong() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.16);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playCorrect() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      g.gain.setValueAtTime(0.14, now + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.16);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.17);
    });
  }

  playKO() {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      const filt = c.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2200, now + idx * 0.09);
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      g.gain.setValueAtTime(0.12, now + idx * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.18);
      osc.connect(filt);
      filt.connect(g);
      g.connect(c.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.2);
    });
  }
}

interface AiBotFighter {
  id: string;
  name: string;
  team: 'red' | 'blue';
  skinIdx: number;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  jumpVy: number;
  rotY: number;
  hp: number;
  shield: number;
  walkPhase: number;
  fireCooldown: number;
  strafeDir: number;
  strafeTimer: number;
  targetX: number;
  targetZ: number;
  speedBoostUntil: number;
  respawnAt: number;
  alive: boolean;
}

interface PaintballProjectile {
  ownerId: string;
  ownerName: string;
  ownerTeam: 'red' | 'blue';
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  damage: number;
  color: number;
  life: number;
}

interface SplashParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface KillFeedEntry {
  id: string;
  text: string;
  color: string;
}

const AI_BLUE_NAMES = ['Robo-Pip', 'Cyber-Mocha', 'Turbo-Pearl', 'Laser-Caramel'];
const AI_RED_ALLY_NAMES = ['Sunny-Bot', 'Pudding-Ally'];
const BALLS_PER_QUESTION = 10;
const QUIZ_SECONDS = 15;

export const EraVerseMegaStadiumModal: React.FC<MegaStadiumModalProps> = ({
  isOpen,
  onClose,
  playerName,
  playerProfile,
  studentCourse,
  studentCohort,
  isAdmin = false,
  onFinishMatch
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef<MegaStadiumSfx>(new MegaStadiumSfx());
  const playerProfileRef = useRef<Record<string, any> | null | undefined>(playerProfile);
  playerProfileRef.current = playerProfile;

  // Automatically resolve student's enrolled course (Pre-Starter / Starter / Movers / Flyers / KET / PET / IELTS)
  const autoDetectedCourse = useMemo(
    () => resolveAutoCourse(studentCourse, studentCohort),
    [studentCourse, studentCohort]
  );
  const [activeCourse, setActiveCourse] = useState<EslCourseLevel>(autoDetectedCourse);
  const [communityQuestionsByCourse, setCommunityQuestionsByCourse] = useState<
    Record<string, StadiumQuizQuestion[]>
  >({});
  const [communityLoaded, setCommunityLoaded] = useState(false);

  useEffect(() => {
    setActiveCourse(autoDetectedCourse);
  }, [autoDetectedCourse]);

  // Fetch live Community Games from hamsterSync & classify by exact Cambridge / IELTS course
  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    fetchLiveHamsterCommunityGames()
      .then((res) => {
        if (!mounted) return;
        const games = Array.isArray(res) ? res : res?.games || [];
        const grouped: Record<string, StadiumQuizQuestion[]> = {};
        for (const g of games) {
          const cam = extractCambridgeCourse(g);
          const adapted = adaptGameForBubbleIsland(g);
          if (adapted.questions && adapted.questions.length > 0) {
            const targetLevels: EslCourseLevel[] =
              cam === 'Starters' ? ['Pre-Starter', 'Starter'] : [cam as EslCourseLevel];
            const gameTitle = String(g.title || `${cam} Community`).trim();
            targetLevels.forEach((lvl) => {
              if (!grouped[lvl]) grouped[lvl] = [];
              adapted.questions.forEach((q, idx) => {
                const cleaned = cleanQuestionPrompt(q.text || '');
                if (
                  cleaned.length >= 6 &&
                  q.options &&
                  q.options.length >= 3 &&
                  q.options.every((o) => String(o).trim().length > 0)
                ) {
                  grouped[lvl].push({
                    id: `community-${g.id}-${idx}`,
                    prompt: cleaned,
                    options: q.options.slice(0, 4).map((o) => String(o).trim()),
                    correctIndex: Math.max(0, Math.min(q.answerIndex, q.options.slice(0, 4).length - 1)),
                    sourceTitle: gameTitle,
                    isCommunity: true
                  });
                }
              });
            });
          }
        }
        setCommunityQuestionsByCourse(grouped);
        setCommunityLoaded(true);
      })
      .catch(() => {
        if (mounted) setCommunityLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  // Build deduplicated course-specific question pool: Live Community Games (for this course) + Native Course Decks + Curated fallback
  const courseQuestionPool = useMemo<StadiumQuizQuestion[]>(() => {
    const liveQs = communityQuestionsByCourse[activeCourse] || [];
    const nativeDecks = NATIVE_COURSE_DECKS.filter((d) => d.course === activeCourse);
    const nativeQs: StadiumQuizQuestion[] = nativeDecks.flatMap((d) =>
      d.questions.map((q) => ({
        id: `native-${d.id}-${q.id}`,
        prompt: cleanQuestionPrompt(q.prompt),
        options: q.options.slice(0, 4).map((o) => String(o).trim()),
        correctIndex: q.correctIndex,
        sourceTitle: d.title,
        isCommunity: false
      }))
    );
    const fallbackQs = COURSE_FALLBACK_QUESTIONS[activeCourse] || COURSE_FALLBACK_QUESTIONS.IELTS;

    const seen = new Set<string>();
    const combined: StadiumQuizQuestion[] = [];
    for (const q of [...liveQs, ...nativeQs, ...fallbackQs]) {
      const key = q.prompt.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(q);
    }
    return combined.length > 0 ? combined : COURSE_FALLBACK_QUESTIONS.IELTS;
  }, [activeCourse, communityQuestionsByCourse]);

  const shuffledQuestionIndices = useMemo(() => {
    const arr = courseQuestionPool.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [courseQuestionPool]);

  const [arenaPreset, setArenaPreset] = useState<MegaArenaPresetId>('stadium');
  const [matchMode, setMatchMode] = useState<'teams' | 'solo'>('teams');
  const [matchPhase, setMatchPhase] = useState<'playing' | 'results'>('playing');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Authentic hamsterenglish.online gameplay HUD states
  const [hp, setHp] = useState(100);
  const [shield, setShield] = useState(100);
  const [ammo, setAmmo] = useState(24);
  const [healthCans, setHealthCans] = useState(1);
  const [shieldCans, setShieldCans] = useState(1);
  const [playerScore, setPlayerScore] = useState(0);
  const [redScore, setRedScore] = useState(0);
  const [blueScore, setBlueScore] = useState(0);
  const [playerKos, setPlayerKos] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [killFeed, setKillFeed] = useState<KillFeedEntry[]>([]);

  // Question Box modal states
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizTimeLeft, setQuizTimeLeft] = useState(QUIZ_SECONDS);
  const [quizSelectedIdx, setQuizSelectedIdx] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);

  // Authentic hamsterenglish.online control states
  const [playerStance, setPlayerStance] = useState<PlayerStance>('stand');
  const [isAdsScoped, setIsAdsScoped] = useState(false);
  const [aimControlMode, setAimControlMode] = useState<AimControlMode>('shoulder');
  const [cameraViewPreset, setCameraViewPreset] = useState<CameraViewPreset>('standard');
  const [isTouchHudVisible, setIsTouchHudVisible] = useState(() =>
    typeof window !== 'undefined' && (window.innerWidth <= 920 || navigator.maxTouchPoints > 0)
  );
  const [virtualMouseLocked, setVirtualMouseLocked] = useState(false);
  const [crosshairSpread, setCrosshairSpread] = useState(9);
  const [crosshairTargetLocked, setCrosshairTargetLocked] = useState(false);
  const [separateReticle, setSeparateReticle] = useState({ x: 50, y: 46 });
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const [immuneSecLeft, setImmuneSecLeft] = useState(0);

  const joyTouchIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef({ x: 0, y: 0 });
  const separateReticleRef = useRef({ x: 50, y: 46 });
  const crosshairSpreadRef = useRef(9);
  const rewardGrantedRef = useRef(false);

  // Mutable shared ref read by 60fps Three.js loop (matching hamsterenglish.online ms.current)
  const stateRef = useRef({
    arenaPreset: 'stadium' as MegaArenaPresetId,
    matchMode: 'teams' as 'teams' | 'solo',
    matchPhase: 'playing' as 'playing' | 'results',
    quizOpen: false,
    hp: 100,
    shield: 100,
    ammo: 24,
    healthCans: 1,
    shieldCans: 1,
    playerScore: 0,
    redScore: 0,
    blueScore: 0,
    playerKos: 0,
    timeLeft: 120,
    immuneUntil: 0,
    playerStance: 'stand' as PlayerStance,
    isAdsScoped: false,
    aimControlMode: 'shoulder' as AimControlMode,
    cameraViewPreset: 'standard' as CameraViewPreset,
    isTouchHudVisible: false,
    cameraSensitivity: 1,
    aimSensitivity: 1,
    playerName: playerName || 'Student'
  });

  const engineActionsRef = useRef<{
    rebuildPreset: (preset: MegaArenaPresetId) => void;
    restartMatch: (mode: 'teams' | 'solo', preset: MegaArenaPresetId) => void;
    triggerFire: () => void;
    setShootHeld: (held: boolean) => void;
    triggerJump: () => void;
    toggleStance: (target: 'crouch' | 'crawl') => void;
    toggleScope: () => void;
    switchShoulder: () => void;
    useCan: (type: 'health' | 'shield') => void;
    setJoy: (x: number, z: number) => void;
    releaseInputLocks: () => void;
  } | null>(null);

  useEffect(() => {
    stateRef.current.playerName = playerName || 'Student';
  }, [playerName]);

  useEffect(() => {
    sfxRef.current.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    stateRef.current.playerStance = playerStance;
  }, [playerStance]);

  useEffect(() => {
    stateRef.current.isAdsScoped = isAdsScoped;
  }, [isAdsScoped]);

  useEffect(() => {
    stateRef.current.aimControlMode = aimControlMode;
  }, [aimControlMode]);

  useEffect(() => {
    stateRef.current.cameraViewPreset = cameraViewPreset;
  }, [cameraViewPreset]);

  useEffect(() => {
    stateRef.current.isTouchHudVisible = isTouchHudVisible;
  }, [isTouchHudVisible]);

  const showBanner = useCallback((msg: string, ms = 1900) => {
    setBannerMsg(msg);
    window.setTimeout(() => {
      setBannerMsg((prev) => (prev === msg ? null : prev));
    }, ms);
  }, []);

  const pushFeed = useCallback((text: string, color: string) => {
    setKillFeed((prev) => [{ id: `${Date.now()}-${Math.random()}`, text, color }, ...prev].slice(0, 4));
  }, []);

  // Exact hamsterenglish.online Ki() / gl() Question Box open/close with golden immunity shield
  const openQuestionBox = useCallback(() => {
    if (stateRef.current.matchPhase === 'results') return;
    engineActionsRef.current?.releaseInputLocks();
    const shieldUntil = Math.max(stateRef.current.immuneUntil, performance.now() + 16500);
    stateRef.current.immuneUntil = shieldUntil;
    stateRef.current.quizOpen = true;
    setVirtualMouseLocked(false);
    setQuizSelectedIdx(null);
    setQuizFeedback(null);
    setQuizTimeLeft(QUIZ_SECONDS);
    setQuizOpen(true);
  }, []);

  const closeQuestionBox = useCallback(() => {
    stateRef.current.quizOpen = false;
    setQuizOpen(false);
    setQuizSelectedIdx(null);
    setQuizFeedback(null);
    const shortGrace = performance.now() + 1500;
    if (stateRef.current.immuneUntil > shortGrace) {
      stateRef.current.immuneUntil = shortGrace;
    }
  }, []);

  // Current course-specific question & shuffled answer choices
  const currentQuestion = useMemo<StadiumQuizQuestion>(() => {
    const idx = shuffledQuestionIndices[quizIdx % shuffledQuestionIndices.length] ?? 0;
    return courseQuestionPool[idx] || courseQuestionPool[0];
  }, [courseQuestionPool, shuffledQuestionIndices, quizIdx]);

  const displayedQuizOptions = useMemo(() => {
    const entries = currentQuestion.options.map((text, origIdx) => ({
      text,
      isCorrect: origIdx === currentQuestion.correctIndex
    }));
    const seedStr = `${currentQuestion.id}-${quizIdx}`;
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
  }, [currentQuestion, quizIdx]);

  // Question countdown timer (matching hamsterenglish.online)
  useEffect(() => {
    if (!quizOpen || matchPhase === 'results' || quizSelectedIdx !== null) return;
    setQuizTimeLeft(QUIZ_SECONDS);
    const interval = window.setInterval(() => {
      setQuizTimeLeft((prev) => {
        if (prev <= 1) {
          sfxRef.current.playWrong();
          setQuizStreak(0);
          setQuizSelectedIdx(-1);
          setQuizFeedback('⏰ Time up! Next question...');
          window.setTimeout(() => {
            setQuizSelectedIdx(null);
            setQuizFeedback(null);
            setQuizIdx((idx) => idx + 1);
          }, 950);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [quizOpen, matchPhase, quizIdx, quizSelectedIdx]);

  // Immunity countdown badge
  useEffect(() => {
    if (!isOpen) return;
    const id = window.setInterval(() => {
      const rem = stateRef.current.immuneUntil - performance.now();
      setImmuneSecLeft(rem > 0 ? Math.ceil(rem / 1000) : 0);
    }, 250);
    return () => window.clearInterval(id);
  }, [isOpen]);

  const finishAndReward = useCallback(
    (finalRed: number, finalBlue: number, finalPlayerScore: number, finalKos: number) => {
      if (rewardGrantedRef.current) return;
      rewardGrantedRef.current = true;
      const teamWon = finalRed >= finalBlue;
      const dollarsEarned = Math.max(8, Math.min(80, Math.round(finalPlayerScore / 15) + (teamWon ? 15 : 5)));
      const xpEarned = Math.max(25, Math.min(250, finalKos * 25 + (teamWon ? 50 : 20)));
      sfxRef.current.playKO();
      onFinishMatch?.({
        playerScore: finalPlayerScore,
        playerKos: finalKos,
        teamWon,
        dollarsEarned,
        xpEarned
      });
    },
    [onFinishMatch]
  );

  // Match countdown timer
  useEffect(() => {
    if (!isOpen || matchPhase !== 'playing') return;
    const timer = window.setInterval(() => {
      if (stateRef.current.matchPhase !== 'playing') return;
      stateRef.current.timeLeft = Math.max(0, stateRef.current.timeLeft - 1);
      setTimeLeft(stateRef.current.timeLeft);
      if (stateRef.current.timeLeft <= 0) {
        stateRef.current.matchPhase = 'results';
        setMatchPhase('results');
        engineActionsRef.current?.releaseInputLocks();
        finishAndReward(
          stateRef.current.redScore,
          stateRef.current.blueScore,
          stateRef.current.playerScore,
          stateRef.current.playerKos
        );
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, matchPhase, finishAndReward]);

  // Exact hamsterenglish.online Virtual Touch Joystick handlers (ob, py, $v, tf)
  const updateTouchJoystick = useCallback((clientX: number, clientY: number) => {
    const dx = clientX - joyOriginRef.current.x;
    const dy = clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      setJoyKnob({ x: 0, y: 0 });
      engineActionsRef.current?.setJoy(0, 0);
      return;
    }
    const mag = (Math.min(42, dist) - 6) / 36;
    const ang = Math.atan2(dy, dx);
    const jx = Math.cos(ang) * mag;
    const jy = Math.sin(ang) * mag;
    setJoyKnob({ x: jx, y: jy });
    engineActionsRef.current?.setJoy(jx, jy);
  }, []);

  const handleJoystickStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (joyTouchIdRef.current !== null) return;
      const t = e.changedTouches[0];
      if (!t) return;
      joyTouchIdRef.current = t.identifier;
      const rect = e.currentTarget.getBoundingClientRect();
      joyOriginRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      updateTouchJoystick(t.clientX, t.clientY);
    },
    [updateTouchJoystick]
  );

  const handleJoystickMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (joyTouchIdRef.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joyTouchIdRef.current) {
          updateTouchJoystick(t.clientX, t.clientY);
          break;
        }
      }
    },
    [updateTouchJoystick]
  );

  const handleJoystickEnd = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchIdRef.current) {
        joyTouchIdRef.current = null;
        setJoyKnob({ x: 0, y: 0 });
        engineActionsRef.current?.setJoy(0, 0);
        break;
      }
    }
  }, []);

  // Main Three.js 3D Mega Stadium Engine (1:1 lighting, mouse/touch/aim/camera parity with hamsterenglish.online)
  useEffect(() => {
    if (!isOpen || !mountRef.current) return;
    const container = mountRef.current;

    // Reset match state on open
    rewardGrantedRef.current = false;
    stateRef.current.hp = 100;
    stateRef.current.shield = 100;
    stateRef.current.ammo = 24;
    stateRef.current.healthCans = 1;
    stateRef.current.shieldCans = 1;
    stateRef.current.playerScore = 0;
    stateRef.current.redScore = 0;
    stateRef.current.blueScore = 0;
    stateRef.current.playerKos = 0;
    stateRef.current.timeLeft = 120;
    stateRef.current.matchPhase = 'playing';
    stateRef.current.quizOpen = false;
    stateRef.current.immuneUntil = performance.now() + 2600;
    stateRef.current.playerStance = 'stand';
    stateRef.current.isAdsScoped = false;
    setHp(100);
    setShield(100);
    setAmmo(24);
    setHealthCans(1);
    setShieldCans(1);
    setPlayerScore(0);
    setRedScore(0);
    setBlueScore(0);
    setPlayerKos(0);
    setTimeLeft(120);
    setMatchPhase('playing');
    setQuizOpen(false);
    setPlayerStance('stand');
    setIsAdsScoped(false);
    setVirtualMouseLocked(false);
    setKillFeed([]);

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // Match EraVerse bright sunny daylight sky, fog, exposure, and IBL so inside matches outside 1:1
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa5dff9);
    scene.fog = new THREE.FogExp2(0xa5dff9, 0.0019);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const getBaseFov = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(1, h);
      return aspect < 1 ? THREE.MathUtils.clamp(56 / Math.pow(aspect, 0.42), 54, 72) : w < 1200 ? 52 : 48;
    };
    const camera = new THREE.PerspectiveCamera(getBaseFov(), width / Math.max(1, height), 0.1, 520);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0; // Matches EraVerse bright daylight exposure
    renderer.setPixelRatio(isSoftwareGl ? 0.85 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72; // Crisp bright reflections on avatar, crown, and glossy bunkers
    pmrem.dispose();

    // Bright EraVerse 3-point daylight rig (prevents dark shadows on player back/hair/bunkers)
    scene.add(new THREE.AmbientLight(0xffffff, 0.36));
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x4ade80, 0.96);
    hemiLight.position.set(0, 95, 0);
    scene.add(hemiLight);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.48);
    sun.position.set(65, 110, 60);
    if (!isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 260;
      sun.shadow.camera.left = -78;
      sun.shadow.camera.right = 78;
      sun.shadow.camera.top = 78;
      sun.shadow.camera.bottom = -78;
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.025;
    }
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.56);
    rimLight.position.set(-65, 55, -55);
    scene.add(rimLight);

    // Outer campus meadow grass plane matching bright EraVerse campus lawn
    const outerGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ color: 0x72db74, roughness: 0.85, metalness: 0.02 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.04;
    scene.add(outerGrass);

    // 1. Stadium Turf Ground (sized cleanly to the stadium interior footprint)
    const turfTex = createArenaTurfTexture();
    turfTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry((ARENA_HALF_W + 2) * 2, (ARENA_HALF_D + 2) * 2),
      new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.82, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    // Team spawn pads (West = Red/Player, East = Blue/Computer AI)
    const addTeamPad = (px: number, pz: number, rotY: number, colorHex: number) => {
      const pad = new THREE.Group();
      pad.position.set(px, 0, pz);
      pad.rotation.y = rotY;
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(19.6, 10.4),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.24,
          polygonOffset: true,
          polygonOffsetFactor: -1
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.03;
      pad.add(floor);
      const borderMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.25,
        roughness: 0.3
      });
      [-5.2, 5.2].forEach((bz) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(20, 0.16, 0.36), borderMat);
        b.position.set(0, 0.08, bz);
        pad.add(b);
      });
      [-9.8, 9.8].forEach((bx) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 10.4), borderMat);
        b.position.set(bx, 0.08, 0);
        pad.add(b);
      });
      scene.add(pad);
    };
    addTeamPad(-46, 0, Math.PI / 2, 0xf43f5e);
    addTeamPad(46, 0, Math.PI / 2, 0x2563eb);

    // Low white perimeter arena wall with dark slate top cap + matching South Entrance Gateway
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const wallTopMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.3 });
    const perimX = ARENA_HALF_W + 2;
    const perimZ = ARENA_HALF_D + 2;
    const addPerimeterWall = (x: number, z: number, w: number, d: number) => {
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, d), wallMat);
      wMesh.position.set(x, 0.675, z);
      const tMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.24, d + 0.14), wallTopMat);
      tMesh.position.set(x, 1.44, z);
      scene.add(wMesh, tMesh);
    };
    addPerimeterWall(0, -perimZ, perimX * 2, 0.72); // North
    addPerimeterWall(-perimX, 0, 0.72, perimZ * 2); // West
    addPerimeterWall(perimX, 0, 0.72, perimZ * 2); // East
    // South wall with matching wide Entrance Gateway opening (gap from X=-8.5 to X=+8.5)
    const southSegW = perimX - 8.5;
    addPerimeterWall(-8.5 - southSegW / 2, perimZ, southSegW, 0.72);
    addPerimeterWall(8.5 + southSegW / 2, perimZ, southSegW, 0.72);

    // Matching South Entrance Gateway: pink & sky-blue bollards with yellow orbs + pink-curbed white walkway
    const southGateGroup = new THREE.Group();
    const walkwayMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.14, 28), walkwayMat);
    walkway.position.set(0, 0.07, perimZ + 14);
    southGateGroup.add(walkway);
    [-7.8, 7.8].forEach((cx) => {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.24, 28),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 })
      );
      curb.position.set(cx, 0.12, perimZ + 14);
      southGateGroup.add(curb);
    });
    [-8.8, 8.8].forEach((px, idx) => {
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.0, 3.4, 16),
        new THREE.MeshPhysicalMaterial({
          color: idx === 0 ? 0xec4899 : 0x38bdf8,
          roughness: 0.2,
          clearcoat: 0.85
        })
      );
      bollard.position.set(px, 1.7, perimZ);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.96, 14, 12),
        new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.18, clearcoat: 0.85 })
      );
      orb.position.set(px, 3.7, perimZ);
      southGateGroup.add(bollard, orb);
    });
    scene.add(southGateGroup);

    // 2. Open-Sky 5-Tier Rainbow Grandstands (West & East — matching exterior view & keeping North skyline open!)
    const crowdRows: THREE.Group[] = [];
    const balloons: Array<{ group: THREE.Group; baseX: number; baseY: number; baseZ: number; phase: number }> = [];
    const skylineTextures: THREE.CanvasTexture[] = [];

    const stadiumBg = new THREE.Group();
    const tierCols = [0xec4899, 0x06b6d4, 0x9333ea, 0x2563eb, 0xfacc15];
    const fanCols = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x4ade80, 0xc084fc, 0xfb923c];
    const fanGeo = new THREE.CapsuleGeometry(0.38, 0.55, 4, 8);

    const buildGrandstand = (x: number, z: number, span: number, rotY: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      for (let t = 0; t < 5; t++) {
        const h = 2.4 + t * 2.35;
        const zOff = -t * 2.5;
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(span, h, 2.4),
          new THREE.MeshPhysicalMaterial({
            color: tierCols[t % tierCols.length],
            roughness: 0.28,
            clearcoat: 0.75
          })
        );
        step.position.set(0, h / 2, zOff);
        g.add(step);

        if (t % 2 === 1) {
          const row = new THREE.Group();
          row.position.set(0, h + 0.48, zOff);
          row.userData.baseY = h + 0.48;
          row.userData.phase = t * 1.3 + x * 0.05;
          for (let fx = -span * 0.44; fx <= span * 0.44; fx += 4.2) {
            const fan = new THREE.Mesh(
              fanGeo,
              new THREE.MeshStandardMaterial({
                color: fanCols[Math.abs(Math.round(fx + t * 7)) % fanCols.length],
                roughness: 0.45
              })
            );
            fan.position.set(fx, 0, 0);
            row.add(fan);
          }
          g.add(row);
          crowdRows.push(row);
        }
      }
      stadiumBg.add(g);
    };

    // Match exterior stadium layout: West & East 5-tier rainbow grandstands (open North & South!)
    buildGrandstand(-(perimX + 2.2), 0, 82, Math.PI / 2);
    buildGrandstand(perimX + 2.2, 0, 82, -Math.PI / 2);

    // Matching EraVerse City Skyline Towers visible over the stadium walls & bleachers (North, East & Northwest)
    const makeSkyscraperTex = (bodyHex: string, frameHex: string, glassHex: string, litHex: string) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = bodyHex;
      ctx.fillRect(0, 0, 256, 512);
      const cols = 6;
      const rows = 16;
      const cellW = 240 / cols;
      const cellH = 496 / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = frameHex;
        ctx.fillRect(0, 8 + r * cellH - 2, 256, 3);
        for (let col = 0; col < cols; col++) {
          const wx = 8 + col * cellW + 3;
          const wy = 8 + r * cellH + 3;
          const ww = cellW - 6;
          const wh = cellH - 6;
          ctx.fillStyle = (r * 7 + col * 11) % 5 === 0 ? litHex : glassHex;
          ctx.fillRect(wx, wy, ww, wh);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(wx, wy, ww * 0.35, wh);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      skylineTextures.push(tex);
      return tex;
    };

    const cityPalettes = [
      { body: '#1e293b', frame: '#0f172a', glass: '#38bdf8', lit: '#fde68a', roof: 0x334155, accent: 0x38bdf8 },
      { body: '#e2e8f0', frame: '#94a3b8', glass: '#0284c7', lit: '#bae6fd', roof: 0xcbd5e1, accent: 0x2563eb },
      { body: '#334155', frame: '#1e293b', glass: '#7dd3fc', lit: '#fef08a', roof: 0x475569, accent: 0xf59e0b },
      { body: '#1e1b4b', frame: '#0f172a', glass: '#60a5fa', lit: '#fcd34d', roof: 0x312e81, accent: 0x818cf8 },
      { body: '#d6d3d1', frame: '#78716c', glass: '#0369a1', lit: '#fef3c7', roof: 0xa8a29e, accent: 0xd97706 }
    ];
    const cityMats = cityPalettes.map((p) => ({
      mat: new THREE.MeshStandardMaterial({
        map: makeSkyscraperTex(p.body, p.frame, p.glass, p.lit),
        roughness: 0.3,
        metalness: 0.3
      }),
      roofMat: new THREE.MeshStandardMaterial({ color: p.roof, roughness: 0.45, metalness: 0.25 }),
      accentMat: new THREE.MeshStandardMaterial({
        color: p.accent,
        emissive: p.accent,
        emissiveIntensity: 0.32,
        roughness: 0.2
      })
    }));

    // North boulevard road behind stadium
    const northRoad = new THREE.Mesh(
      new THREE.BoxGeometry(360, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    northRoad.position.set(0, 0.11, -76);
    stadiumBg.add(northRoad);

    const addSkyscraper = (tx: number, tz: number, bw: number, bh: number, bd: number, styleIdx: number) => {
      const style = cityMats[styleIdx % cityMats.length];
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const main = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), style.mat);
      main.position.y = bh / 2 - 0.5;
      tg.add(main);
      const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.6, 1.1, bd + 0.6), style.accentMat);
      band.position.y = bh - 0.4;
      tg.add(band);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.66, 6.5, bd * 0.66), style.roofMat);
      upper.position.y = bh + 2.8;
      tg.add(upper);
      stadiumBg.add(tg);
    };

    // North skyline row directly behind the open North wall (exact EraVerse backdrop)
    for (let i = 0; i < 12; i++) {
      const tx = -132 + i * 24;
      const tz = -104 - (i % 3) * 12;
      const bw = 16 + (i % 3) * 4;
      const bh = 42 + ((i * 7) % 5) * 11;
      addSkyscraper(tx, tz, bw, bh, 16, i);
    }
    // East & West distant skyline wings peeking gently behind the 5-tier rainbow grandstands
    for (let i = 0; i < 6; i++) {
      const tz = -72 + i * 28;
      addSkyscraper(114 + (i % 2) * 14, tz, 18, 44 + (i % 4) * 10, 18, i + 1);
      addSkyscraper(-114 - (i % 2) * 14, tz, 18, 40 + ((i + 2) % 4) * 9, 18, i + 3);
    }

    // Matching stylized bright green EraVerse campus trees flanking the stadium lawn
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
    const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 });
    const treeLeafLightMat = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.48 });
    [
      [-74, -56], [-48, -64], [-18, -65], [22, -64], [52, -62], [76, -56],
      [-76, 56], [-44, 62], [-20, 62], [20, 62], [44, 62], [76, 56],
      [-92, -24], [-92, 24], [92, -24], [92, 24]
    ].forEach(([tx, tz], idx) => {
      const tr = new THREE.Group();
      tr.position.set(tx, 0, tz);
      const s = 1.15 + (idx % 3) * 0.22;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.8 * s, 4.2 * s, 10), treeTrunkMat);
      trunk.position.y = 2.1 * s;
      const crown1 = new THREE.Mesh(new THREE.SphereGeometry(2.8 * s, 12, 10), treeLeafMat);
      crown1.position.y = 5.4 * s;
      const crown2 = new THREE.Mesh(new THREE.SphereGeometry(2.1 * s, 10, 8), treeLeafLightMat);
      crown2.position.set(1.2 * s, 4.6 * s, 0.8 * s);
      tr.add(trunk, crown1, crown2);
      stadiumBg.add(tr);
    });

    [
      { x: -72, y: 42, z: -56, c1: 0xec4899, c2: 0xfacc15, scale: 1.25 },
      { x: 72, y: 46, z: -52, c1: 0x2563eb, c2: 0x38bdf8, scale: 1.3 },
      { x: -74, y: 40, z: 54, c1: 0xf97316, c2: 0x06b6d4, scale: 1.15 },
      { x: 74, y: 44, z: 56, c1: 0x10b981, c2: 0xfacc15, scale: 1.2 }
    ].forEach((b, idx) => {
      const bg = new THREE.Group();
      bg.position.set(b.x, b.y, b.z);
      const env = new THREE.Mesh(
        new THREE.SphereGeometry(4.2 * b.scale, 16, 14),
        new THREE.MeshStandardMaterial({ color: b.c1, roughness: 0.3 })
      );
      env.scale.set(1, 1.26, 1);
      env.position.y = 4.8 * b.scale;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(4.05 * b.scale, 0.55 * b.scale, 10, 20),
        new THREE.MeshStandardMaterial({ color: b.c2, roughness: 0.25 })
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = 5 * b.scale;
      const basket = new THREE.Mesh(
        new THREE.BoxGeometry(1.6 * b.scale, 1.2 * b.scale, 1.6 * b.scale),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
      );
      basket.position.y = -1.2 * b.scale;
      bg.add(env, band, basket);
      stadiumBg.add(bg);
      balloons.push({ group: bg, baseX: b.x, baseY: b.y, baseZ: b.z, phase: idx * 1.4 });
    });

    const heli = new THREE.Group();
    const heliBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(1.5, 2.8, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28 })
    );
    heliBody.rotation.x = Math.PI / 2;
    const heliRotor = new THREE.Group();
    heliRotor.position.y = 1.85;
    heliRotor.add(
      new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.08, 0.45), new THREE.MeshBasicMaterial({ color: 0xffffff })),
      new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 7.8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }))
    );
    heli.add(heliBody, heliRotor);
    stadiumBg.add(heli);
    scene.add(stadiumBg);

    // 3. Dynamic Arena Preset Container
    let presetContainer = new THREE.Group();
    scene.add(presetContainer);
    let presetData: ArenaBuiltPresetData = buildMegaArenaPresetObjects(
      presetContainer,
      stateRef.current.arenaPreset,
      !isSoftwareGl
    );

    // 4. Health & Shield Powerup Cans
    const buildPowerupCan = (type: 'health' | 'shield') => {
      const g = new THREE.Group();
      const col = type === 'health' ? 0x10b981 : 0x06b6d4;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1.22, 24),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      const floater = new THREE.Group();
      floater.position.y = 1.15;
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 1.12, 18),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.25 })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.05, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      halo.rotation.x = Math.PI / 3;
      floater.add(can, halo);
      g.add(ring, floater);
      g.userData = { floater, halo };
      return g;
    };

    const powerups: ArenaPowerupItem[] = [
      { id: 'p0', type: 'health', x: -11.5, z: 0 },
      { id: 'p1', type: 'shield', x: 11.5, z: 0 },
      { id: 'p2', type: 'health', x: 0, z: -23.5 },
      { id: 'p3', type: 'shield', x: 0, z: 23.5 }
    ].map((p) => {
      const m = buildPowerupCan(p.type as 'health' | 'shield');
      m.position.set(p.x, 0, p.z);
      scene.add(m);
      return {
        id: p.id,
        type: p.type as 'health' | 'shield',
        x: p.x,
        z: p.z,
        active: true,
        respawnAt: 0,
        mesh: m
      };
    });

    // 5. Local Player — Uses the Player's EXACT EraVerse Character (not turned into a hamster!)
    const localPlayer = {
      x: -44,
      y: 0,
      z: 0,
      vx: 0,
      vz: 0,
      jumpVy: 0,
      rotY: Math.PI / 2,
      camYaw: Math.PI / 2, // Facing +X toward center arena
      camPitch: 0.04,
      shoulderSide: 1 as 1 | -1,
      camDistCurrent: CAMERA_PRESETS.standard.dist,
      camHeightCurrent: CAMERA_PRESETS.standard.height,
      camShoulderCurrent: CAMERA_PRESETS.standard.shoulder,
      camKick: 0,
      adsLerp: 0,
      crouchLerp: 0,
      crawlLerp: 0,
      recoilBloom: 0,
      aimWorldX: 0,
      aimWorldY: 1.28,
      aimWorldZ: 0,
      walkPhase: 0,
      lastShotAt: 0,
      speedBoostUntil: 0,
      mesh: buildAvatarPaintballFighter3D(playerProfileRef.current, stateRef.current.playerName, 'red')
    };
    localPlayer.mesh.position.set(localPlayer.x, 0, localPlayer.z);
    localPlayer.mesh.rotation.y = localPlayer.camYaw;
    scene.add(localPlayer.mesh);
    camera.position.set(localPlayer.x - 7.4, 3.2, localPlayer.z + 1.1);
    camera.lookAt(0, 1.5, 0);

    // 6. Computer Opponent AI Bots
    const aiBots: AiBotFighter[] = [];
    const spawnBotsForMode = (mode: 'teams' | 'solo') => {
      aiBots.forEach((b) => scene.remove(b.mesh));
      aiBots.length = 0;

      const configs: Array<{ name: string; team: 'red' | 'blue'; skinIdx: number; x: number; z: number }> =
        mode === 'teams'
          ? [
              { name: AI_RED_ALLY_NAMES[0], team: 'red', skinIdx: 5, x: -44, z: -12 },
              { name: AI_RED_ALLY_NAMES[1], team: 'red', skinIdx: 2, x: -44, z: 12 },
              { name: AI_BLUE_NAMES[0], team: 'blue', skinIdx: 1, x: 44, z: -12 },
              { name: AI_BLUE_NAMES[1], team: 'blue', skinIdx: 3, x: 44, z: 0 },
              { name: AI_BLUE_NAMES[2], team: 'blue', skinIdx: 4, x: 44, z: 12 }
            ]
          : [
              { name: AI_BLUE_NAMES[0], team: 'blue', skinIdx: 1, x: 44, z: -14 },
              { name: AI_BLUE_NAMES[1], team: 'blue', skinIdx: 3, x: 44, z: 14 },
              { name: AI_BLUE_NAMES[2], team: 'blue', skinIdx: 4, x: 0, z: -34 },
              { name: AI_BLUE_NAMES[3], team: 'blue', skinIdx: 2, x: 0, z: 34 }
            ];

      configs.forEach((cfg, idx) => {
        const mesh = buildHamsterFighter3D(HAMSTER_SKINS[cfg.skinIdx % HAMSTER_SKINS.length], cfg.name, cfg.team);
        mesh.position.set(cfg.x, 0, cfg.z);
        mesh.scale.setScalar(1.15);
        scene.add(mesh);
        aiBots.push({
          id: `bot-${idx}`,
          name: cfg.name,
          team: cfg.team,
          skinIdx: cfg.skinIdx,
          mesh,
          x: cfg.x,
          y: 0,
          z: cfg.z,
          vx: 0,
          vz: 0,
          jumpVy: 0,
          rotY: cfg.team === 'blue' ? -Math.PI / 2 : Math.PI / 2,
          hp: 100,
          shield: 100,
          walkPhase: Math.random() * 6,
          fireCooldown: 0.9 + Math.random() * 1.2,
          strafeDir: Math.random() > 0.5 ? 1 : -1,
          strafeTimer: 1.5 + Math.random() * 2,
          targetX: (Math.random() - 0.5) * 40,
          targetZ: (Math.random() - 0.5) * 32,
          speedBoostUntil: 0,
          respawnAt: 0,
          alive: true
        });
      });
    };
    spawnBotsForMode(stateRef.current.matchMode);

    // 7. Projectiles, Paint Splats & Splash Particles
    const projectiles: PaintballProjectile[] = [];
    const particles: SplashParticle[] = [];
    const splats: THREE.Mesh[] = [];

    const ballGeo = new THREE.SphereGeometry(0.25, 10, 8);
    const particleGeo = new THREE.SphereGeometry(0.13, 6, 6);
    const splatGeo = new THREE.CircleGeometry(0.85, 14);
    const ballMats = new Map<number, THREE.MeshBasicMaterial>();
    const getBallMat = (color: number) => {
      let m = ballMats.get(color);
      if (!m) {
        m = new THREE.MeshBasicMaterial({ color });
        ballMats.set(color, m);
      }
      return m;
    };

    const spawnSplash = (x: number, y: number, z: number, color: number, addGroundSplat = false) => {
      const mat = getBallMat(color);
      const count = isSoftwareGl ? 5 : 9;
      for (let i = 0; i < count && particles.length < 110; i++) {
        const pm = new THREE.Mesh(particleGeo, mat);
        pm.position.set(x, y, z);
        scene.add(pm);
        particles.push({
          mesh: pm,
          vx: (Math.random() - 0.5) * 14,
          vy: 3 + Math.random() * 8,
          vz: (Math.random() - 0.5) * 14,
          life: 0,
          maxLife: 0.32 + Math.random() * 0.2
        });
      }
      if (addGroundSplat) {
        const s = new THREE.Mesh(
          splatGeo,
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1
          })
        );
        s.rotation.x = -Math.PI / 2;
        s.position.set(x, Math.max(0.06, y + 0.04), z);
        s.scale.setScalar(0.75 + Math.random() * 0.65);
        scene.add(s);
        splats.push(s);
        if (splats.length > 52) {
          const old = splats.shift();
          if (old) {
            scene.remove(old);
            (old.material as THREE.Material).dispose();
          }
        }
      }
    };

    // Exact hamsterenglish.online Input State (virtualMouseLock, mouseDown, isCameraDragging, lookTouchId, shootButtonHeld)
    const keys: Record<string, boolean> = {};
    const input = {
      joyX: 0,
      joyZ: 0,
      mouseDown: false,
      shootButtonHeld: false,
      isCameraDragging: false,
      virtualMouseLock: false,
      mouseInitialized: false,
      lastMouseX: 0,
      lastMouseY: 0,
      dragMovedPx: 0,
      lastTouchTs: 0,
      lookTouchId: null as number | null,
      lookTouchLastX: 0,
      lookTouchLastY: 0,
      lastReticleUiSync: 0,
      lastReticleX: 50,
      lastReticleY: 46
    };

    const releaseInputLocks = () => {
      joyTouchIdRef.current = null;
      setJoyKnob({ x: 0, y: 0 });
      Object.keys(keys).forEach((k) => {
        keys[k] = false;
      });
      input.joyX = 0;
      input.joyZ = 0;
      input.mouseDown = false;
      input.shootButtonHeld = false;
      input.isCameraDragging = false;
      input.virtualMouseLock = false;
      input.dragMovedPx = 0;
      input.lookTouchId = null;
      input.mouseInitialized = false;
      setVirtualMouseLocked(false);
    };

    const toggleStance = (target: 'crouch' | 'crawl') => {
      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      const next: PlayerStance = stateRef.current.playerStance === target ? 'stand' : target;
      stateRef.current.playerStance = next;
      setPlayerStance(next);
    };

    const toggleScope = () => {
      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      const next = !stateRef.current.isAdsScoped;
      stateRef.current.isAdsScoped = next;
      setIsAdsScoped(next);
      sfxRef.current.playCameraSwitch();
    };

    const switchShoulder = () => {
      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      localPlayer.shoulderSide = localPlayer.shoulderSide === 1 ? -1 : 1;
      sfxRef.current.playCameraSwitch();
    };

    const useCan = (type: 'health' | 'shield') => {
      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      if (type === 'health') {
        if (stateRef.current.healthCans <= 0) {
          sfxRef.current.playWrong();
          showBanner('🧪 No Health Cans! Grab a glowing green can in the arena!');
          return;
        }
        if (stateRef.current.hp >= 100) {
          showBanner('💚 HP is already full (100/100)!');
          return;
        }
        stateRef.current.healthCans -= 1;
        stateRef.current.hp = Math.min(100, stateRef.current.hp + 45);
        setHealthCans(stateRef.current.healthCans);
        setHp(stateRef.current.hp);
        sfxRef.current.playCorrect();
        showBanner('💚 Used Health Can (+45 HP)!');
      } else {
        if (stateRef.current.shieldCans <= 0) {
          sfxRef.current.playWrong();
          showBanner('🛡️ No Shield Cans! Grab a glowing cyan can in the arena!');
          return;
        }
        if (stateRef.current.shield >= 100) {
          showBanner('🛡️ Shield is already full (100/100)!');
          return;
        }
        stateRef.current.shieldCans -= 1;
        stateRef.current.shield = Math.min(100, stateRef.current.shield + 50);
        setShieldCans(stateRef.current.shieldCans);
        setShield(stateRef.current.shield);
        sfxRef.current.playCorrect();
        showBanner('🛡️ Used Defence Can (+50 Shield)!');
      }
    };

    const _muzzleVec = new THREE.Vector3();
    const _aimRaycaster = new THREE.Raycaster();
    const _aimNdc = new THREE.Vector2();

    // Exact hamsterenglish.online ab() Shooting Function with 3D Raycast Crosshair Convergence
    const triggerPlayerFire = () => {
      const now = performance.now();
      if (stateRef.current.matchPhase !== 'playing' || stateRef.current.quizOpen) return;
      if (now - localPlayer.lastShotAt < 185) return;

      if (stateRef.current.ammo <= 0) {
        input.shootButtonHeld = false;
        input.mouseDown = false;
        input.virtualMouseLock = false;
        setVirtualMouseLocked(false);
        localPlayer.lastShotAt = now;
        sfxRef.current.playWrong();
        showBanner(`🎯 NO AMMO — OPEN QUESTION BOX FOR +${BALLS_PER_QUESTION} PAINTBALLS!`, 2400);
        openQuestionBox();
        return;
      }

      localPlayer.lastShotAt = now;
      stateRef.current.ammo = Math.max(0, stateRef.current.ammo - 1);
      setAmmo(stateRef.current.ammo);

      const scoped = stateRef.current.isAdsScoped;
      const stance = stateRef.current.playerStance;
      localPlayer.camKick = scoped ? 0.24 : 0.42;
      localPlayer.recoilBloom = Math.min(14, localPlayer.recoilBloom + (scoped ? 1.8 : 3.6));
      sfxRef.current.playShot();

      const dxAim = localPlayer.aimWorldX - localPlayer.x;
      const dzAim = localPlayer.aimWorldZ - localPlayer.z;
      const distAim = Math.hypot(dxAim, dzAim);
      const faceYaw = distAim > 0.4 ? Math.atan2(dxAim, dzAim) : localPlayer.camYaw;
      localPlayer.rotY = faceYaw;
      localPlayer.mesh.position.set(localPlayer.x, localPlayer.y, localPlayer.z);
      localPlayer.mesh.rotation.y = faceYaw;

      const eyeH = stance === 'crawl' ? 0.58 : stance === 'crouch' ? 0.92 : 1.28;
      const aimY = localPlayer.aimWorldY;
      const pitchToTarget = -Math.atan2(aimY - (localPlayer.y + eyeH), Math.max(4, distAim));

      _muzzleVec.set(
        localPlayer.x + Math.sin(faceYaw) * 1.65,
        localPlayer.y + eyeH,
        localPlayer.z + Math.cos(faceYaw) * 1.65
      );
      const ud = localPlayer.mesh.userData;
      if (ud) {
        if (ud.markerGroup) {
          ud.markerGroup.rotation.x = THREE.MathUtils.clamp(pitchToTarget, -0.45, 0.45);
          ud.markerGroup.rotation.y = -Math.atan2(0.46 * 1.15, Math.max(4.5, distAim));
        }
        localPlayer.mesh.updateMatrixWorld(true);
        if (ud.muzzleTip) {
          ud.muzzleTip.getWorldPosition(_muzzleVec);
        }
        ud.recoil = 1.0;
      }

      const toTargetX = localPlayer.aimWorldX - _muzzleVec.x;
      const toTargetZ = localPlayer.aimWorldZ - _muzzleVec.z;
      const horizDist = Math.max(1, Math.hypot(toTargetX, toTargetZ));
      const baseYaw = Math.atan2(toTargetX, toTargetZ);
      const spread = scoped
        ? 0.001
        : stance === 'crawl'
        ? 0.0025
        : stance === 'crouch'
        ? 0.0045
        : localPlayer.y > 0.1
        ? 0.014
        : 0.007;
      const shotYaw = baseYaw + (Math.random() - 0.5) * spread;
      const speed = scoped ? 82 : 76;
      const gravity = 0.08;
      const flightT = Math.max(0.025, horizDist / speed);
      const shotVy = THREE.MathUtils.clamp((aimY - _muzzleVec.y) / flightT + 0.5 * gravity * flightT, -14, 8.5);

      const ball = new THREE.Mesh(ballGeo, getBallMat(0xf43f5e));
      ball.position.copy(_muzzleVec);
      scene.add(ball);
      projectiles.push({
        ownerId: 'player',
        ownerName: stateRef.current.playerName,
        ownerTeam: 'red',
        mesh: ball,
        vx: Math.sin(shotYaw) * speed,
        vy: shotVy,
        vz: Math.cos(shotYaw) * speed,
        gravity,
        damage: 32,
        color: 0xf43f5e,
        life: 0
      });
    };

    const fireBotPaintball = (bot: AiBotFighter, yaw: number, pitch: number, color: number, speed = 64) => {
      bot.mesh.updateMatrixWorld(true);
      const ud = bot.mesh.userData;
      if (ud?.muzzleTip) {
        ud.muzzleTip.getWorldPosition(_muzzleVec);
      } else {
        _muzzleVec.set(bot.x + Math.sin(yaw) * 1.6, bot.y + 1.4, bot.z + Math.cos(yaw) * 1.6);
      }
      if (ud) ud.recoil = 1.0;
      const ball = new THREE.Mesh(ballGeo, getBallMat(color));
      ball.position.copy(_muzzleVec);
      scene.add(ball);
      const cosP = Math.cos(pitch);
      projectiles.push({
        ownerId: bot.id,
        ownerName: bot.name,
        ownerTeam: bot.team,
        mesh: ball,
        vx: Math.sin(yaw) * cosP * speed,
        vy: -Math.sin(pitch) * speed + 1.1,
        vz: Math.cos(yaw) * cosP * speed,
        gravity: 0.08,
        damage: 13,
        color,
        life: 0
      });
    };

    const triggerPlayerJump = () => {
      if (stateRef.current.matchPhase !== 'playing' || stateRef.current.quizOpen) return;
      // Matching hamsterenglish.online: pressing Space while crouched/crawling stands up first!
      if (stateRef.current.playerStance !== 'stand') {
        stateRef.current.playerStance = 'stand';
        setPlayerStance('stand');
        return;
      }
      const gH = getMegaArenaGroundHeight(localPlayer.x, localPlayer.z, localPlayer.y, stateRef.current.arenaPreset);
      if (localPlayer.y <= gH + 0.16) {
        localPlayer.jumpVy = 10.6;
        localPlayer.y = Math.max(gH + 0.04, localPlayer.y);
        sfxRef.current.playBounce();
      }
    };

    // Exact hamsterenglish.online Keyboard Events (cf, pp)
    const normalizeKey = (code: string, key: string) => {
      if (code === 'Space') return ' ';
      if (code === 'ControlLeft' || code === 'ControlRight') return 'ctrl';
      if (code === 'ShiftLeft' || code === 'ShiftRight') return 'shift';
      return key.toLowerCase();
    };

    const isEditableTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return !!(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT'));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      const k = normalizeKey(e.code, e.key);

      if (k === 'escape') {
        if (stateRef.current.quizOpen) {
          closeQuestionBox();
          return;
        }
        input.virtualMouseLock = false;
        setVirtualMouseLocked(false);
        return;
      }

      if (k === 'q' && !e.repeat && stateRef.current.matchPhase !== 'results') {
        e.preventDefault();
        if (stateRef.current.quizOpen) {
          closeQuestionBox();
        } else {
          openQuestionBox();
        }
        return;
      }

      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;

      if (k === ' ') {
        e.preventDefault();
        if (!e.repeat) triggerPlayerJump();
        return;
      }
      if ((k === 'c' || k === 'ctrl') && !e.repeat) {
        e.preventDefault();
        toggleStance('crouch');
        return;
      }
      if ((k === 'z' || k === 'x') && !e.repeat) {
        e.preventDefault();
        toggleStance('crawl');
        return;
      }
      if (k === 'shift' && !e.repeat) {
        toggleScope();
        return;
      }
      if (k === 'e' && !e.repeat) {
        switchShoulder();
        return;
      }
      if ((k === '1' || k === 'h') && !e.repeat) {
        useCan('health');
        return;
      }
      if ((k === '2' || k === 'f') && !e.repeat) {
        useCan('shield');
        return;
      }
      keys[k] = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = normalizeKey(e.code, e.key);
      keys[k] = false;
      keys[e.key.toLowerCase()] = false;
    };

    // Exact hamsterenglish.online Mouse Events (cl, l0, xp, Qv)
    const onMouseMove = (e: MouseEvent) => {
      if (performance.now() - input.lastTouchTs < 1000) {
        input.lastMouseX = e.clientX;
        input.lastMouseY = e.clientY;
        return;
      }
      const dx = input.mouseInitialized ? e.clientX - input.lastMouseX : 0;
      const dy = input.mouseInitialized ? e.clientY - input.lastMouseY : 0;
      input.lastMouseX = e.clientX;
      input.lastMouseY = e.clientY;
      input.mouseInitialized = true;

      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;

      const target = e.target as HTMLElement | null;
      const overControl = !!(
        target &&
        target.tagName !== 'CANVAS' &&
        target.closest('button, input, select, textarea, a')
      );

      // Separate Reticle Aim Mode
      if (stateRef.current.aimControlMode === 'separate' && !input.isCameraDragging) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const aimSens = stateRef.current.aimSensitivity || 1;
          const nx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 100, 8, 92);
          const ny = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 100, 12, 86);
          const smooth = Math.min(1, 0.48 * aimSens + 0.35);
          const rx = separateReticleRef.current.x + (nx - separateReticleRef.current.x) * smooth;
          const ry = separateReticleRef.current.y + (ny - separateReticleRef.current.y) * smooth;
          separateReticleRef.current = { x: rx, y: ry };
          const now = performance.now();
          if (now - input.lastReticleUiSync >= 32 && Math.hypot(rx - input.lastReticleX, ry - input.lastReticleY) >= 0.5) {
            input.lastReticleUiSync = now;
            input.lastReticleX = rx;
            input.lastReticleY = ry;
            setSeparateReticle({ x: rx, y: ry });
          }
        }
      }

      if ((overControl && !input.isCameraDragging && !input.mouseDown) || Math.abs(dx) > 55 || Math.abs(dy) > 55) {
        return;
      }

      const cdx = THREE.MathUtils.clamp(dx, -65, 65);
      const cdy = THREE.MathUtils.clamp(dy, -65, 65);
      const shouldRotate =
        (stateRef.current.aimControlMode === 'shoulder' &&
          !stateRef.current.isTouchHudVisible &&
          input.virtualMouseLock) ||
        input.isCameraDragging ||
        (stateRef.current.aimControlMode === 'shoulder' && (e.buttons & 1) === 1 && input.dragMovedPx > 2);

      if (input.mouseDown || input.isCameraDragging) {
        input.dragMovedPx += Math.hypot(cdx, cdy);
      }

      if (shouldRotate) {
        const camSens = stateRef.current.cameraSensitivity || 1;
        const aimSens = stateRef.current.aimSensitivity || 1;
        const scopeMult = stateRef.current.isAdsScoped ? 0.62 : 1;
        const mult = camSens * (0.65 + aimSens * 0.35) * scopeMult;
        localPlayer.camYaw -= cdx * 0.0042 * mult;
        localPlayer.camPitch = THREE.MathUtils.clamp(localPlayer.camPitch + cdy * 0.0032 * mult, -0.44, 0.52);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (performance.now() - input.lastTouchTs < 1000) return;
      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== 'CANVAS') return;

      input.lastMouseX = e.clientX;
      input.lastMouseY = e.clientY;
      input.mouseInitialized = true;
      input.dragMovedPx = 0;

      if (e.button === 2) {
        if (stateRef.current.aimControlMode === 'shoulder') {
          toggleScope();
          if (!stateRef.current.isTouchHudVisible) {
            input.virtualMouseLock = true;
            setVirtualMouseLocked(true);
          }
          return;
        }
        input.isCameraDragging = true;
        return;
      }

      if (e.button === 1) {
        input.isCameraDragging = true;
        return;
      }

      if (e.button === 0) {
        input.mouseDown = true;
        if (
          stateRef.current.aimControlMode === 'shoulder' &&
          !stateRef.current.isTouchHudVisible &&
          stateRef.current.ammo > 0
        ) {
          input.virtualMouseLock = true;
          setVirtualMouseLocked(true);
        }
        if (stateRef.current.aimControlMode === 'separate') {
          const rect = renderer.domElement.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const nx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 100, 8, 92);
            const ny = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 100, 12, 86);
            separateReticleRef.current = { x: nx, y: ny };
            setSeparateReticle({ x: nx, y: ny });
          }
        }
        triggerPlayerFire();
      }
    };

    const onMouseUp = () => {
      input.mouseDown = false;
      input.isCameraDragging = false;
      input.dragMovedPx = 0;
    };

    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === 'CANVAS') e.preventDefault();
    };

    // Exact hamsterenglish.online Multi-Touch Look Drag Events (Gk, yy, Kl)
    const onTouchStart = (e: TouchEvent) => {
      input.lastTouchTs = performance.now();
      if (!stateRef.current.isTouchHudVisible) {
        stateRef.current.isTouchHudVisible = true;
        setIsTouchHudVisible(true);
      }
      input.virtualMouseLock = false;
      setVirtualMouseLocked(false);

      if (stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, input, select, textarea, a, .pb-touch-joystick')) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joyTouchIdRef.current) continue;
        // Ignore bottom-left joystick safe area
        if (t.clientX < window.innerWidth * 0.34 && t.clientY > window.innerHeight * 0.52) continue;
        if (input.lookTouchId === null) {
          input.lookTouchId = t.identifier;
          input.lookTouchLastX = t.clientX;
          input.lookTouchLastY = t.clientY;
          if (
            stateRef.current.aimControlMode === 'separate' &&
            t.clientX < window.innerWidth * 0.76 &&
            t.clientY < window.innerHeight * 0.74
          ) {
            const rect = renderer.domElement.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              const nx = THREE.MathUtils.clamp(((t.clientX - rect.left) / rect.width) * 100, 10, 90);
              const ny = THREE.MathUtils.clamp(((t.clientY - rect.top) / rect.height) * 100, 14, 78);
              separateReticleRef.current = { x: nx, y: ny };
              setSeparateReticle({ x: nx, y: ny });
            }
          }
          break;
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      input.lastTouchTs = performance.now();
      if (input.lookTouchId === null || stateRef.current.quizOpen || stateRef.current.matchPhase !== 'playing') {
        return;
      }
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === input.lookTouchId) {
          const dx = t.clientX - input.lookTouchLastX;
          const dy = t.clientY - input.lookTouchLastY;
          input.lookTouchLastX = t.clientX;
          input.lookTouchLastY = t.clientY;
          if (Math.abs(dx) > 55 || Math.abs(dy) > 55) break;
          const camSens = stateRef.current.cameraSensitivity || 1;
          const aimSens = stateRef.current.aimSensitivity || 1;
          const scopeMult = stateRef.current.isAdsScoped ? 0.62 : 1;
          const mult = camSens * (0.65 + aimSens * 0.35) * scopeMult;
          localPlayer.camYaw -= dx * 0.0058 * mult;
          localPlayer.camPitch = THREE.MathUtils.clamp(localPlayer.camPitch + dy * 0.0042 * mult, -0.44, 0.52);
          break;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      let hasJoy = false;
      let hasLook = false;
      for (let i = 0; i < e.touches.length; i++) {
        const id = e.touches[i].identifier;
        if (id === joyTouchIdRef.current) hasJoy = true;
        if (id === input.lookTouchId) hasLook = true;
      }
      if (!hasJoy && joyTouchIdRef.current !== null) {
        joyTouchIdRef.current = null;
        setJoyKnob({ x: 0, y: 0 });
        input.joyX = 0;
        input.joyZ = 0;
      }
      if (!hasLook) input.lookTouchId = null;
      if (e.touches.length === 0) input.shootButtonHeld = false;
    };

    const onWindowBlur = () => {
      releaseInputLocks();
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.fov = THREE.MathUtils.lerp(getBaseFov(), 32, localPlayer.adsLerp);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);

    const rebuildPreset = (preset: MegaArenaPresetId) => {
      stateRef.current.arenaPreset = preset;
      scene.remove(presetContainer);
      presetContainer = new THREE.Group();
      scene.add(presetContainer);
      presetData = buildMegaArenaPresetObjects(presetContainer, preset, !isSoftwareGl);
      localPlayer.x = -44;
      localPlayer.y = 0;
      localPlayer.z = 0;
      localPlayer.jumpVy = 0;
      showBanner(`🏟️ Switched Arena: ${MEGA_ARENA_PRESETS.find((p) => p.id === preset)?.label}`);
    };

    const restartMatch = (mode: 'teams' | 'solo', preset: MegaArenaPresetId) => {
      rewardGrantedRef.current = false;
      stateRef.current.matchMode = mode;
      stateRef.current.hp = 100;
      stateRef.current.shield = 100;
      stateRef.current.ammo = 24;
      stateRef.current.healthCans = 1;
      stateRef.current.shieldCans = 1;
      stateRef.current.playerScore = 0;
      stateRef.current.redScore = 0;
      stateRef.current.blueScore = 0;
      stateRef.current.playerKos = 0;
      stateRef.current.timeLeft = 120;
      stateRef.current.matchPhase = 'playing';
      stateRef.current.quizOpen = false;
      stateRef.current.immuneUntil = performance.now() + 2600;
      stateRef.current.playerStance = 'stand';
      stateRef.current.isAdsScoped = false;
      setHp(100);
      setShield(100);
      setAmmo(24);
      setHealthCans(1);
      setShieldCans(1);
      setPlayerScore(0);
      setRedScore(0);
      setBlueScore(0);
      setPlayerKos(0);
      setTimeLeft(120);
      setMatchPhase('playing');
      setQuizOpen(false);
      setPlayerStance('stand');
      setIsAdsScoped(false);
      setKillFeed([]);
      rebuildPreset(preset);
      spawnBotsForMode(mode);
    };

    engineActionsRef.current = {
      rebuildPreset,
      restartMatch,
      triggerFire: triggerPlayerFire,
      setShootHeld: (held: boolean) => {
        input.shootButtonHeld = held;
      },
      triggerJump: triggerPlayerJump,
      toggleStance,
      toggleScope,
      switchShoulder,
      useCan,
      setJoy: (x: number, z: number) => {
        input.joyX = x;
        input.joyZ = z;
      },
      releaseInputLocks
    };

    // Animate fighter legs, arms, stance height (stand/crouch/crawl), and marker recoil (supports both EraVerse Avatar & Hamster AI)
    const animateHamsterRig = (
      mesh: THREE.Group,
      moving: boolean,
      walkPhase: number,
      dt: number,
      crouchAmt: number,
      crawlAmt: number
    ) => {
      const ud = mesh.userData;
      const swing = moving ? Math.sin(walkPhase) * (0.65 - crawlAmt * 0.35) : 0;
      if (ud.leftLeg) ud.leftLeg.rotation.x = swing;
      if (ud.rightLeg) ud.rightLeg.rotation.x = -swing;

      if (ud.isEraAvatar) {
        const bounce = moving ? Math.abs(Math.sin(walkPhase * 2)) * (0.06 - crawlAmt * 0.04) : 0;
        if (ud.hipsGroup) {
          const baseHipsY = typeof ud.defaultHipsY === 'number' ? ud.defaultHipsY : 0.98;
          ud.hipsGroup.position.y = baseHipsY + bounce - crouchAmt * 0.28 - crawlAmt * 0.52;
        }
        if (ud.bodyGroup) {
          ud.bodyGroup.rotation.x = crawlAmt * 0.62 + crouchAmt * 0.16;
        }
        if (ud.leftArm) {
          ud.leftArm.rotation.x = -swing * 0.7;
        }
        if (ud.rightArm) {
          const rec = typeof ud.recoil === 'number' ? ud.recoil : 0;
          ud.rightArm.rotation.x = -1.12 - rec * 0.16;
        }
      } else if (ud.bodyGroup) {
        const bounce = moving ? Math.abs(Math.sin(walkPhase * 2)) * (0.1 - crawlAmt * 0.06) : 0;
        ud.bodyGroup.position.y = bounce - crouchAmt * 0.34 - crawlAmt * 0.62;
        ud.bodyGroup.rotation.x = crawlAmt * 0.68 + crouchAmt * 0.14;
      }

      const baseZ = typeof ud.markerBaseZ === 'number' ? ud.markerBaseZ : 0.68;
      const rec = typeof ud.recoil === 'number' ? ud.recoil : 0;
      if (rec > 0) {
        ud.recoil = Math.max(0, rec - dt * 7);
        if (ud.markerGroup) ud.markerGroup.position.z = baseZ - ud.recoil * 0.22;
        if (ud.muzzleFlash) ud.muzzleFlash.visible = ud.recoil > 0.55;
      } else {
        if (ud.markerGroup) ud.markerGroup.position.z = baseZ;
        if (ud.muzzleFlash) ud.muzzleFlash.visible = false;
      }
    };

    let disposed = false;
    let frameId = 0;
    let prevTime = performance.now();
    let lastTargetLockedState = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 55);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const preset = stateRef.current.arenaPreset;

      // Animate stadium crowd, flags, balloons, helicopter, trampolines, sweepers, powerups
      for (let i = 0; i < crowdRows.length; i++) {
        const r = crowdRows[i];
        r.position.y = (r.userData.baseY || 2.5) + Math.abs(Math.sin(now * 0.0042 + (r.userData.phase || 0))) * 0.34;
      }
      for (let i = 0; i < presetData.animatedFlags.length; i++) {
        const f = presetData.animatedFlags[i];
        f.mesh.rotation.y = Math.sin(now * 0.0048 + f.phase) * 0.3;
      }
      for (let i = 0; i < balloons.length; i++) {
        const b = balloons[i];
        b.group.position.y = b.baseY + Math.sin(now * 0.0012 + b.phase) * 2.2;
      }
      const heliAng = now * 0.00028;
      heli.position.set(Math.cos(heliAng) * 76, 44 + Math.sin(now * 0.0018) * 1.4, Math.sin(heliAng) * 62);
      heli.rotation.y = -heliAng + Math.PI;
      heliRotor.rotation.y += dt * 18;

      for (let i = 0; i < presetData.trampolines.length; i++) {
        const tr = presetData.trampolines[i];
        tr.pulseRing.position.y = 1.05 + Math.sin(now * 0.0055 + i) * 0.22;
        tr.matMesh.position.y = THREE.MathUtils.damp(tr.matMesh.position.y, 0.54, 14, dt);
      }
      for (let i = 0; i < presetData.spinningHazards.length; i++) {
        const sh = presetData.spinningHazards[i];
        sh.angle += sh.speed * dt;
        sh.pivot.rotation.y = sh.angle;
      }
      powerups.forEach((pu) => {
        if (!pu.active && now >= pu.respawnAt) {
          pu.active = true;
          pu.mesh.visible = true;
        }
        if (pu.active && pu.mesh.userData.floater) {
          pu.mesh.userData.floater.rotation.y += dt * 2.4;
          pu.mesh.userData.floater.position.y = 1.12 + Math.sin(now * 0.0045 + pu.x) * 0.16;
        }
      });

      // Local Player Physics & Controls
      const canAct = stateRef.current.matchPhase === 'playing' && !stateRef.current.quizOpen;
      const stance = stateRef.current.playerStance;

      if (canAct) {
        if (keys['arrowleft']) localPlayer.camYaw += 2.2 * dt;
        if (keys['arrowright']) localPlayer.camYaw -= 2.2 * dt;

        let moveFwd = 0;
        let moveRight = 0;
        if (keys['w'] || keys['arrowup']) moveFwd += 1;
        if (keys['s'] || keys['arrowdown']) moveFwd -= 1;
        if (keys['d']) moveRight += 1;
        if (keys['a']) moveRight -= 1;
        if (Math.abs(input.joyZ) > 0.05) moveFwd -= input.joyZ;
        if (Math.abs(input.joyX) > 0.05) moveRight += input.joyX;

        const len = Math.hypot(moveFwd, moveRight);
        if (len > 1) {
          moveFwd /= len;
          moveRight /= len;
        }

        const boostMult = now < localPlayer.speedBoostUntil ? 1.45 : 1.0;
        const baseSpeed = stance === 'crawl' ? 6.5 : stance === 'crouch' ? 11.2 : 17.0;
        const speed = baseSpeed * boostMult;
        const fwdX = Math.sin(localPlayer.camYaw);
        const fwdZ = Math.cos(localPlayer.camYaw);
        const rightX = -Math.cos(localPlayer.camYaw);
        const rightZ = Math.sin(localPlayer.camYaw);

        const targetVx = (fwdX * moveFwd + rightX * moveRight) * speed;
        const targetVz = (fwdZ * moveFwd + rightZ * moveRight) * speed;
        localPlayer.vx = THREE.MathUtils.damp(localPlayer.vx, targetVx, 12, dt);
        localPlayer.vz = THREE.MathUtils.damp(localPlayer.vz, targetVz, 12, dt);

        if (input.mouseDown || input.shootButtonHeld) {
          triggerPlayerFire();
        }
      } else {
        localPlayer.vx = THREE.MathUtils.damp(localPlayer.vx, 0, 14, dt);
        localPlayer.vz = THREE.MathUtils.damp(localPlayer.vz, 0, 14, dt);
      }

      localPlayer.x = THREE.MathUtils.clamp(localPlayer.x + localPlayer.vx * dt, -ARENA_HALF_W, ARENA_HALF_W);
      localPlayer.z = THREE.MathUtils.clamp(localPlayer.z + localPlayer.vz * dt, -ARENA_HALF_D, ARENA_HALF_D);

      // Obstacle circle pushout
      for (let i = 0; i < presetData.obstacles.length; i++) {
        const ob = presetData.obstacles[i];
        if (localPlayer.y > ob.h - 0.3 || localPlayer.y + 1.8 < ob.baseY) continue;
        const dx = localPlayer.x - ob.x;
        const dz = localPlayer.z - ob.z;
        const d = Math.hypot(dx, dz);
        const minD = ob.r + 0.95;
        if (d < minD && d > 0.001) {
          const push = minD - d;
          localPlayer.x += (dx / d) * push;
          localPlayer.z += (dz / d) * push;
        }
      }

      // Ground height, gravity, trampolines, boost pads, spinning hazards
      const gH = getMegaArenaGroundHeight(localPlayer.x, localPlayer.z, localPlayer.y, preset);
      localPlayer.jumpVy -= 24.5 * dt;
      localPlayer.y += localPlayer.jumpVy * dt;
      if (localPlayer.y <= gH) {
        localPlayer.y = gH;
        localPlayer.jumpVy = 0;
      }

      for (let i = 0; i < presetData.trampolines.length; i++) {
        const tr = presetData.trampolines[i];
        if (
          Math.hypot(localPlayer.x - tr.x, localPlayer.z - tr.z) < tr.r + 0.55 &&
          Math.abs(localPlayer.y - tr.baseY) < 1.35 &&
          now - tr.lastTriggeredAt > 360
        ) {
          tr.lastTriggeredAt = now;
          tr.matMesh.position.y = 0.26;
          localPlayer.jumpVy = tr.bounceVy;
          localPlayer.y = Math.max(localPlayer.y, tr.baseY + 0.3);
          sfxRef.current.playBounce();
        }
      }

      for (let i = 0; i < presetData.boostPads.length; i++) {
        const bp = presetData.boostPads[i];
        if (
          Math.hypot(localPlayer.x - bp.x, localPlayer.z - bp.z) < bp.r + 0.6 &&
          Math.abs(localPlayer.y - bp.baseY) < 1.2 &&
          now - bp.lastTriggeredAt > 900
        ) {
          bp.lastTriggeredAt = now;
          localPlayer.speedBoostUntil = now + 2600;
          sfxRef.current.playBounce();
          showBanner('⚡ TURBO SPEED BOOST!');
        }
      }

      for (let i = 0; i < presetData.spinningHazards.length; i++) {
        const sh = presetData.spinningHazards[i];
        if (Math.abs(localPlayer.y - sh.baseY) > 1.8) continue;
        const dx = localPlayer.x - sh.x;
        const dz = localPlayer.z - sh.z;
        const dist = Math.hypot(dx, dz);
        if (dist < sh.armLen && dist > 1.1) {
          const armX = Math.cos(-sh.angle);
          const armZ = Math.sin(-sh.angle);
          const perp = Math.abs(dx * -armZ + dz * armX);
          if (perp < 1.15) {
            localPlayer.vx += (dx / dist) * 18;
            localPlayer.vz += (dz / dist) * 18;
            localPlayer.jumpVy = Math.max(localPlayer.jumpVy, 7.5);
            sfxRef.current.playBounce();
          }
        }
      }

      // Powerup pickup (adds to carryable Health/Shield Can inventory OR tops up immediately if low)
      powerups.forEach((pu) => {
        if (!pu.active) return;
        if (Math.hypot(localPlayer.x - pu.x, localPlayer.z - pu.z) < 2.0 && localPlayer.y < 2.2) {
          pu.active = false;
          pu.mesh.visible = false;
          pu.respawnAt = now + 13500;
          sfxRef.current.playCorrect();
          if (pu.type === 'health') {
            if (stateRef.current.hp < 85) {
              stateRef.current.hp = Math.min(100, stateRef.current.hp + 45);
              setHp(stateRef.current.hp);
              showBanner('💚 +45 HP Health Can Collected!');
            } else {
              stateRef.current.healthCans = Math.min(5, stateRef.current.healthCans + 1);
              setHealthCans(stateRef.current.healthCans);
              showBanner('🧪 +1 Health Can stored (Press 1 or H to heal)!');
            }
          } else {
            if (stateRef.current.shield < 85) {
              stateRef.current.shield = Math.min(100, stateRef.current.shield + 50);
              setShield(stateRef.current.shield);
              showBanner('🛡️ +50 Shield Can Collected!');
            } else {
              stateRef.current.shieldCans = Math.min(5, stateRef.current.shieldCans + 1);
              setShieldCans(stateRef.current.shieldCans);
              showBanner('🛡️ +1 Defence Can stored (Press 2 or F to shield)!');
            }
          }
        }
      });

      const playerSpeed = Math.hypot(localPlayer.vx, localPlayer.vz);
      const isMoving = playerSpeed > 0.6;
      if (isMoving) localPlayer.walkPhase += dt * (8.5 + playerSpeed * 0.25);

      localPlayer.crouchLerp = THREE.MathUtils.damp(localPlayer.crouchLerp, stance === 'crouch' ? 1 : 0, 12, dt);
      localPlayer.crawlLerp = THREE.MathUtils.damp(localPlayer.crawlLerp, stance === 'crawl' ? 1 : 0, 12, dt);
      localPlayer.adsLerp = THREE.MathUtils.damp(localPlayer.adsLerp, stateRef.current.isAdsScoped ? 1 : 0, 14, dt);

      localPlayer.mesh.position.set(localPlayer.x, localPlayer.y, localPlayer.z);
      localPlayer.mesh.rotation.y = THREE.MathUtils.damp(localPlayer.mesh.rotation.y, localPlayer.camYaw, 18, dt);
      animateHamsterRig(
        localPlayer.mesh,
        isMoving,
        localPlayer.walkPhase,
        dt,
        localPlayer.crouchLerp,
        localPlayer.crawlLerp
      );

      if (localPlayer.mesh.userData.shieldBubble) {
        const isImmune = now < stateRef.current.immuneUntil;
        localPlayer.mesh.userData.shieldBubble.visible = isImmune;
        if (isImmune) {
          localPlayer.mesh.userData.shieldBubble.rotation.y += dt * 1.4;
        }
      }

      // Exact hamsterenglish.online Over-The-Shoulder Camera + Dynamic FOV + 3D Crosshair Raycast Aiming
      const camCfg = CAMERA_PRESETS[stateRef.current.cameraViewPreset];
      const stanceDrop = localPlayer.crouchLerp * 0.78 + localPlayer.crawlLerp * 1.32;
      const adsDistMult = 1 - localPlayer.adsLerp * 0.42;
      const adsShoulderMult = 1 - localPlayer.adsLerp * 0.25;
      const jumpLift = Math.max(0, localPlayer.y - gH);

      localPlayer.camKick = THREE.MathUtils.damp(localPlayer.camKick, 0, 18, dt);
      localPlayer.camDistCurrent = THREE.MathUtils.damp(
        localPlayer.camDistCurrent,
        (camCfg.dist + jumpLift * 0.42) * adsDistMult + localPlayer.camKick * 0.28,
        12,
        dt
      );
      localPlayer.camHeightCurrent = THREE.MathUtils.damp(
        localPlayer.camHeightCurrent,
        Math.max(
          0.95,
          camCfg.height -
            stanceDrop +
            localPlayer.y * 0.95 +
            Math.sin(localPlayer.camPitch) * 3.6 +
            jumpLift * 0.25 -
            localPlayer.adsLerp * 0.35
        ),
        12,
        dt
      );
      const targetShoulder =
        (camera.aspect < 0.85 ? camCfg.shoulder * 0.78 : camCfg.shoulder) *
        adsShoulderMult *
        localPlayer.shoulderSide;
      localPlayer.camShoulderCurrent = THREE.MathUtils.damp(localPlayer.camShoulderCurrent, targetShoulder, 12, dt);

      const sinY = Math.sin(localPlayer.camYaw);
      const cosY = Math.cos(localPlayer.camYaw);
      const rightDirX = -Math.cos(localPlayer.camYaw);
      const rightDirZ = Math.sin(localPlayer.camYaw);

      const desiredCamX = THREE.MathUtils.clamp(
        localPlayer.x - sinY * localPlayer.camDistCurrent + rightDirX * localPlayer.camShoulderCurrent,
        -61.5,
        ARENA_HALF_W + 3.5
      );
      const desiredCamZ = THREE.MathUtils.clamp(
        localPlayer.z - cosY * localPlayer.camDistCurrent + rightDirZ * localPlayer.camShoulderCurrent,
        -51.5,
        ARENA_HALF_D + 3.5
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamX, 18, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, localPlayer.camHeightCurrent, 18, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamZ, 18, dt);

      const targetFov = THREE.MathUtils.lerp(getBaseFov(), 32, localPlayer.adsLerp);
      if (Math.abs(camera.fov - targetFov) > 0.08) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      const lookRightOff =
        (camera.aspect < 0.85 ? camCfg.lookRight * 0.78 : camCfg.lookRight) *
        adsShoulderMult *
        localPlayer.shoulderSide;
      const lookX = localPlayer.x + sinY * camCfg.lookDist + rightDirX * lookRightOff;
      const lookZ = localPlayer.z + cosY * camCfg.lookDist + rightDirZ * lookRightOff;
      const baseLookY =
        (stateRef.current.cameraViewPreset === 'tactical' ? 1.35 : 1.95) -
        stanceDrop * 0.82 +
        localPlayer.y * 0.95;
      const lookY = THREE.MathUtils.clamp(
        baseLookY - Math.tan(localPlayer.camPitch) * (camCfg.lookDist * 0.58),
        -5.5,
        16.5
      );
      camera.lookAt(lookX, lookY, lookZ);
      camera.updateMatrixWorld();

      // Dynamic crosshair bloom & 3D Raycast Aim Target (exact hamsterenglish.online logic)
      localPlayer.recoilBloom = THREE.MathUtils.damp(localPlayer.recoilBloom, 0, 12, dt);
      const stanceSpread = stance === 'crawl' ? 4 : stance === 'crouch' ? 6 : 9;
      const moveSpread = isMoving ? (stance === 'crawl' ? 3 : 6) : 0;
      const airSpread = localPlayer.y > gH + 0.12 ? 11 : 0;
      const rawSpread = stateRef.current.isAdsScoped
        ? Math.max(2, (stanceSpread + localPlayer.recoilBloom) * 0.35)
        : stanceSpread + moveSpread + airSpread + localPlayer.recoilBloom;
      const nextSpread = Math.round(THREE.MathUtils.damp(crosshairSpreadRef.current, rawSpread, 15, dt));
      if (!stateRef.current.quizOpen && Math.abs(nextSpread - crosshairSpreadRef.current) >= 2) {
        crosshairSpreadRef.current = nextSpread;
        setCrosshairSpread(nextSpread);
      }

      if (stateRef.current.aimControlMode === 'separate') {
        const sr = separateReticleRef.current;
        _aimNdc.set((sr.x / 100) * 2 - 1, 1 - (sr.y / 100) * 2);
      } else {
        _aimNdc.set(0, 0.015);
      }
      _aimRaycaster.setFromCamera(_aimNdc, camera);
      const rayOrig = _aimRaycaster.ray.origin;
      const rayDir = _aimRaycaster.ray.direction;

      let minObsT = Infinity;
      const dirHorizSq = rayDir.x * rayDir.x + rayDir.z * rayDir.z;
      if (dirHorizSq > 1e-4) {
        for (let i = 0; i < presetData.obstacles.length; i++) {
          const ob = presetData.obstacles[i];
          const tProj = ((ob.x - rayOrig.x) * rayDir.x + (ob.z - rayOrig.z) * rayDir.z) / dirHorizSq;
          if (tProj <= 2 || tProj >= 125) continue;
          const yAtT = rayOrig.y + rayDir.y * tProj;
          if (yAtT > ob.h + 0.15 || yAtT < ob.baseY - 0.15) continue;
          const ox = rayOrig.x + rayDir.x * tProj - ob.x;
          const oz = rayOrig.z + rayDir.z * tProj - ob.z;
          if (ox * ox + oz * oz <= (ob.r + 0.15) * (ob.r + 0.15) && tProj < minObsT) {
            minObsT = tProj;
          }
        }
      }

      // Check enemy bot lock-on along crosshair ray (authentic aim assist cone)
      const assistRadius = 1.65;
      let bestBotT = Infinity;
      let aimX = rayOrig.x + rayDir.x * Math.min(minObsT, 72);
      let aimY = Math.max(0.45, rayOrig.y + rayDir.y * Math.min(minObsT, 72));
      let aimZ = rayOrig.z + rayDir.z * Math.min(minObsT, 72);
      let lockedEnemy = false;

      if (dirHorizSq > 1e-4) {
        for (let i = 0; i < aiBots.length; i++) {
          const bot = aiBots[i];
          if (!bot.alive) continue;
          if (stateRef.current.matchMode === 'teams' && bot.team === 'red') continue;
          const tProj = ((bot.x - rayOrig.x) * rayDir.x + (bot.z - rayOrig.z) * rayDir.z) / dirHorizSq;
          if (tProj <= 1.8 || tProj >= minObsT || tProj >= 125) continue;
          const yAtT = rayOrig.y + rayDir.y * tProj;
          const vTol = Math.min(1.6, 0.35 + tProj * 0.022);
          if (yAtT < bot.y - vTol || yAtT > bot.y + 2.3 + vTol) continue;
          const ex = rayOrig.x + rayDir.x * tProj - bot.x;
          const ez = rayOrig.z + rayDir.z * tProj - bot.z;
          if (ex * ex + ez * ez <= assistRadius * assistRadius && tProj < bestBotT) {
            bestBotT = tProj;
            aimX = bot.x;
            aimY = bot.y + 1.3;
            aimZ = bot.z;
            lockedEnemy = true;
          }
        }
      }

      if (!lockedEnemy && rayDir.y < -0.02) {
        const groundT = (0.35 - rayOrig.y) / rayDir.y;
        if (groundT > 2 && groundT < Math.min(minObsT, 95)) {
          aimX = rayOrig.x + rayDir.x * groundT;
          aimY = 0.35;
          aimZ = rayOrig.z + rayDir.z * groundT;
        }
      }
      localPlayer.aimWorldX = aimX;
      localPlayer.aimWorldY = aimY;
      localPlayer.aimWorldZ = aimZ;
      if (lockedEnemy !== lastTargetLockedState) {
        lastTargetLockedState = lockedEnemy;
        setCrosshairTargetLocked(lockedEnemy);
      }

      // Computer Opponent AI Bot Loop
      for (let i = 0; i < aiBots.length; i++) {
        const bot = aiBots[i];
        if (!bot.alive) {
          if (now >= bot.respawnAt) {
            bot.alive = true;
            bot.hp = 100;
            bot.shield = 100;
            bot.x = bot.team === 'blue' ? 42 + (Math.random() - 0.5) * 6 : -42 + (Math.random() - 0.5) * 6;
            bot.z = (Math.random() - 0.5) * 28;
            bot.y = 0;
            bot.jumpVy = 0;
            bot.mesh.visible = true;
            bot.mesh.userData.updateNameplate?.(100, 100, false);
          }
          continue;
        }

        let targetX = localPlayer.x;
        let targetY = localPlayer.y;
        let targetZ = localPlayer.z;
        let bestDist = bot.team === 'blue' || stateRef.current.matchMode === 'solo'
          ? Math.hypot(localPlayer.x - bot.x, localPlayer.z - bot.z)
          : 9999;

        for (let j = 0; j < aiBots.length; j++) {
          const other = aiBots[j];
          if (i === j || !other.alive) continue;
          if (stateRef.current.matchMode === 'teams' && other.team === bot.team) continue;
          const d = Math.hypot(other.x - bot.x, other.z - bot.z);
          if (d < bestDist) {
            bestDist = d;
            targetX = other.x;
            targetY = other.y;
            targetZ = other.z;
          }
        }

        bot.strafeTimer -= dt;
        if (bot.strafeTimer <= 0) {
          bot.strafeDir = Math.random() > 0.5 ? 1 : -1;
          bot.strafeTimer = 1.2 + Math.random() * 1.8;
          bot.targetX = (Math.random() - 0.5) * 44;
          bot.targetZ = (Math.random() - 0.5) * 34;
        }

        const dxT = targetX - bot.x;
        const dzT = targetZ - bot.z;
        const distT = Math.max(0.01, Math.hypot(dxT, dzT));
        const aimYaw = Math.atan2(dxT, dzT);
        bot.rotY = aimYaw;

        const botSpeed = 12.6 * (now < bot.speedBoostUntil ? 1.35 : 1);
        let desiredVx = 0;
        let desiredVz = 0;
        if (distT > 26) {
          desiredVx = (dxT / distT) * botSpeed;
          desiredVz = (dzT / distT) * botSpeed;
        } else if (distT < 13) {
          desiredVx = -(dxT / distT) * botSpeed * 0.75 + (-dzT / distT) * bot.strafeDir * botSpeed * 0.65;
          desiredVz = -(dzT / distT) * botSpeed * 0.75 + (dxT / distT) * bot.strafeDir * botSpeed * 0.65;
        } else {
          desiredVx = (-dzT / distT) * bot.strafeDir * botSpeed * 0.85;
          desiredVz = (dxT / distT) * bot.strafeDir * botSpeed * 0.85;
        }

        bot.vx = THREE.MathUtils.damp(bot.vx, desiredVx, 7, dt);
        bot.vz = THREE.MathUtils.damp(bot.vz, desiredVz, 7, dt);
        bot.x = THREE.MathUtils.clamp(bot.x + bot.vx * dt, -ARENA_HALF_W + 1, ARENA_HALF_W - 1);
        bot.z = THREE.MathUtils.clamp(bot.z + bot.vz * dt, -ARENA_HALF_D + 1, ARENA_HALF_D - 1);

        for (let k = 0; k < presetData.obstacles.length; k++) {
          const ob = presetData.obstacles[k];
          if (bot.y > ob.h - 0.3 || bot.y + 1.8 < ob.baseY) continue;
          const odx = bot.x - ob.x;
          const odz = bot.z - ob.z;
          const od = Math.hypot(odx, odz);
          const minD = ob.r + 0.95;
          if (od < minD && od > 0.001) {
            bot.x += (odx / od) * (minD - od);
            bot.z += (odz / od) * (minD - od);
            bot.strafeDir *= -1;
          }
        }

        const bgH = getMegaArenaGroundHeight(bot.x, bot.z, bot.y, preset);
        bot.jumpVy -= 24.5 * dt;
        bot.y += bot.jumpVy * dt;
        if (bot.y <= bgH) {
          bot.y = bgH;
          bot.jumpVy = 0;
        }

        for (let k = 0; k < presetData.trampolines.length; k++) {
          const tr = presetData.trampolines[k];
          if (Math.hypot(bot.x - tr.x, bot.z - tr.z) < tr.r + 0.45 && Math.abs(bot.y - tr.baseY) < 1.3) {
            bot.jumpVy = tr.bounceVy * 0.95;
            bot.y = Math.max(bot.y, tr.baseY + 0.25);
          }
        }

        const bSpd = Math.hypot(bot.vx, bot.vz);
        if (bSpd > 0.5) bot.walkPhase += dt * 9;
        bot.mesh.position.set(bot.x, bot.y, bot.z);
        bot.mesh.rotation.y = bot.rotY;
        animateHamsterRig(bot.mesh, bSpd > 0.5, bot.walkPhase, dt, 0, 0);

        bot.fireCooldown -= dt;
        if (stateRef.current.matchPhase === 'playing' && bot.fireCooldown <= 0 && distT < 54) {
          bot.fireCooldown = 0.78 + Math.random() * 0.65;
          const spreadYaw = aimYaw + (Math.random() - 0.5) * 0.14;
          const dyT = targetY + 1.1 - (bot.y + 1.4);
          const aimPitch = -Math.atan2(dyT, distT) + (Math.random() - 0.5) * 0.05;
          const botColor = bot.team === 'blue' ? 0x38bdf8 : 0xfb7185;
          fireBotPaintball(bot, spreadYaw, aimPitch, botColor, 64);
        }
      }

      // Projectiles Physics & Hit Detection
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.life += dt;
        p.vy -= p.gravity * 60 * dt * 0.5 + 7.2 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;

        let hit = false;
        const px = p.mesh.position.x;
        const py = p.mesh.position.y;
        const pz = p.mesh.position.z;

        const floorH = getMegaArenaGroundHeight(px, pz, py, preset);
        if (py <= floorH + 0.12) {
          spawnSplash(px, floorH, pz, p.color, true);
          hit = true;
        }

        if (!hit) {
          for (let k = 0; k < presetData.obstacles.length; k++) {
            const ob = presetData.obstacles[k];
            if (py >= ob.baseY && py <= ob.h + 0.25 && Math.hypot(px - ob.x, pz - ob.z) <= ob.r + 0.25) {
              spawnSplash(px, py, pz, p.color, false);
              hit = true;
              break;
            }
          }
        }

        if (!hit && p.ownerId !== 'player') {
          const canHurtPlayer = stateRef.current.matchMode === 'solo' || p.ownerTeam !== 'red';
          if (
            canHurtPlayer &&
            now >= stateRef.current.immuneUntil &&
            Math.hypot(px - localPlayer.x, pz - localPlayer.z) < 1.35 &&
            py >= localPlayer.y &&
            py <= localPlayer.y + (stance === 'crawl' ? 1.2 : stance === 'crouch' ? 1.8 : 2.5)
          ) {
            hit = true;
            spawnSplash(px, py, pz, p.color, false);
            sfxRef.current.playSplat();
            let dmg = p.damage;
            if (stateRef.current.shield > 0) {
              const absorbed = Math.min(stateRef.current.shield, dmg);
              stateRef.current.shield -= absorbed;
              dmg -= absorbed;
              setShield(Math.round(stateRef.current.shield));
            }
            if (dmg > 0) {
              stateRef.current.hp = Math.max(0, stateRef.current.hp - dmg);
              setHp(Math.round(stateRef.current.hp));
            }
            if (stateRef.current.hp <= 0) {
              stateRef.current.blueScore += 100;
              setBlueScore(stateRef.current.blueScore);
              pushFeed(`💥 ${p.ownerName} splattered you!`, '#38bdf8');
              showBanner(`💥 Splattered by ${p.ownerName}! Respawning with Shield!`);
              stateRef.current.hp = 100;
              stateRef.current.shield = 100;
              stateRef.current.immuneUntil = now + 3200;
              setHp(100);
              setShield(100);
              localPlayer.x = -44;
              localPlayer.z = (Math.random() - 0.5) * 18;
              localPlayer.y = 0;
              localPlayer.jumpVy = 0;
            }
          }
        }

        if (!hit) {
          for (let j = 0; j < aiBots.length; j++) {
            const bot = aiBots[j];
            if (!bot.alive || bot.id === p.ownerId) continue;
            if (stateRef.current.matchMode === 'teams' && bot.team === p.ownerTeam) continue;
            if (
              Math.hypot(px - bot.x, pz - bot.z) < 1.48 &&
              py >= bot.y &&
              py <= bot.y + 2.5
            ) {
              hit = true;
              spawnSplash(px, py, pz, p.color, false);
              if (p.ownerId === 'player') sfxRef.current.playSplat();

              let dmg = p.damage;
              if (bot.shield > 0) {
                const abs = Math.min(bot.shield, dmg);
                bot.shield -= abs;
                dmg -= abs;
              }
              if (dmg > 0) bot.hp = Math.max(0, bot.hp - dmg);
              bot.mesh.userData.updateNameplate?.(bot.hp, bot.shield, false);

              if (p.ownerId === 'player') {
                stateRef.current.playerScore += 25;
                stateRef.current.redScore += 25;
                setPlayerScore(stateRef.current.playerScore);
                setRedScore(stateRef.current.redScore);
              } else if (p.ownerTeam === 'red') {
                stateRef.current.redScore += 15;
                setRedScore(stateRef.current.redScore);
              } else {
                stateRef.current.blueScore += 15;
                setBlueScore(stateRef.current.blueScore);
              }

              if (bot.hp <= 0) {
                bot.alive = false;
                bot.mesh.visible = false;
                bot.respawnAt = now + 4000;
                if (p.ownerId === 'player') {
                  stateRef.current.playerKos += 1;
                  stateRef.current.playerScore += 100;
                  stateRef.current.redScore += 100;
                  setPlayerKos(stateRef.current.playerKos);
                  setPlayerScore(stateRef.current.playerScore);
                  setRedScore(stateRef.current.redScore);
                  sfxRef.current.playKO();
                  showBanner(`🎯 SPLAT KO on ${bot.name}! +100 pts`);
                  pushFeed(`🎯 You splattered ${bot.name} (+100)`, '#f43f5e');
                } else {
                  if (p.ownerTeam === 'red') {
                    stateRef.current.redScore += 80;
                    setRedScore(stateRef.current.redScore);
                  } else {
                    stateRef.current.blueScore += 80;
                    setBlueScore(stateRef.current.blueScore);
                  }
                  pushFeed(`💥 ${p.ownerName} splattered ${bot.name}`, p.ownerTeam === 'red' ? '#fb7185' : '#38bdf8');
                }
              }
              break;
            }
          }
        }

        if (hit || p.life > 2.4 || Math.abs(px) > 68 || Math.abs(pz) > 60) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
        }
      }

      // Splash particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const sp = particles[i];
        sp.life += dt;
        sp.vy -= 22 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.scale.setScalar(Math.max(0.01, 1 - sp.life / sp.maxLife));
        if (sp.life >= sp.maxLife) {
          scene.remove(sp.mesh);
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 16);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (isSoftwareGl) clearTimeout(frameId);
      else cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      turfTex.dispose();
      skylineTextures.forEach((t) => t.dispose());
      ballGeo.dispose();
      particleGeo.dispose();
      splatGeo.dispose();
      ballMats.forEach((m) => m.dispose());
      renderer.dispose();
      engineActionsRef.current = null;
    };
  }, [isOpen, showBanner, pushFeed, openQuestionBox, closeQuestionBox]);

  const handleSelectQuizAnswer = (optIdx: number) => {
    if (quizSelectedIdx !== null) return;
    setQuizSelectedIdx(optIdx);
    const chosen = displayedQuizOptions[optIdx];
    if (chosen?.isCorrect) {
      sfxRef.current.playCorrect();
      const nextStreak = quizStreak + 1;
      setQuizStreak(nextStreak);
      stateRef.current.ammo = Math.min(80, stateRef.current.ammo + BALLS_PER_QUESTION);
      stateRef.current.shield = Math.min(100, stateRef.current.shield + 15);
      stateRef.current.playerScore += 20;
      stateRef.current.redScore += 20;
      setAmmo(stateRef.current.ammo);
      setShield(Math.round(stateRef.current.shield));
      setPlayerScore(stateRef.current.playerScore);
      setRedScore(stateRef.current.redScore);
      setQuizFeedback(`✅ Correct! +${BALLS_PER_QUESTION} Paintballs & +15 Shield!`);
      window.setTimeout(() => {
        setQuizSelectedIdx(null);
        setQuizFeedback(null);
        setQuizIdx((prev) => prev + 1);
      }, 650);
    } else {
      sfxRef.current.playWrong();
      setQuizStreak(0);
      const correctTxt = displayedQuizOptions.find((o) => o.isCorrect)?.text || '';
      setQuizFeedback(`❌ Correct answer: "${correctTxt}"`);
      window.setTimeout(() => {
        setQuizSelectedIdx(null);
        setQuizFeedback(null);
        setQuizIdx((prev) => prev + 1);
      }, 1150);
    }
  };

  if (!isOpen) return null;

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const teamWon = redScore >= blueScore;
  const communityCountForCourse = (communityQuestionsByCourse[activeCourse] || []).length;
  const reticleLeft = aimControlMode === 'separate' ? `${separateReticle.x}%` : '50%';
  const reticleTop = aimControlMode === 'separate' ? `${separateReticle.y}%` : '49.25%';
  const reticleColor = crosshairTargetLocked ? '#fb7185' : isAdsScoped ? '#facc15' : '#ffffff';

  return (
    <div className="fixed inset-0 z-50 bg-sky-300 select-none overflow-hidden">
      {/* Full-bleed 3D Mega Stadium WebGL Canvas */}
      <div
        ref={mountRef}
        className={`absolute inset-0 w-full h-full ${virtualMouseLocked ? 'cursor-none' : 'cursor-crosshair'}`}
      />

      {/* Dynamic hamsterenglish.online Crosshair (adapts to stance, recoil bloom, ADS scope, enemy lock-on, & separate reticle mode) */}
      {matchPhase === 'playing' && !quizOpen && (
        <div
          className="pointer-events-none fixed z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: reticleLeft, top: reticleTop }}
        >
          {isAdsScoped && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border-2 border-amber-300/70 shadow-[0_0_0_9999px_rgba(2,6,23,0.28)]" />
          )}
          <div className="relative w-12 h-12 flex items-center justify-center">
            <span
              className="absolute w-0.5 h-3 rounded-full shadow"
              style={{
                backgroundColor: reticleColor,
                transform: `translateY(-${crosshairSpread + 5}px)`
              }}
            />
            <span
              className="absolute w-0.5 h-3 rounded-full shadow"
              style={{
                backgroundColor: reticleColor,
                transform: `translateY(${crosshairSpread + 5}px)`
              }}
            />
            <span
              className="absolute h-0.5 w-3 rounded-full shadow"
              style={{
                backgroundColor: reticleColor,
                transform: `translateX(-${crosshairSpread + 5}px)`
              }}
            />
            <span
              className="absolute h-0.5 w-3 rounded-full shadow"
              style={{
                backgroundColor: reticleColor,
                transform: `translateX(${crosshairSpread + 5}px)`
              }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full shadow"
              style={{ backgroundColor: crosshairTargetLocked ? '#f43f5e' : '#facc15' }}
            />
          </div>
        </div>
      )}

      {/* TOP PERIMETER HUD BAR */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2">
        {/* Left: Exit + Course Deck Badge */}
        <div className="pointer-events-auto flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              engineActionsRef.current?.releaseInputLocks();
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-extrabold border border-white/20 shadow-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
            Exit
          </button>
          <div className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/85 border border-pink-400/50 text-white text-xs font-extrabold shadow-lg">
            <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
            <span>{activeCourse} Deck</span>
            {communityCountForCourse > 0 && (
              <span className="text-[10px] text-emerald-300 font-bold">
                • {communityCountForCourse} Community Qs
              </span>
            )}
          </div>
        </div>

        {/* Center: Live Scoreboard + 5 Arena Presets */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2.5 sm:gap-3 px-3.5 py-1.5 rounded-2xl bg-slate-950/90 border-2 border-pink-500/70 text-white shadow-xl">
            <div className="text-center">
              <div className="text-[9px] font-black tracking-wider text-rose-300">YOU / RED</div>
              <div className="text-base sm:text-lg font-black tabular-nums leading-tight">{redScore}</div>
            </div>
            <div className="px-2.5 py-0.5 rounded-xl bg-slate-900 border border-amber-400/60 text-center">
              <div className="text-[9px] font-bold text-amber-300">TIME</div>
              <div className={`text-sm sm:text-base font-black tabular-nums ${timeLeft <= 20 ? 'text-rose-400' : 'text-sky-300'}`}>
                {mins}:{secs}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[9px] font-black tracking-wider text-sky-300">COMPUTER AI</div>
              <div className="text-base sm:text-lg font-black tabular-nums leading-tight">{blueScore}</div>
            </div>
            <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-white/15 text-xs font-bold text-amber-300">
              <Trophy className="w-3.5 h-3.5" />
              {playerKos} KOs
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-950/85 p-1 rounded-xl border border-white/15 shadow-lg overflow-x-auto max-w-[92vw]">
            {MEGA_ARENA_PRESETS.map((p) => {
              const active = arenaPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setArenaPreset(p.id);
                    engineActionsRef.current?.rebuildPreset(p.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap ${
                    active ? 'bg-pink-500 text-white shadow' : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Mode + Aim Mode + Camera View + Touch/Desktop Toggle + Sound */}
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => {
              const nextMode = matchMode === 'teams' ? 'solo' : 'teams';
              setMatchMode(nextMode);
              engineActionsRef.current?.restartMatch(nextMode, arenaPreset);
            }}
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-[11px] font-extrabold border border-sky-400/50 shadow-lg cursor-pointer"
            title="Switch between 3v3 Teams and Solo Free-for-All vs AI"
          >
            {matchMode === 'teams' ? <Users className="w-3.5 h-3.5 text-sky-300" /> : <Bot className="w-3.5 h-3.5 text-rose-300" />}
            <span className="hidden sm:inline">{matchMode === 'teams' ? '3v3 AI' : 'Solo AI'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAimControlMode((m) => (m === 'shoulder' ? 'separate' : 'shoulder'))}
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-[11px] font-extrabold border border-white/20 shadow-lg cursor-pointer"
            title="Switch Mouse Aim Mode: Shoulder Lock vs Free Cursor Reticle"
          >
            <Crosshair className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">{aimControlMode === 'shoulder' ? 'Mouse Look' : 'Free Aim'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setCameraViewPreset((p) => (p === 'standard' ? 'tactical' : p === 'tactical' ? 'wide' : 'standard'))
            }
            className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-[11px] font-extrabold border border-white/20 shadow-lg cursor-pointer"
            title="Cycle Camera Distance Preset"
          >
            <SwitchCamera className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden lg:inline">{CAMERA_PRESETS[cameraViewPreset].label}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTouchHudVisible((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-extrabold border shadow-lg cursor-pointer ${
              isTouchHudVisible
                ? 'bg-sky-600 text-white border-sky-300'
                : 'bg-slate-900/90 hover:bg-slate-800 text-white border-white/20'
            }`}
            title="Toggle On-Screen Touch Joystick & Fire Buttons"
          >
            {isTouchHudVisible ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isTouchHudVisible ? 'Touch' : 'PC'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-white/20 shadow-lg cursor-pointer"
            title="Toggle Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Kill Feed (Top-Right below controls) */}
      {killFeed.length > 0 && (
        <div className="pointer-events-none absolute top-24 right-3 z-20 flex flex-col gap-1 items-end">
          {killFeed.map((entry) => (
            <div
              key={entry.id}
              className="px-3 py-1 rounded-lg bg-slate-950/85 border border-white/15 text-[11px] font-bold text-white shadow"
              style={{ borderLeftColor: entry.color, borderLeftWidth: 3 }}
            >
              {entry.text}
            </div>
          ))}
        </div>
      )}

      {/* Immunity Shield / Event Banner */}
      {bannerMsg && (
        <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-2xl bg-slate-950/90 border-2 border-amber-400 text-amber-200 text-xs sm:text-sm font-black shadow-2xl whitespace-nowrap">
          {bannerMsg}
        </div>
      )}

      {/* Compact Top-Left Mouse Lock / Immunity Hint */}
      {matchPhase === 'playing' && !quizOpen && (
        <div className="pointer-events-none absolute top-16 left-3 z-20 flex flex-col gap-1">
          {immuneSecLeft > 0 && (
            <div className="px-2.5 py-1 rounded-lg bg-sky-600/90 border border-sky-200 text-white text-[11px] font-black shadow">
              🛡️ Shield Immune ({immuneSecLeft}s)
            </div>
          )}
          {!isTouchHudVisible && (
            <div className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 text-[10px] font-bold text-slate-200 shadow">
              {virtualMouseLocked
                ? 'Mouse Locked • Move to Aim • Left-Click Shoot • Right-Click/Shift 2x • Esc Free Cursor'
                : 'Click Arena to Lock Mouse & Shoot • WASD Move • C Crouch • Z Crawl • E Shoulder • Q Quiz'}
            </div>
          )}
        </div>
      )}

      {/* BOTTOM HUD — EXACT HAMSTERENGLISH.ONLINE TOUCH + DESKTOP CONTROLS */}
      {matchPhase === 'playing' && !quizOpen && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-end justify-between gap-2 sm:gap-4">
          {/* Bottom-Left: Virtual Touch Joystick (when Touch HUD active) OR HP/Shield/Can Status */}
          {isTouchHudVisible ? (
            <div className="flex flex-col items-start gap-2 shrink-0">
              {/* Compact HP / Shield / Cans pill above joystick */}
              <div className="pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border border-white/15 text-white shadow-lg">
                <div className="flex items-center gap-1 text-[11px] font-black text-emerald-400">
                  <Heart className="w-3.5 h-3.5" />
                  {hp}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-black text-sky-400">
                  <Shield className="w-3.5 h-3.5" />
                  {shield}
                </div>
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    engineActionsRef.current?.useCan('health');
                  }}
                  onClick={() => engineActionsRef.current?.useCan('health')}
                  className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-[10px] font-black cursor-pointer"
                >
                  🧪{healthCans}
                </button>
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    engineActionsRef.current?.useCan('shield');
                  }}
                  onClick={() => engineActionsRef.current?.useCan('shield')}
                  className="px-1.5 py-0.5 rounded-md bg-cyan-600 text-[10px] font-black cursor-pointer"
                >
                  🛡️{shieldCans}
                </button>
              </div>

              {/* Authentic hamsterenglish.online Virtual Touch Joystick */}
              <div
                onTouchStart={handleJoystickStart}
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
                onTouchCancel={handleJoystickEnd}
                className="pb-touch-joystick pointer-events-auto w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-900/60 border-2 border-white/75 flex items-center justify-center relative touch-none shadow-2xl select-none"
              >
                <span className="absolute top-1.5 text-[9px] font-black text-white/70 leading-none">▲</span>
                <span className="absolute bottom-1.5 text-[9px] font-black text-white/70 leading-none">▼</span>
                <span className="absolute left-2 text-[9px] font-black text-white/70 leading-none">◀</span>
                <span className="absolute right-2 text-[9px] font-black text-white/70 leading-none">▶</span>
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-white/25 flex items-center justify-center">
                  <div
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-sky-400 to-sky-600 border-2 border-white shadow-lg flex items-center justify-center transition-transform duration-75"
                    style={{ transform: `translate(${joyKnob.x * 26}px, ${joyKnob.y * 26}px)` }}
                  >
                    <div className="w-4 h-4 rounded-full border border-white/60 bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-950/90 border border-white/15 text-white shadow-2xl">
              <div className="flex flex-col gap-1 min-w-[130px]">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-sky-400 transition-all" style={{ width: `${shield}%` }} />
                  </div>
                  <span className="text-[10px] font-black w-6 text-right tabular-nums">{shield}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${hp > 35 ? 'bg-emerald-400' : 'bg-rose-500'}`}
                      style={{ width: `${hp}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black w-6 text-right tabular-nums">{hp}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 pl-2 border-l border-white/15">
                <button
                  type="button"
                  onClick={() => engineActionsRef.current?.useCan('health')}
                  className="px-2 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-[10px] font-black cursor-pointer"
                  title="Use Health Can [1 / H]"
                >
                  🧪 {healthCans} [1]
                </button>
                <button
                  type="button"
                  onClick={() => engineActionsRef.current?.useCan('shield')}
                  className="px-2 py-1.5 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-[10px] font-black cursor-pointer"
                  title="Use Defence Can [2 / F]"
                >
                  🛡️ {shieldCans} [2]
                </button>
              </div>
            </div>
          )}

          {/* Bottom-Center: Exact hamsterenglish.online Question Box Button (+10 Balls) */}
          <div className="pointer-events-auto flex items-center justify-center shrink-0 pb-0.5">
            <button
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                openQuestionBox();
              }}
              onClick={openQuestionBox}
              className={`px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm shadow-2xl border-2 border-b-4 transition flex items-center gap-2 cursor-pointer active:translate-y-0.5 whitespace-nowrap ${
                ammo === 0
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-500 border-b-amber-600'
                  : 'bg-sky-600 hover:bg-sky-500 text-white border-sky-700 border-b-sky-800'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <div className="text-left leading-tight">
                <div className="font-black text-xs sm:text-sm">Question Box [Q]</div>
                <div className={`text-[10px] font-bold tabular-nums ${ammo === 0 ? 'text-slate-900' : 'text-sky-100'}`}>
                  +{BALLS_PER_QUESTION} Balls • Ammo {ammo} • {activeCourse}
                </div>
              </div>
            </button>
          </div>

          {/* Bottom-Right: Exact hamsterenglish.online Touch / Quick Action Cluster */}
          <div className="pointer-events-auto flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.toggleStance('crouch');
                }}
                onClick={() => engineActionsRef.current?.toggleStance('crouch')}
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border shadow cursor-pointer ${
                  playerStance === 'crouch'
                    ? 'bg-amber-400 text-slate-950 border-white'
                    : 'bg-slate-900/85 text-white border-white/30'
                }`}
                title="Toggle Crouch [C]"
              >
                CROUCH [C]
              </button>
              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.toggleStance('crawl');
                }}
                onClick={() => engineActionsRef.current?.toggleStance('crawl')}
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border shadow cursor-pointer ${
                  playerStance === 'crawl'
                    ? 'bg-amber-400 text-slate-950 border-white'
                    : 'bg-slate-900/85 text-white border-white/30'
                }`}
                title="Toggle Crawl [Z]"
              >
                CRAWL [Z]
              </button>
              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.switchShoulder();
                }}
                onClick={() => engineActionsRef.current?.switchShoulder()}
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-black bg-slate-900/85 text-white border border-white/30 shadow cursor-pointer"
                title="Switch Shoulder Side [E]"
              >
                L/R [E]
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.toggleScope();
                }}
                onClick={() => engineActionsRef.current?.toggleScope()}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border-2 border-b-4 shadow-xl flex flex-col items-center justify-center font-black text-[10px] cursor-pointer ${
                  isAdsScoped
                    ? 'bg-amber-400 text-slate-950 border-white border-b-amber-600'
                    : 'bg-slate-900/85 text-white border-white/60 border-b-slate-950'
                }`}
                title="Toggle 2X Scope [Right-Click / Shift]"
              >
                <ZoomIn className="w-4 h-4" />
                <span>2X</span>
              </button>

              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.triggerJump();
                }}
                onClick={() => engineActionsRef.current?.triggerJump()}
                className="w-12 h-11 sm:w-14 sm:h-12 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white border-2 border-white/75 border-b-4 border-b-sky-700 font-black text-[11px] shadow-xl cursor-pointer active:translate-y-0.5"
                title="Jump [Space]"
              >
                JUMP
              </button>

              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.setShootHeld(true);
                  engineActionsRef.current?.triggerFire();
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                  engineActionsRef.current?.setShootHeld(false);
                }}
                onTouchCancel={() => engineActionsRef.current?.setShootHeld(false)}
                onMouseDown={() => {
                  engineActionsRef.current?.setShootHeld(true);
                  engineActionsRef.current?.triggerFire();
                }}
                onMouseUp={() => engineActionsRef.current?.setShootHeld(false)}
                onMouseLeave={() => engineActionsRef.current?.setShootHeld(false)}
                className="w-16 h-12 sm:w-20 sm:h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white border-2 border-white border-b-4 border-b-rose-800 font-black text-xs sm:text-sm shadow-2xl flex items-center justify-center gap-1 cursor-pointer active:translate-y-0.5 select-none touch-none"
                title="Hold to Fire Paintballs"
              >
                <Zap className="w-4 h-4" />
                FIRE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COURSE-SPECIFIC & COMMUNITY QUESTION BOX MODAL (GOLDEN IMMUNITY SHIELD ACTIVE) */}
      {quizOpen && matchPhase === 'playing' && (
        <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-slate-900 border-2 border-amber-400 p-5 sm:p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">
                  🛡️ SHIELD ACTIVE • {quizTimeLeft}s
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 text-xs font-extrabold">
                  {activeCourse} {currentQuestion.isCommunity ? '• Community' : '• Course'}
                </span>
              </div>
              <button
                type="button"
                onClick={closeQuestionBox}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Return to Battle [Q / Esc]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Course & Community source bar (Admins can switch course deck to preview any level) */}
            <div className="flex items-center justify-between gap-2 mb-3 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-white/10 text-[11px]">
              <div className="text-slate-300 font-bold truncate">
                Deck: <span className="text-amber-300 font-extrabold">{currentQuestion.sourceTitle}</span>
                {!communityLoaded && <span className="text-sky-300 ml-1.5">(Syncing community...)</span>}
              </div>
              {isAdmin && (
                <select
                  value={activeCourse}
                  onChange={(e) => {
                    setActiveCourse(e.target.value as EslCourseLevel);
                    setQuizSelectedIdx(null);
                    setQuizFeedback(null);
                    setQuizIdx(0);
                  }}
                  className="bg-slate-950 text-amber-300 border border-white/20 rounded-lg px-2 py-0.5 text-[11px] font-extrabold cursor-pointer"
                >
                  {ESL_COURSES.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
              <span>
                Answer correctly for <strong className="text-amber-300">+{BALLS_PER_QUESTION} Paintballs</strong> &{' '}
                <strong className="text-sky-300">+15 Shield</strong>
              </span>
              <span className="text-emerald-300 font-black">
                Ammo: {ammo} {quizStreak > 1 ? `• 🔥 ${quizStreak}` : ''}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold leading-snug mb-4 text-white">
              {currentQuestion.prompt}
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              {displayedQuizOptions.map((opt, idx) => {
                const isSelected = quizSelectedIdx === idx;
                const showResult = quizSelectedIdx !== null;
                let btnStyle =
                  'bg-slate-800 hover:bg-sky-600/40 border-white/15 hover:border-sky-400 text-white';
                if (showResult) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-emerald-600/80 border-emerald-300 text-white';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-600/80 border-rose-300 text-white';
                  } else {
                    btnStyle = 'bg-slate-800/50 border-white/10 text-slate-400';
                  }
                }
                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    disabled={quizSelectedIdx !== null}
                    onClick={() => handleSelectQuizAnswer(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-bold transition cursor-pointer flex items-center gap-3 ${btnStyle}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-950/60 flex items-center justify-center text-xs font-black text-amber-300 shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <div className="mt-3 text-center text-sm font-black text-amber-300">{quizFeedback}</div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={closeQuestionBox}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                Resume Battle →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MATCH RESULTS OVERLAY */}
      {matchPhase === 'results' && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-pink-500 p-6 text-center text-white shadow-2xl">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400 text-amber-300 mb-3">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black tracking-tight">
              {teamWon ? 'MEGA STADIUM VICTORY!' : 'MATCH COMPLETE!'}
            </h2>
            <p className="text-xs font-bold text-slate-300 mt-1">
              {MEGA_ARENA_PRESETS.find((p) => p.id === arenaPreset)?.label} • {activeCourse} Course vs Computer AI
            </p>

            <div className="grid grid-cols-3 gap-2 my-5">
              <div className="rounded-2xl bg-rose-500/20 border border-rose-400/50 p-3">
                <div className="text-[10px] font-black text-rose-300">YOUR TEAM</div>
                <div className="text-2xl font-black">{redScore}</div>
              </div>
              <div className="rounded-2xl bg-amber-500/20 border border-amber-400/50 p-3">
                <div className="text-[10px] font-black text-amber-300">YOUR KOs</div>
                <div className="text-2xl font-black">{playerKos}</div>
              </div>
              <div className="rounded-2xl bg-sky-500/20 border border-sky-400/50 p-3">
                <div className="text-[10px] font-black text-sky-300">COMPUTER AI</div>
                <div className="text-2xl font-black">{blueScore}</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-300 mb-5">
              <Sparkles className="w-4 h-4" />
              Era Dollars & XP rewarded to your EraVerse profile!
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => engineActionsRef.current?.restartMatch(matchMode, arenaPreset)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-sm font-black cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-extrabold border border-white/15 cursor-pointer"
              >
                Back to Campus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EraVerseMegaStadiumModal;
