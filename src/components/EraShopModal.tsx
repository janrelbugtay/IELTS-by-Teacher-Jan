import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Check,
  X,
  Bike,
  Crown,
  Zap,
  Camera,
  Download,
  Palette,
  RefreshCw,
  Glasses,
  Backpack,
  PawPrint
} from 'lucide-react';
import { EraVerseAvatar3D } from './EraVerseAvatar3D';
import { NATIVE_COURSE_DECKS } from '../data/eraGamesCourseDecks';
import { resolveCanonicalEslCourse } from '../lib/hamsterSync';
import {
  COMPANION_PETS,
  type PetSpeciesId,
  type StudentLifeProfile
} from '../utils/eraverseQuestsAndLife';
import {
  HAIR_COLORS,
  EYE_COLORS,
  CLOTHING_PALETTE,
  STUDIO_THEMES,
  IELTS_QUIZ_QUESTIONS,
  normalizeCharacterOptions
} from '../utils/realisticCharacterBuilder';
import { FishBagArtwork, resolveFishBagTier } from './EraFishingClubModal';
import {
  ERASHOP_CATALOG,
  FISH_BAG_SHOP_UPGRADES,
  resolveActiveCampusPerks,
  type EraShopItem
} from '../data/eraShopCatalog';

export interface EraShopModalProps {
  isOpen: boolean;
  initialTab?: 'shop' | 'customizer';
  initialCategory?:
    | 'all'
    | 'vehicles'
    | 'clothes'
    | 'belts'
    | 'accessories'
    | 'bags'
    | 'fish_bags'
    | 'pets';
  playerProfile: any;
  eraGems: number;
  eraDollars?: number;
  ownedItems: string[];
  isAdmin: boolean;
  studentCourse?: string | null;
  lifeProfile?: StudentLifeProfile;
  onAdoptPet?: (petId: PetSpeciesId, petName: string) => void;
  onEquipPet?: (petId: PetSpeciesId | null, petName: string) => void;
  onUpdateProfile: (updated: any) => void;
  onBuyItem: (item: EraShopItem, currency?: 'gems' | 'dollars') => void;
  onEquipItem: (item: EraShopItem) => void;
  onSaveAndSync: () => void;
  onClose: () => void;
  onRewardGems?: (gemsWon: number, dollarsWon: number, reason: string) => void;
}

type ShopDepartment = 'accessories' | 'bags' | 'bikes' | 'pets' | 'style';
type AccessoryFilter = 'all' | 'eyewear' | 'headgear' | 'flair';

interface TryOnState {
  item: EraShopItem;
  previewOverrides: Record<string, any>;
}

const PET_EMOJI: Record<PetSpeciesId, string> = {
  corgi: '🐶',
  cat: '🐱',
  shiba: '🐕',
  owl: '🦉',
  dragon: '🐉'
};

const ShopItemArtwork: React.FC<{ item: EraShopItem }> = ({ item }) => {
  const id = item.id;

  // EYEWEAR
  if (id === 'acc-round-glasses') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M16 32h12m28 0h8m28 0h12" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="42" cy="33" r="14" fill="rgba(255,255,255,0.16)" stroke="#F8FAFC" strokeWidth="3.5" />
        <circle cx="78" cy="33" r="14" fill="rgba(255,255,255,0.16)" stroke="#F8FAFC" strokeWidth="3.5" />
        <path d="M35 26l6-4M71 26l6-4" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'acc-rect-glasses') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M14 29h12m30 0h8m30 0h12" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="26" y="21" width="30" height="21" rx="5" fill="rgba(226,232,240,0.18)" stroke="#F1F5F9" strokeWidth="3.5" />
        <rect x="64" y="21" width="30" height="21" rx="5" fill="rgba(226,232,240,0.18)" stroke="#F1F5F9" strokeWidth="3.5" />
        <path d="M31 27l7-2M69 27l7-2" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'acc-shades') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M16 24h14m26-2h8m26 2h14" stroke="#FCD34D" strokeWidth="3" strokeLinecap="round" />
        <path d="M48 29h24" stroke="#FCD34D" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M27 22h28c2 12-3 24-13 24-10 0-16-10-15-24z" fill="#0F172A" stroke="#FBBF24" strokeWidth="3" />
        <path d="M65 22h28c1 14-5 24-15 24-10 0-15-12-13-24z" fill="#0F172A" stroke="#FBBF24" strokeWidth="3" />
        <path d="M33 27l8 10M71 27l8 10" stroke="rgba(253,224,71,0.45)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'acc-sport-shades') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M18 24l10-2h64l10 2-6 17c-2 5-10 7-20 4l-16-6-16 6c-10 3-18 1-20-4l-6-17z" fill="#0284C7" fillOpacity="0.85" stroke="#E0F2FE" strokeWidth="3" strokeLinejoin="round" />
        <path d="M32 27l18 10M68 27l14 8" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'acc-star-shades') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M16 28h11m30 0h6m30 0h11" stroke="#FBCFE8" strokeWidth="3" strokeLinecap="round" />
        <circle cx="42" cy="33" r="14" fill="#EC4899" fillOpacity="0.6" stroke="#FDF2F8" strokeWidth="3.2" />
        <circle cx="78" cy="33" r="14" fill="#EC4899" fillOpacity="0.6" stroke="#FDF2F8" strokeWidth="3.2" />
        <path d="M36 27l5-3M72 27l5-3" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'acc-visor') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M22 24c0-4 8-7 38-7s38 3 38 7v14c0 5-10 8-38 8s-38-3-38-8V24z" fill="#22D3EE" fillOpacity="0.45" stroke="#ECFEFF" strokeWidth="3" />
        <path d="M30 28h60" stroke="#A5F3FC" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="32" r="2.5" fill="#FFFFFF" />
        <circle cx="88" cy="32" r="2.5" fill="#FFFFFF" />
      </svg>
    );
  }

  // HEADGEAR
  if (id === 'hat-cap') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M30 40c0-15 13-25 30-25s30 10 30 25H30z" fill="#EFF6FF" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M56 15v25" stroke="#93C5FD" strokeWidth="2" />
        <path d="M26 40h66c6 0 11 4 11 7H55c-15 0-29-3-29-7z" fill="#BFDBFE" stroke="#FFFFFF" strokeWidth="2.2" />
        <circle cx="60" cy="13" r="3" fill="#FFFFFF" />
      </svg>
    );
  }
  if (id === 'hat-beanie') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <circle cx="60" cy="13" r="6" fill="#FFFFFF" />
        <path d="M34 40c0-14 11-23 26-23s26 9 26 23H34z" fill="#A7F3D0" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="30" y="37" width="60" height="12" rx="6" fill="#ECFDF5" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M44 37v12M60 37v12M76 37v12" stroke="#6EE7B7" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'hat-bow') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M55 32L31 19c-4-2-8 1-8 6v14c0 5 4 8 8 6l24-13z" fill="#FBCFE8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M65 32l24-13c4-2 8 1 8 6v14c0 5-4 8-8 6L65 32z" fill="#FBCFE8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="60" cy="32" r="7" fill="#FFFFFF" />
      </svg>
    );
  }
  if (id === 'hat-headband') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M34 46c0-18 11-30 26-30s26 12 26 30" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <path d="M38 44c2-15 11-24 22-24s20 9 22 24" stroke="#DDD6FE" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'hat-beret') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M58 14c1-3 4-4 6-2" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="60" cy="31" rx="31" ry="13" transform="rotate(-7 60 31)" fill="#FDA4AF" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="36" y="40" width="48" height="6" rx="3" fill="#FFF1F2" />
      </svg>
    );
  }
  if (id === 'hat-headphones') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M32 36v-6c0-14 12-20 28-20s28 6 28 20v6" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="24" y="31" width="13" height="20" rx="6" fill="#CCFBF1" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="83" y="31" width="13" height="20" rx="6" fill="#CCFBF1" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }
  if (id === 'hat-cat-ears') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M34 48c0-15 12-25 26-25s26 10 26 25" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M34 32l4-18 14 11" fill="#F5D0FE" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M86 32l-4-18-14 11" fill="#F5D0FE" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'hat-grad') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M60 14L24 27l36 13 36-13-36-13z" fill="#E0E7FF" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M39 34v11c0 4 10 8 21 8s21-4 21-8V34" fill="#C7D2FE" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M86 31v15" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        <circle cx="86" cy="48" r="3" fill="#FBBF24" />
      </svg>
    );
  }
  if (id === 'hat-crown') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M27 46l-4-24 19 12 18-19 18 19 19-12-4 24H27z" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="27" y="45" width="66" height="6" rx="2" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="60" cy="36" r="3" fill="#EF4444" />
        <circle cx="43" cy="39" r="2.5" fill="#3B82F6" />
        <circle cx="77" cy="39" r="2.5" fill="#3B82F6" />
      </svg>
    );
  }
  if (id === 'hat-halo') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <ellipse cx="60" cy="32" rx="31" ry="10" stroke="#FEF08A" strokeWidth="6" />
        <ellipse cx="60" cy="32" rx="31" ry="10" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    );
  }

  // FLAIR
  if (id === 'acc-scarf') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <rect x="34" y="18" width="52" height="14" rx="7" fill="#FFEDD5" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M44 32v20h13V32" fill="#FED7AA" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M64 32v16h12V32" fill="#FDBA74" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'acc-medal') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M42 10l12 22h12l12-22" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="60" cy="40" r="14" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M60 32l2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.7L60 32z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (id === 'acc-wings') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M55 36C44 20 27 14 18 17c4 8 10 13 18 15-7 1-13 4-15 8 8 3 17 4 24 1-3 3-6 7-5 11 7 0 13-4 15-16z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M65 36c11-16 28-22 37-19-4 8-10 13-18 15 7 1 13 4 15 8-8 3-17 4-24 1 3 3 6 7 5 11-7 0-13-4-15-16z" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    );
  }

  // BACKPACKS
  if (id === 'bag-daypack') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M50 15c0-4 20-4 20 0" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="38" y="16" width="44" height="38" rx="11" fill="#FEF3C7" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x="44" y="34" width="32" height="14" rx="5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
        <path d="M46 24h28" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'bag-explorer') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M50 14c0-4 20-4 20 0" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="36" y="16" width="48" height="39" rx="10" fill="#CCFBF1" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M36 28h48" stroke="#0F766E" strokeWidth="2.5" />
        <rect x="46" y="24" width="6" height="10" rx="2" fill="#FBBF24" />
        <rect x="68" y="24" width="6" height="10" rx="2" fill="#FBBF24" />
        <rect x="84" y="30" width="7" height="18" rx="3" fill="#99F6E4" stroke="#FFFFFF" strokeWidth="1.8" />
      </svg>
    );
  }
  if (id === 'bag-tech') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <path d="M50 14c0-4 20-4 20 0" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        <rect x="37" y="16" width="46" height="39" rx="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2.5" />
        <path d="M45 25v20M75 25v20" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="52" y="27" width="16" height="4" rx="2" fill="#22D3EE" />
      </svg>
    );
  }

  // VEHICLES & BIKES
  if (id === 'vehicle-skateboard') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <rect x="20" y="28" width="80" height="10" rx="5" fill="#FFF7ED" stroke="#FFFFFF" strokeWidth="2.2" transform="rotate(-6 60 33)" />
        <circle cx="34" cy="44" r="6" fill="#FDBA74" stroke="#FFFFFF" strokeWidth="2.2" />
        <circle cx="86" cy="39" r="6" fill="#FDBA74" stroke="#FFFFFF" strokeWidth="2.2" />
      </svg>
    );
  }
  if (id === 'vehicle-scooter') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <circle cx="32" cy="46" r="7" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="88" cy="46" r="7" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M36 46h42l-7-30h10" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M66 16h16" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'vehicle-bike') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <circle cx="32" cy="43" r="12" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="88" cy="43" r="12" stroke="#FFFFFF" strokeWidth="3" />
        <path d="M32 43l22-18h20l14 18M54 25l6 18h-28M74 25l-4-8h8M50 22h10" stroke="#D1FAE5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'vehicle-pro-bike') {
    return (
      <svg viewBox="0 0 120 64" className="w-28 h-16 drop-shadow-sm" fill="none">
        <circle cx="31" cy="43" r="12.5" stroke="#FEF08A" strokeWidth="3.5" />
        <circle cx="89" cy="43" r="12.5" stroke="#FEF08A" strokeWidth="3.5" />
        <path d="M31 43l25-20h21l12 20M56 23l4 20H31M77 23l-3-7h10c3 0 3 5 0 5M51 20h11" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return <Sparkles className="w-7 h-7 text-white" />;
};

export const EraShopModal: React.FC<EraShopModalProps> = ({
  isOpen,
  initialTab = 'shop',
  initialCategory = 'all',
  playerProfile,
  eraDollars = 0,
  ownedItems,
  isAdmin,
  studentCourse,
  lifeProfile,
  onAdoptPet,
  onEquipPet,
  onUpdateProfile,
  onBuyItem,
  onEquipItem,
  onSaveAndSync,
  onClose,
  onRewardGems
}) => {
  const resolveInitialDepartment = (): ShopDepartment => {
    if (initialCategory === 'pets') return 'pets';
    if (initialCategory === 'fish_bags' || initialCategory === 'bags') return 'bags';
    if (initialCategory === 'vehicles') return 'bikes';
    if (initialCategory === 'accessories') return 'accessories';
    if (initialTab === 'customizer' || initialCategory === 'clothes') return 'style';
    return 'accessories';
  };

  const [department, setDepartment] = useState<ShopDepartment>(resolveInitialDepartment());
  const [accFilter, setAccFilter] = useState<AccessoryFilter>('all');
  const [animMode, setAnimMode] = useState<'idle' | 'walk' | 'wave' | 'ride' | 'tpose'>('idle');
  const [camFocus, setCamFocus] = useState<'full' | 'face' | 'back'>('full');
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [studioThemeId, setStudioThemeId] = useState<string>('studio_white');

  // Live 3D Try-On State
  const [tryOn, setTryOn] = useState<TryOnState | null>(null);
  const [previewPetId, setPreviewPetId] = useState<PetSpeciesId | null>(null);
  const [petNameInput, setPetNameInput] = useState<string>(lifeProfile?.petName || 'Buddy');

  // Snapshot ID Card
  const captureFnRef = useRef<(() => string | null) | null>(null);
  const [snapshotDataUrl, setSnapshotDataUrl] = useState<string | null>(null);

  // Course-Matched Earn Dollars Quiz
  const resolvedShopCourse =
    resolveCanonicalEslCourse(studentCourse, playerProfile?.course, playerProfile?.cohort) || 'IELTS';
  const shopQuizQuestions = useMemo(() => {
    const matchedDecks = NATIVE_COURSE_DECKS.filter((d) => d.course === resolvedShopCourse);
    const deckQs = matchedDecks.flatMap((d) =>
      d.questions.map((q) => ({
        q: q.prompt,
        options: q.options,
        correct: q.correctIndex,
        explanation: q.explanation || `Correct answer: ${q.options[q.correctIndex] || ''}`
      }))
    );
    if (resolvedShopCourse === 'IELTS') {
      return [...IELTS_QUIZ_QUESTIONS, ...deckQs];
    }
    return deckQs.length > 0 ? deckQs : IELTS_QUIZ_QUESTIONS;
  }, [resolvedShopCourse]);

  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      const nextDept = resolveInitialDepartment();
      setDepartment(nextDept);
      setTryOn(null);
      setPreviewPetId(null);
      if (nextDept === 'accessories') setCamFocus('face');
      else if (nextDept === 'bags') setCamFocus('back');
      else setCamFocus('full');
      if (lifeProfile?.petName) setPetNameInput(lifeProfile.petName);
    }
  }, [isOpen, initialTab, initialCategory]);

  if (!isOpen) return null;

  const activeFishBag = resolveFishBagTier(ownedItems);
  const activePerks = resolveActiveCampusPerks(
    playerProfile,
    ownedItems,
    lifeProfile?.equippedPet || null
  );

  const effectiveProfile = tryOn ? { ...playerProfile, ...tryOn.previewOverrides } : playerProfile;
  const activePreview = normalizeCharacterOptions(effectiveProfile);
  const currentStudioTheme =
    STUDIO_THEMES.find((t) => t.id === studioThemeId) || STUDIO_THEMES[0];

  const displayedPetId: PetSpeciesId | null =
    previewPetId !== null ? previewPetId : lifeProfile?.equippedPet || null;

  const checkIsOwned = (item: EraShopItem) => {
    if ((item.dollarPrice ?? item.price) === 0) return true;
    if (ownedItems.includes(item.id)) return true;
    if (item.id === 'vehicle-bike' && ownedItems.includes('cruiser_bike')) return true;
    if (item.id === 'vehicle-skateboard' && ownedItems.includes('skateboard')) return true;
    if (item.id === 'vehicle-pro-bike' && ownedItems.includes('gold_bike')) return true;
    if (item.id === 'acc-shades' && ownedItems.includes('aviator_sun')) return true;
    if (item.id === 'hat-crown' && ownedItems.includes('gold_crown')) return true;
    if (item.id === 'hat-halo' && ownedItems.includes('angel_halo')) return true;
    if (item.id === 'hat-headphones' && ownedItems.includes('cat_headphones')) return true;
    if (item.id === 'acc-wings' && ownedItems.includes('angel_wings')) return true;
    if (item.id === 'fish-bag-medium' && ownedItems.includes('fish-bag-large')) return true;
    return false;
  };

  const checkIsEquipped = (item: EraShopItem) => {
    if (item.category === 'fish_bags') {
      return activeFishBag.tierId === item.applyValue;
    }
    const curVal = String((playerProfile as any)[item.applyKey] || 'none').toLowerCase();
    const targetVal = String(item.applyValue).toLowerCase();
    if (item.applyKey === 'accessoryType' && targetVal === 'aviator_shades' && curVal === 'shades') {
      return true;
    }
    return curVal === targetVal;
  };

  const applyCameraForItem = (item: EraShopItem) => {
    if (item.subCategory === 'eyewear' || item.subCategory === 'headgear') {
      setCamFocus('face');
      setAnimMode('idle');
    } else if (item.subCategory === 'backpack' || item.subCategory === 'flair') {
      setCamFocus(item.applyValue === 'medal' || item.applyValue === 'scarf' ? 'full' : 'back');
      setAnimMode('idle');
    } else if (item.category === 'vehicles') {
      setCamFocus('full');
      setAnimMode('ride');
    } else {
      setCamFocus('full');
      setAnimMode('idle');
    }
  };

  const handlePreviewItem = (item: EraShopItem) => {
    setPreviewPetId(null);
    applyCameraForItem(item);
    const overrides: Record<string, any> = {
      [item.applyKey]: item.applyValue,
      ...(item.extraUpdates || {})
    };
    setTryOn({ item, previewOverrides: overrides });
  };

  const handleBuyOrEquip = (item: EraShopItem) => {
    const owned = checkIsOwned(item);
    if (owned) {
      setTryOn(null);
      onEquipItem(item);
      if (item.category === 'vehicles') {
        const wasEquipped = checkIsEquipped(item);
        setAnimMode(wasEquipped ? 'idle' : 'ride');
      }
      return;
    }
    const cost = item.dollarPrice ?? item.price;
    if (!isAdmin && eraDollars < cost) {
      setShowQuizModal(true);
      setQuizSelected(null);
      return;
    }
    onBuyItem(item, 'dollars');
    setTryOn(null);
    if (item.category === 'vehicles') {
      setAnimMode('ride');
    }
  };

  const handleUnequipSlot = (slotKey: 'accessoryType' | 'hatType' | 'bagType' | 'vehicleType') => {
    setTryOn(null);
    const patch: Record<string, any> = { [slotKey]: 'none' };
    if (slotKey === 'accessoryType') patch.glassesStyle = 'None';
    if (slotKey === 'hatType') patch.hatStyle = 'none';
    if (slotKey === 'vehicleType') {
      patch.rideStyle = 'none';
      setAnimMode('idle');
    }
    onUpdateProfile({ ...playerProfile, ...patch });
  };

  const handleDepartmentChange = (dept: ShopDepartment) => {
    setDepartment(dept);
    setTryOn(null);
    if (dept === 'accessories') {
      setCamFocus('face');
      setAnimMode('idle');
    } else if (dept === 'bags') {
      setCamFocus('back');
      setAnimMode('idle');
    } else if (dept === 'bikes') {
      setCamFocus('full');
      setAnimMode(
        playerProfile?.vehicleType && playerProfile.vehicleType !== 'none' ? 'ride' : 'idle'
      );
    } else {
      setCamFocus('full');
      setAnimMode('idle');
    }
  };

  const currentGender: 'boy' | 'girl' =
    String(playerProfile?.gender || 'boy').toLowerCase() === 'female' ||
    String(playerProfile?.gender || 'boy').toLowerCase() === 'girl'
      ? 'girl'
      : 'boy';

  const handleSelectGender = (nextGender: 'boy' | 'girl') => {
    onUpdateProfile({
      ...playerProfile,
      gender: nextGender,
      clothingType: nextGender === 'girl' ? 'skirt_outfit' : 'uniform'
    });
  };

  const accessoryItems = ERASHOP_CATALOG.filter((item) => {
    if (item.category !== 'accessories') return false;
    if (accFilter === 'all') return true;
    return item.subCategory === accFilter;
  });
  const backpackItems = ERASHOP_CATALOG.filter((item) => item.category === 'bags');
  const bikeItems = ERASHOP_CATALOG.filter((item) => item.category === 'vehicles');

  const formatSlotLabel = (val?: string) => {
    if (!val || val === 'none' || val === 'None') return 'None';
    return val.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  };

  const tryOnCost = tryOn ? tryOn.item.dollarPrice ?? tryOn.item.price : 0;
  const tryOnOwned = tryOn ? checkIsOwned(tryOn.item) : false;
  const tryOnEquipped = tryOn ? checkIsEquipped(tryOn.item) : false;
  const canAffordTryOn = isAdmin || eraDollars >= tryOnCost;

  const departments: Array<{ id: ShopDepartment; label: string; icon: React.ReactNode }> = [
    { id: 'accessories', label: 'Accessories', icon: <Glasses className="w-4 h-4" /> },
    { id: 'bags', label: 'Bags', icon: <Backpack className="w-4 h-4" /> },
    { id: 'bikes', label: 'Bikes', icon: <Bike className="w-4 h-4" /> },
    { id: 'pets', label: 'Pets', icon: <PawPrint className="w-4 h-4" /> },
    { id: 'style', label: 'Style', icon: <Palette className="w-4 h-4" /> }
  ];

  const renderProductCard = (item: EraShopItem) => {
    const owned = checkIsOwned(item);
    const equipped = checkIsEquipped(item);
    const isTrying = tryOn?.item.id === item.id;
    const cost = item.dollarPrice ?? item.price;

    return (
      <div
        key={item.id}
        onClick={() => handlePreviewItem(item)}
        className={`group rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between bg-white hover:-translate-y-0.5 hover:shadow-md ${
          equipped
            ? 'border-emerald-500 ring-1 ring-emerald-500/30 shadow-xs'
            : isTrying
            ? 'border-pink-600 ring-1 ring-pink-600/30 shadow-sm'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="p-4 flex flex-col gap-3">
          <div
            className={`h-24 rounded-xl bg-gradient-to-br ${item.previewColor} relative overflow-hidden flex items-center justify-center px-3`}
          >
            <ShopItemArtwork item={item} />
            <div className="absolute top-2.5 right-2.5 text-[11px] font-bold text-white/95 tracking-wide drop-shadow-xs">
              {equipped ? 'EQUIPPED' : owned ? 'OWNED' : isTrying ? 'TRYING ON' : item.tierLabel}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {item.tierLabel || 'Gear'} · {item.perkLabel || item.badge}
            </div>
            <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.name}</h4>
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{item.desc}</p>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
            {owned ? (
              <span className="text-emerald-700 text-xs font-bold uppercase tracking-wide">
                {equipped ? 'Equipped' : 'Owned'}
              </span>
            ) : (
              <span>${cost}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {!owned && !isTrying && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreviewItem(item);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Try On
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleBuyOrEquip(item);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                equipped
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  : owned
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : isAdmin || eraDollars >= cost
                  ? 'bg-pink-600 hover:bg-pink-700 text-white'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {equipped
                ? 'Unequip'
                : owned
                ? 'Equip'
                : isAdmin || eraDollars >= cost
                ? `Buy · $${cost}`
                : 'Earn $'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-slate-50 w-full max-w-6xl h-[92vh] max-h-[860px] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* TOP STOREFRONT HEADER */}
        <header className="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-slate-900">ERA SHOP</h2>
                <span className="text-xs font-medium text-slate-400 hidden sm:inline">
                  · Official Campus Gear, Bags, Bikes &amp; Pets
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Try on any item live in 3D before buying — every piece appears on your character across campus.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Era Dollars
              </div>
              <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                ${eraDollars.toLocaleString()}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowQuizModal(true);
                setQuizSelected(null);
              }}
              className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Earn $5 Quiz</span>
            </button>
            <button
              type="button"
              onClick={onSaveAndSync}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Save &amp; Exit
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ERA SHOP"
              className="w-9 h-9 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* MAIN SPLIT CONTENT: LIVE 3D TRY-ON STUDIO (LEFT) + CATALOG (RIGHT) */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* LEFT: STICKY LIVE 3D TRY-ON STAGE */}
          <aside className="lg:w-[390px] xl:w-[410px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between overflow-y-auto">
            <div className="p-4 flex flex-col gap-3">
              <div
                className="relative w-full h-[270px] sm:h-[310px] lg:h-[360px] rounded-xl border border-slate-200 overflow-hidden"
                style={{ background: currentStudioTheme.bg }}
              >
                <EraVerseAvatar3D
                  id={playerProfile?.id}
                  name={playerProfile?.name}
                  fullName={playerProfile?.fullName}
                  cohort={playerProfile?.cohort}
                  gender={activePreview.gender}
                  skinTone={activePreview.skinTone}
                  hairColor={activePreview.hairColor}
                  eyeColor={activePreview.eyeColor}
                  shirtColor={effectiveProfile.shirtColor}
                  topColor={effectiveProfile.topColor || effectiveProfile.shirtColor}
                  pantsColor={effectiveProfile.pantsColor}
                  bottomColor={effectiveProfile.bottomColor || effectiveProfile.pantsColor}
                  hatType={effectiveProfile.hatType}
                  hatStyle={effectiveProfile.hatStyle || effectiveProfile.hatType}
                  accessoryType={effectiveProfile.accessoryType}
                  glassesStyle={effectiveProfile.glassesStyle}
                  bagType={effectiveProfile.bagType}
                  vehicleType={effectiveProfile.vehicleType}
                  rideStyle={effectiveProfile.rideStyle || effectiveProfile.vehicleType}
                  bikeColor={activePreview.bikeColor}
                  previewPet={displayedPetId}
                  previewPetName={
                    displayedPetId
                      ? petNameInput.trim() ||
                        COMPANION_PETS.find((p) => p.id === displayedPetId)?.name
                      : undefined
                  }
                  animationMode={animMode}
                  cameraFocus={camFocus}
                  autoSpin={autoSpin}
                  studioTheme={studioThemeId}
                  className="w-full h-full"
                  onSnapshotReady={(fn) => {
                    captureFnRef.current = fn;
                  }}
                />

                <div className="absolute top-3 left-3 flex items-center bg-white/90 backdrop-blur-xs border border-slate-200 rounded-lg p-0.5 text-[11px] font-bold text-slate-700">
                  {(['full', 'face', 'back'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setCamFocus(mode)}
                      className={`px-2 py-1 rounded-md capitalize transition-colors cursor-pointer ${
                        camFocus === mode
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoSpin((s) => !s)}
                    title="Toggle 360° Turntable"
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      autoSpin
                        ? 'bg-pink-600 border-pink-600 text-white'
                        : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const img = captureFnRef.current?.();
                      if (img) setSnapshotDataUrl(img);
                    }}
                    title="Save 3D Student ID Photo"
                    className="w-8 h-8 rounded-lg bg-white/90 border border-slate-200 hover:bg-white text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[11px] font-semibold text-slate-600 pointer-events-none">
                  <span className="bg-white/85 backdrop-blur-xs px-2 py-0.5 rounded-md border border-slate-200/80">
                    Drag to rotate 360°
                  </span>
                  {tryOn && (
                    <span className="bg-pink-600 text-white px-2.5 py-0.5 rounded-md font-bold">
                      Live Try-On: {tryOn.item.name}
                    </span>
                  )}
                </div>
              </div>

              {/* Character Gender Switcher — updates 3D try-on model & campus character */}
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Character
                </span>
                <div className="grid grid-cols-2 gap-1 bg-slate-200/70 p-0.5 rounded-lg">
                  {(
                    [
                      { id: 'boy', label: 'Boy' },
                      { id: 'girl', label: 'Girl' }
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleSelectGender(g.id)}
                      className={`px-3.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        currentGender === g.id
                          ? 'bg-pink-600 text-white shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {tryOn && (
                <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-pink-300">
                        {tryOn.item.tierLabel || 'ERA SHOP'} · {tryOn.item.perkLabel || tryOn.item.badge}
                      </div>
                      <div className="text-sm font-bold text-white">{tryOn.item.name}</div>
                    </div>
                    <div className="text-base font-extrabold text-emerald-400 tabular-nums">
                      {tryOnOwned ? 'Owned' : `$${tryOnCost}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBuyOrEquip(tryOn.item)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        tryOnOwned
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                          : canAffordTryOn
                          ? 'bg-pink-600 hover:bg-pink-500 text-white'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {tryOnEquipped
                        ? 'Unequip Item'
                        : tryOnOwned
                        ? 'Equip Now'
                        : canAffordTryOn
                        ? `Buy & Equip · $${tryOnCost}`
                        : `Need $${tryOnCost - eraDollars} More · Take Quiz`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTryOn(null)}
                      className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Active Loadout & Perks Summary */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Equipped Loadout &amp; Active Perks
                  </span>
                </div>
                <div className="text-xs font-bold text-emerald-700 tabular-nums">
                  {activePerks.activeSummary.join(' · ')}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(
                    [
                      { key: 'accessoryType', label: 'Eyewear', value: playerProfile?.accessoryType },
                      { key: 'hatType', label: 'Headgear', value: playerProfile?.hatType },
                      { key: 'bagType', label: 'Bag / Back', value: playerProfile?.bagType },
                      { key: 'vehicleType', label: 'Ride', value: playerProfile?.vehicleType }
                    ] as const
                  ).map((slot) => {
                    const hasItem = Boolean(slot.value && slot.value !== 'none' && slot.value !== 'None');
                    return (
                      <div
                        key={slot.key}
                        className="flex items-center justify-between gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                            {slot.label}
                          </div>
                          <div className="text-xs font-bold text-slate-800 truncate">
                            {formatSlotLabel(slot.value)}
                          </div>
                        </div>
                        {hasItem && (
                          <button
                            type="button"
                            onClick={() => handleUnequipSlot(slot.key)}
                            className="text-[10px] font-bold text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                            title={`Remove ${slot.label}`}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mr-2">
                      Companion Pet
                    </span>
                    <span className="font-bold text-slate-800">
                      {lifeProfile?.equippedPet
                        ? `${PET_EMOJI[lifeProfile.equippedPet]} ${
                            lifeProfile.petName ||
                            COMPANION_PETS.find((p) => p.id === lifeProfile.equippedPet)?.name
                          }`
                        : 'None — Adopt in Pets Tab'}
                    </span>
                  </div>
                  {lifeProfile?.equippedPet && onEquipPet && (
                    <button
                      type="button"
                      onClick={() => onEquipPet(null, petNameInput)}
                      className="text-[10px] font-bold text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      Rest
                    </button>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT: 5-DEPARTMENT CATALOG BROWSER */}
          <main className="flex-1 min-w-0 flex flex-col overflow-hidden bg-slate-50">
            <nav className="bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center gap-1 overflow-x-auto shrink-0">
              {departments.map((dept) => {
                const active = department === dept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => handleDepartmentChange(dept.id)}
                    className={`px-4 py-3.5 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-pink-600 text-pink-600'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {dept.icon}
                    <span>{dept.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* DEPARTMENT 1: ACCESSORIES */}
              {department === 'accessories' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Wearable 3D Accessories
                      </h3>
                      <p className="text-xs text-slate-500">
                        Every student starts clean. Purchase glasses, sunglasses, headgear, or flair to wear them on campus.
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'eyewear', label: 'Eyewear' },
                          { id: 'headgear', label: 'Headgear' },
                          { id: 'flair', label: 'Flair & Wings' }
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setAccFilter(f.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                            accFilter === f.id
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {accessoryItems.map(renderProductCard)}
                  </div>
                </div>
              )}

              {/* DEPARTMENT 2: BAGS */}
              {department === 'bags' && (
                <div className="space-y-7">
                  <section className="space-y-3.5">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Wearable 3D School &amp; Explorer Backpacks
                      </h3>
                      <p className="text-xs text-slate-500">
                        Visibly worn on your back across EraVerse — each tier unlocks real Campus XP and Era Dollar bonuses.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {backpackItems.map(renderProductCard)}
                    </div>
                  </section>

                  <section className="space-y-3.5 pt-4 border-t border-slate-200">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          Ocean Fishing Bag Capacity
                        </h3>
                        <p className="text-xs text-slate-500">
                          Carry more fish per coastal voyage before selling at the Port Fish Market.
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 tabular-nums">
                        Current Max: {activeFishBag.capacity} Fish
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {FISH_BAG_SHOP_UPGRADES.map((bag) => {
                        const isStarter = bag.tierId === 'starter';
                        const isOwned =
                          isStarter ||
                          ownedItems.includes(bag.id) ||
                          (bag.tierId === 'medium' && ownedItems.includes('fish-bag-large'));
                        const isActiveTier = activeFishBag.tierId === bag.tierId;

                        return (
                          <div
                            key={bag.id}
                            className={`p-4 rounded-2xl border bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                              isActiveTier
                                ? 'border-emerald-500 ring-1 ring-emerald-500/20'
                                : 'border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="w-14 h-14 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                                <FishBagArtwork tierId={bag.tierId} className="w-11 h-11" />
                              </div>
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                  {bag.tierLabel} · {bag.badge}
                                </div>
                                <h4 className="text-sm font-bold text-slate-900">{bag.name}</h4>
                                <p className="text-xs text-slate-500 mt-0.5">{bag.desc}</p>
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center justify-end">
                              {isOwned ? (
                                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                                  <Check className="w-4 h-4" />
                                  <span>{isActiveTier ? 'Active Tier' : 'Unlocked'}</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!isAdmin && eraDollars < bag.dollarPrice) {
                                      setShowQuizModal(true);
                                      setQuizSelected(null);
                                      return;
                                    }
                                    onBuyItem(
                                      {
                                        id: bag.id,
                                        name: `${bag.name} (${bag.capacity} Fish)`,
                                        category: 'fish_bags',
                                        price: bag.dollarPrice,
                                        dollarPrice: bag.dollarPrice,
                                        badge: bag.badge,
                                        desc: bag.desc,
                                        previewColor: 'from-sky-500 to-emerald-600',
                                        applyKey: 'fishBagTier',
                                        applyValue: bag.tierId
                                      },
                                      'dollars'
                                    );
                                  }}
                                  className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold cursor-pointer tabular-nums whitespace-nowrap"
                                >
                                  Upgrade · ${bag.dollarPrice}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}

              {/* DEPARTMENT 3: BIKES & RIDES */}
              {department === 'bikes' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Campus Bikes &amp; Rides
                    </h3>
                    <p className="text-xs text-slate-500">
                      Upgrade your campus travel speed with tiered skateboards, scooters, and bicycles. Click any ride to test it in 3D.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {bikeItems.map(renderProductCard)}
                  </div>
                </div>
              )}

              {/* DEPARTMENT 4: PETS */}
              {department === 'pets' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Companion Pets</h3>
                      <p className="text-xs text-slate-500">
                        Adopt a 3D companion that walks or flies beside you on campus and grants real passive bonuses.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="erashop-pet-name"
                        className="text-xs font-semibold text-slate-500 whitespace-nowrap"
                      >
                        Pet Name
                      </label>
                      <input
                        id="erashop-pet-name"
                        type="text"
                        maxLength={18}
                        value={petNameInput}
                        onChange={(e) => setPetNameInput(e.target.value)}
                        placeholder="Buddy"
                        className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-pink-500"
                      />
                      {lifeProfile?.equippedPet && onEquipPet && (
                        <button
                          type="button"
                          onClick={() => onEquipPet(lifeProfile.equippedPet, petNameInput)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                        >
                          Save Name
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {COMPANION_PETS.map((pet) => {
                      const owned = Boolean(lifeProfile?.ownedPets?.includes(pet.id));
                      const equipped = lifeProfile?.equippedPet === pet.id;
                      const streak = lifeProfile?.questStreak ?? 0;
                      const freeByStreak = Boolean(pet.streakUnlock && streak >= pet.streakUnlock);
                      const isPreviewing = previewPetId === pet.id;
                      const canAfford = isAdmin || freeByStreak || eraDollars >= pet.priceDollars;

                      return (
                        <div
                          key={pet.id}
                          onClick={() => {
                            setTryOn(null);
                            setPreviewPetId(pet.id);
                            setCamFocus('full');
                            setAnimMode('idle');
                          }}
                          className={`rounded-2xl border bg-white transition-all cursor-pointer flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md ${
                            equipped
                              ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                              : isPreviewing
                              ? 'border-pink-600 ring-1 ring-pink-600/30'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="p-4 flex items-start gap-3.5">
                            <div
                              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0 border"
                              style={{
                                backgroundColor: `${pet.accentHex}18`,
                                borderColor: `${pet.accentHex}40`
                              }}
                            >
                              {PET_EMOJI[pet.id]}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                {pet.tierLabel} · {pet.perkLabel}
                              </div>
                              <h4 className="text-sm font-bold text-slate-900">{pet.name}</h4>
                              <p className="text-xs text-slate-500 leading-relaxed">{pet.tagline}</p>
                            </div>
                          </div>

                          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2">
                            <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                              {owned ? (
                                <span className="text-emerald-700 text-xs font-bold uppercase tracking-wide">
                                  {equipped ? 'Active Companion' : 'Adopted'}
                                </span>
                              ) : freeByStreak ? (
                                <span className="text-emerald-700 text-xs font-bold">
                                  Free ({pet.streakUnlock}d Streak)
                                </span>
                              ) : (
                                <span>${pet.priceDollars}</span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {!isPreviewing && !equipped && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTryOn(null);
                                    setPreviewPetId(pet.id);
                                    setCamFocus('full');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                                >
                                  Preview 3D
                                </button>
                              )}
                              {owned ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEquipPet?.(equipped ? null : pet.id, petNameInput);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                    equipped
                                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                                  }`}
                                >
                                  {equipped ? 'Rest' : 'Follow Me'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!canAfford) {
                                      setShowQuizModal(true);
                                      setQuizSelected(null);
                                      return;
                                    }
                                    onAdoptPet?.(pet.id, petNameInput);
                                    setPreviewPetId(null);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                    canAfford
                                      ? 'bg-pink-600 hover:bg-pink-700 text-white'
                                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {freeByStreak
                                    ? 'Claim Free'
                                    : canAfford
                                    ? `Adopt · $${pet.priceDollars}`
                                    : 'Earn $'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* DEPARTMENT 5: CLEAN STYLE & UNIFORM COLORS */}
              {department === 'style' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Uniform Colors &amp; Hair Style
                    </h3>
                    <p className="text-xs text-slate-500">
                      Customize your hair color, eye color, and clean academy uniform accents for free. Gear &amp; accessories are unlocked in the other tabs.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Student Model
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 max-w-sm">
                      {(
                        [
                          { id: 'boy', label: 'Boy Uniform' },
                          { id: 'girl', label: 'Girl Uniform' }
                        ] as const
                      ).map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleSelectGender(g.id)}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            currentGender === g.id
                              ? 'border-pink-600 bg-pink-50 text-pink-700'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Hair Color
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {HAIR_COLORS.map((hc) => {
                        const active =
                          (playerProfile?.hairColor || '').toLowerCase() === hc.hex.toLowerCase();
                        return (
                          <button
                            key={hc.id}
                            type="button"
                            onClick={() => onUpdateProfile({ ...playerProfile, hairColor: hc.hex })}
                            title={hc.name}
                            className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                              active
                                ? 'border-pink-600 scale-110 ring-2 ring-pink-200'
                                : 'border-slate-200 hover:scale-105'
                            }`}
                            style={{ backgroundColor: hc.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Tie / Bow / Crest Accent
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {CLOTHING_PALETTE.slice(0, 12).map((col) => {
                          const active =
                            (playerProfile?.shirtColor || '').toLowerCase() === col.toLowerCase();
                          return (
                            <button
                              key={`accent-${col}`}
                              type="button"
                              onClick={() =>
                                onUpdateProfile({
                                  ...playerProfile,
                                  shirtColor: col,
                                  topColor: col
                                })
                              }
                              className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                                active ? 'border-slate-900 scale-110' : 'border-slate-200'
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Trousers / Skirt Color
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {CLOTHING_PALETTE.slice(0, 12).map((col) => {
                          const active =
                            (playerProfile?.pantsColor || '').toLowerCase() === col.toLowerCase();
                          return (
                            <button
                              key={`bottom-${col}`}
                              type="button"
                              onClick={() =>
                                onUpdateProfile({
                                  ...playerProfile,
                                  pantsColor: col,
                                  bottomColor: col
                                })
                              }
                              className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                                active ? 'border-slate-900 scale-110' : 'border-slate-200'
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Eye Color
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {EYE_COLORS.map((ec) => (
                          <button
                            key={ec.id}
                            type="button"
                            onClick={() => onUpdateProfile({ ...playerProfile, eyeColor: ec.hex })}
                            title={ec.name}
                            className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                              (playerProfile?.eyeColor || '').toLowerCase() === ec.hex.toLowerCase()
                                ? 'border-pink-600 scale-110'
                                : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: ec.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Preview Backdrop
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {STUDIO_THEMES.slice(0, 5).map((th) => (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => setStudioThemeId(th.id)}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                              studioThemeId === th.id
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {th.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* SUB-MODAL A: 3D STUDENT ID SNAPSHOT */}
      {snapshotDataUrl && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                ERA SHOP · 3D Student Snapshot
              </span>
              <button
                type="button"
                onClick={() => setSnapshotDataUrl(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-3">
              <img
                src={snapshotDataUrl}
                alt="3D Avatar Snapshot"
                className="w-full h-72 object-contain mx-auto"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSnapshotDataUrl(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <a
                href={snapshotDataUrl}
                download={`${playerProfile?.name || 'student'}-erashop-3d.png`}
                className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL B: COURSE-MATCHED EARN ERA DOLLARS QUIZ */}
      {showQuizModal && (() => {
        const activeQuizItem = shopQuizQuestions[quizIndex % shopQuizQuestions.length];
        return (
          <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  {resolvedShopCourse} Booster Quiz · +$5 Era Dollars
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-base font-bold text-slate-900">{activeQuizItem.q}</h3>

              <div className="grid grid-cols-1 gap-2">
                {activeQuizItem.options.map((opt, idx) => {
                  const isCorrect = idx === activeQuizItem.correct;
                  const isChosen = quizSelected === idx;
                  return (
                    <button
                      key={`${opt}-${idx}`}
                      type="button"
                      disabled={quizSelected !== null}
                      onClick={() => {
                        setQuizSelected(idx);
                        if (isCorrect && onRewardGems) {
                          onRewardGems(0, 5, `Correct ${resolvedShopCourse} Booster Quiz Answer!`);
                        }
                      }}
                      className={`p-3.5 rounded-xl border text-left font-semibold text-xs transition-all cursor-pointer flex items-center justify-between ${
                        quizSelected === null
                          ? 'border-slate-200 hover:border-slate-900 bg-slate-50'
                          : isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : isChosen
                          ? 'border-rose-500 bg-rose-50 text-rose-950'
                          : 'border-slate-200 opacity-60'
                      }`}
                    >
                      <span>{opt}</span>
                      {quizSelected !== null && isCorrect && (
                        <span className="text-emerald-700 font-bold tabular-nums">+$5</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && (
                <div className="p-3.5 rounded-xl bg-slate-100 text-xs text-slate-700 space-y-2.5">
                  <p className="font-semibold">{activeQuizItem.explanation}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIndex((prev) => (prev + 1) % shopQuizQuestions.length);
                        setQuizSelected(null);
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                    >
                      Next Question
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
