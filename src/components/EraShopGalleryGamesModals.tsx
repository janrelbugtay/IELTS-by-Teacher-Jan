import React, { useState, useRef } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Check,
  Lock,
  Image as ImageIcon,
  Play,
  Film,
  Gamepad2,
  Trophy,
  X,
  Bike,
  Shirt,
  Crown,
  User,
  Zap,
  ArrowRight,
  RotateCcw,
  Star,
  Camera,
  Download,
  Eye,
  Palette,
  Award,
  RefreshCw,
  Sliders,
  Scissors,
  Glasses,
  Dices
} from 'lucide-react';
import { EraVerseAvatar3D } from './EraVerseAvatar3D';
import { EraGamesHub } from './EraGamesHub';
import { NATIVE_COURSE_DECKS } from '../data/eraGamesCourseDecks';
import { resolveCanonicalEslCourse } from '../lib/hamsterSync';
import {
  SKIN_TONES,
  FACE_SHAPES,
  EAR_STYLES,
  EYE_SHAPES,
  EYE_COLORS,
  EYEBROW_STYLES,
  NOSE_SHAPES,
  MOUTH_STYLES,
  SKIN_DETAILS,
  HAIR_COLORS,
  HAIRSTYLES,
  TOP_STYLES,
  JACKET_STYLES,
  BOTTOM_STYLES,
  BELT_STYLES,
  SHOE_STYLES,
  HEADGEAR_ITEMS,
  ACCESSORY_ITEMS,
  VEHICLE_ITEMS,
  CLOTHING_PALETTE,
  STUDIO_THEMES,
  IELTS_QUIZ_QUESTIONS,
  normalizeCharacterOptions,
  type RealisticCharacterOptions
} from '../utils/realisticCharacterBuilder';

import { FishBagArtwork, resolveFishBagTier } from './EraFishingClubModal';

export interface EraShopItem {
  id: string;
  name: string;
  category: 'vehicles' | 'clothes' | 'belts' | 'accessories' | 'hair' | 'headgear' | 'fish_bags';
  price: number;
  dollarPrice?: number;
  badge: string;
  desc: string;
  previewColor: string;
  applyKey: string;
  applyValue: string;
  shirtColorOverride?: string;
  pantsColorOverride?: string;
  extraUpdates?: Record<string, any>;
}

export const ERASHOP_CATALOG: EraShopItem[] = [
  // VEHICLES (BIKE & SKATEBOARD)
  {
    id: 'vehicle-bike',
    name: 'City Cruiser Bicycle',
    category: 'vehicles',
    price: 150,
    dollarPrice: 55,
    badge: '+65% Campus Speed',
    desc: 'Ride a 3D cruiser bicycle with spoked wheels & basket across EraVerse!',
    previewColor: 'from-emerald-500 to-teal-600',
    applyKey: 'vehicleType',
    applyValue: 'bike',
    extraUpdates: { rideStyle: 'cruiser_bike' }
  },
  {
    id: 'vehicle-skateboard',
    name: 'Pro Street Skateboard',
    category: 'vehicles',
    price: 110,
    dollarPrice: 40,
    badge: '+45% Campus Speed',
    desc: 'Cruise smoothly around EraVerse on a custom 3D pro street skateboard!',
    previewColor: 'from-rose-500 to-orange-500',
    applyKey: 'vehicleType',
    applyValue: 'skateboard',
    extraUpdates: { rideStyle: 'skateboard' }
  },
  // BELTS & WAIST GEAR
  {
    id: 'belt-gold',
    name: 'Golden Championship Belt',
    category: 'belts',
    price: 85,
    dollarPrice: 30,
    badge: 'Band 9.0 Champion',
    desc: 'Gleaming 3D gold championship belt with a jewel buckle around your waist.',
    previewColor: 'from-amber-400 to-yellow-600',
    applyKey: 'beltType',
    applyValue: 'gold_belt',
    extraUpdates: { beltStyle: 'Belt_Gold' }
  },
  {
    id: 'belt-cyber',
    name: 'Clean White Sport Belt',
    category: 'belts',
    price: 50,
    dollarPrice: 18,
    badge: 'Sport Style',
    desc: 'Crisp white sport belt with polished chrome buckle.',
    previewColor: 'from-cyan-500 to-blue-600',
    applyKey: 'beltType',
    applyValue: 'cyber_belt',
    extraUpdates: { beltStyle: 'Belt_White' }
  },
  {
    id: 'belt-leather',
    name: 'Classic Academy Leather Belt',
    category: 'belts',
    price: 40,
    dollarPrice: 15,
    badge: 'Classic Style',
    desc: 'Rich vintage leather belt with a polished brass buckle.',
    previewColor: 'from-amber-700 to-stone-800',
    applyKey: 'beltType',
    applyValue: 'leather_belt',
    extraUpdates: { beltStyle: 'Belt_Brown' }
  },
  // CLOTHES & OUTFITS
  {
    id: 'clothes-cyber',
    name: 'Neon Techwear Jacket',
    category: 'clothes',
    price: 95,
    dollarPrice: 45,
    badge: 'LED Collar',
    desc: 'High-tech jacket with an illuminated neon cyan collar.',
    previewColor: 'from-indigo-600 to-cyan-500',
    applyKey: 'clothingType',
    applyValue: 'cyber_jacket',
    shirtColorOverride: '#0284c7',
    extraUpdates: { jacketStyle: 'cyber_jacket', jacketPrimary: '#0F172A', jacketSecondary: '#22D3EE' }
  },
  {
    id: 'clothes-royal',
    name: 'Prep Crest Blazer',
    category: 'clothes',
    price: 90,
    dollarPrice: 42,
    badge: 'VIP Outfit',
    desc: 'Tailored academy blazer with gold lapel trim for top IELTS scholars.',
    previewColor: 'from-red-600 to-amber-600',
    applyKey: 'clothingType',
    applyValue: 'royal_suit',
    shirtColorOverride: '#dc2626',
    extraUpdates: { topStyle: 'oxford_shirt', jacketStyle: 'school_blazer' }
  },
  {
    id: 'clothes-skirt',
    name: 'Floral Mandarin Top & Pleated Skirt',
    category: 'clothes',
    price: 75,
    dollarPrice: 38,
    badge: 'Ref #3 Set',
    desc: 'Sky-blue daisy Mandarin top & white pleated skater skirt.',
    previewColor: 'from-pink-500 to-purple-600',
    applyKey: 'clothingType',
    applyValue: 'skirt_outfit',
    shirtColorOverride: '#38BDF8',
    pantsColorOverride: '#FFFFFF',
    extraUpdates: { topStyle: 'qipao_daisy', bottomStyle: 'pleated_skirt', shoeStyle: 'mary_janes' }
  },
  {
    id: 'clothes-hoodie',
    name: 'Layered Zip Hoodie Vest',
    category: 'clothes',
    price: 65,
    dollarPrice: 32,
    badge: 'Ref #4 Set',
    desc: 'Sleeveless zip hoodie vest worn over a graphic crewneck tee.',
    previewColor: 'from-violet-600 to-purple-700',
    applyKey: 'clothingType',
    applyValue: 'hoodie',
    shirtColorOverride: '#F97316',
    extraUpdates: { topStyle: 'casual_tee', jacketStyle: 'hoodie_vest' }
  },
  // ACCESSORIES & HEADGEAR
  {
    id: 'acc-wings',
    name: 'Feathered Valkyrie Wings',
    category: 'accessories',
    price: 130,
    dollarPrice: 60,
    badge: 'Legendary Backwear',
    desc: 'Luminous 3D feathered wings worn on your back across EraVerse!',
    previewColor: 'from-sky-400 to-indigo-500',
    applyKey: 'accessoryType',
    applyValue: 'wings'
  },
  {
    id: 'acc-visor',
    name: 'Holographic Cyber Visor',
    category: 'accessories',
    price: 75,
    dollarPrice: 28,
    badge: 'Animated Glow',
    desc: 'Glowing electric cyan futuristic visor eyewear.',
    previewColor: 'from-cyan-400 to-blue-700',
    applyKey: 'accessoryType',
    applyValue: 'cyber_visor'
  },
  {
    id: 'hat-halo',
    name: 'Radiant Floating Halo',
    category: 'accessories',
    price: 110,
    dollarPrice: 52,
    badge: 'Mythic Headgear',
    desc: 'Floating golden ring of light hovering above your character’s head.',
    previewColor: 'from-yellow-400 to-amber-500',
    applyKey: 'hatType',
    applyValue: 'halo',
    extraUpdates: { hatStyle: 'angel_halo' }
  },
  {
    id: 'hat-crown',
    name: 'Royal Champion Crown',
    category: 'accessories',
    price: 80,
    dollarPrice: 36,
    badge: 'Royal Crown',
    desc: 'Solid gold royal crown worn by leaderboard champions.',
    previewColor: 'from-amber-500 to-orange-600',
    applyKey: 'hatType',
    applyValue: 'crown',
    extraUpdates: { hatStyle: 'gold_crown' }
  },
  {
    id: 'hat-headphones',
    name: 'Neon Cat-Ear Headphones',
    category: 'accessories',
    price: 55,
    dollarPrice: 24,
    badge: 'Audio Pro',
    desc: 'Over-ear studio headphones with glowing neon cat ears.',
    previewColor: 'from-teal-500 to-cyan-600',
    applyKey: 'hatType',
    applyValue: 'headphones',
    extraUpdates: { hatStyle: 'cat_headphones' }
  },
  {
    id: 'acc-shades',
    name: 'Gold Aviator Shades',
    category: 'accessories',
    price: 45,
    dollarPrice: 18,
    badge: 'Cool Look',
    desc: 'Sleek dark obsidian lenses in thin gold frames.',
    previewColor: 'from-slate-700 to-slate-900',
    applyKey: 'accessoryType',
    applyValue: 'shades'
  },
  // FISHING BAGS (CAPACITY UPGRADES FOR BEACH & ISLAND FISHING)
  {
    id: 'fish-bag-medium',
    name: 'Medium Fish Bag (25 Fish)',
    category: 'fish_bags',
    price: 35,
    dollarPrice: 35,
    badge: '25 Fish Capacity',
    desc: 'Upgrades your Fish Bag from 10 fish to 25 fish so you can catch more fish before visiting the Fish Market!',
    previewColor: 'from-sky-500 to-blue-600',
    applyKey: 'fishBagTier',
    applyValue: 'medium'
  },
  {
    id: 'fish-bag-large',
    name: 'Large Fish Bag (50 Fish)',
    category: 'fish_bags',
    price: 75,
    dollarPrice: 75,
    badge: '50 Fish Capacity',
    desc: 'Master Angler Fish Bag holding up to 50 caught fish across Normal Beach, Coral Cove, Emerald Atoll & Golden Reef!',
    previewColor: 'from-amber-400 to-orange-500',
    applyKey: 'fishBagTier',
    applyValue: 'large'
  }
];

export const FISH_BAG_SHOP_UPGRADES: Array<{
  id: 'fish-bag-starter' | 'fish-bag-medium' | 'fish-bag-large';
  tierId: 'starter' | 'medium' | 'large';
  name: string;
  capacity: number;
  dollarPrice: number;
  badge: string;
  desc: string;
}> = [
  {
    id: 'fish-bag-starter',
    tierId: 'starter',
    name: 'Starter Fish Bag',
    capacity: 10,
    dollarPrice: 0,
    badge: '10 Fish Max • Default',
    desc: 'Included for all students. Carries up to 10 fish before you must sell your catch at the Port Fish Market.'
  },
  {
    id: 'fish-bag-medium',
    tierId: 'medium',
    name: 'Medium Fish Bag',
    capacity: 25,
    dollarPrice: 35,
    badge: '25 Fish Max • +15 Slots',
    desc: 'Upgrade your Fish Bag to carry up to 25 fish at once — ideal for Coral Cove & Emerald Atoll trips!'
  },
  {
    id: 'fish-bag-large',
    tierId: 'large',
    name: 'Large Fish Bag',
    capacity: 50,
    dollarPrice: 75,
    badge: '50 Fish Max • Master Angler',
    desc: 'Pro island fishing creel that holds up to 50 fish at a time for high-value Golden Reef expeditions!'
  }
];

// Exact "Life at Kỷ Nguyên Era" photos & "Videos" from Home.tsx
export const ERA_GALLERY_PHOTOS = [
  {
    url: 'https://lh3.googleusercontent.com/d/1-fCPfoRG-EUkT3DqIXhzFHJxQ-QmTM_7',
    title: 'Life at Kỷ Nguyên Era — Moment 1',
    caption: 'A vibrant community of learners achieving their dreams together.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1VetrKou8pNQKGBd-iGHZMlwqALwlRBGG',
    title: 'Life at Kỷ Nguyên Era — Moment 2',
    caption: 'Interactive classroom activities and collaborative English practice.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1_3lzGwmEDN56unEeW6S_DGe2vddHiWpV',
    title: 'Life at Kỷ Nguyên Era — Moment 3',
    caption: 'Building confidence and friendships across every Cambridge & IELTS level.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1gucSgi-fzlN-TDFWMI59HGPXFx7uyGaf',
    title: 'Life at Kỷ Nguyên Era — Moment 4',
    caption: 'Celebrating academic milestones and student achievements.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1iwvqSUapjg5QL4kLlmTSCgv-70aBZc3v',
    title: 'Life at Kỷ Nguyên Era — Moment 5',
    caption: 'Engaging lessons led by dedicated, certified teachers.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1s-QjIXsvF695O5rz2HrgMSwhw5H0QEFn',
    title: 'Life at Kỷ Nguyên Era — Moment 6',
    caption: 'Hands-on teamwork and joyful learning moments at Kỷ Nguyên Era.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1tOj4WMEFtk634gq18dgylYb5gj_jxK0q',
    title: 'Life at Kỷ Nguyên Era — Moment 7',
    caption: 'Students practicing real-world communication with enthusiasm.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1MCsDCEvuik-2gvgKPMXmxkh-nnCzaMG6',
    title: 'Life at Kỷ Nguyên Era — Moment 8',
    caption: 'Modern learning spaces designed for student success.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1kefJhlEcA1KG5B8MJt40EsjOFBH2yX1I',
    title: 'Life at Kỷ Nguyên Era — Moment 9',
    caption: 'Unforgettable memories with our Kỷ Nguyên Era family.'
  }
];

export const ERA_GALLERY_VIDEOS = [
  { id: '1m3tRXayFhFQGk7P4TgtK0Vc1kwNvk6-V', title: 'Life at Kỷ Nguyên Era — Highlight Video 1' },
  { id: '1ec3Ee5VTwWkep1L4-strCnOx3evHoE0e', title: 'Life at Kỷ Nguyên Era — Highlight Video 2' },
  { id: '1G39tMBVChShT-bU52uwjHqZV7NYwduhr', title: 'Life at Kỷ Nguyên Era — Highlight Video 3' },
  { id: '1jmkstraxzjwScvee4npqHGiRJOHp1DzA', title: 'Life at Kỷ Nguyên Era — Highlight Video 4' },
  { id: '1UV_enof7q1KvsshgHkSE1ly5qOZKSLBc', title: 'Life at Kỷ Nguyên Era — Highlight Video 5' },
  { id: '1nlYKmV4DLV3xIqRTSYM_AOvvj9ig_qBJ', title: 'Life at Kỷ Nguyên Era — Highlight Video 6' }
];

// ============================================================================
// VISUAL GARMENT & ITEM ILLUSTRATION THUMBNAILS FOR WARDROBE CARDS
// ============================================================================
const WardrobeItemVisualPreview: React.FC<{
  itemId: string;
  category: 'hair' | 'tops' | 'jackets' | 'bottoms' | 'belts' | 'shoes' | 'headgear' | 'props' | 'bikes';
  primaryColor?: string;
  secondaryColor?: string;
}> = ({ itemId, category, primaryColor, secondaryColor }) => {
  const renderArtwork = () => {
    // 1. INNER TOPS (INCLUDING FLORAL MANDARIN TOP REF #3)
    if (category === 'tops') {
      if (itemId === 'qipao_daisy') {
        const bg = primaryColor || '#38BDF8';
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            {/* Garment Silhouette - Sky-Blue Mandarin Top */}
            <path
              d="M36 18 L47 14 Q60 17 73 14 L84 18 L104 34 L94 49 L82 41 L82 88 Q60 91 38 88 L38 41 L26 49 L16 34 Z"
              fill={bg}
              stroke="#0284C7"
              strokeWidth="2.2"
            />
            {/* Standing Mandarin Collar */}
            <path
              d="M46 10 Q60 15 74 10 L75 19 Q60 24 45 19 Z"
              fill={bg}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {/* Sleeve White Piping Cuffs */}
            <path d="M17 35 L27 48" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M103 35 L93 48" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
            {/* Traditional Curved White Qipao Diagonal Piping */}
            <path
              d="M58 20 Q44 30 39 50"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* White Frog-Knot Buttons */}
            <ellipse cx="51" cy="27" rx="4.5" ry="2.2" fill="#FFFFFF" transform="rotate(-24 51 27)" />
            <circle cx="51" cy="27" r="1.5" fill="#FACC15" />
            <ellipse cx="44" cy="37" rx="4.5" ry="2.2" fill="#FFFFFF" transform="rotate(-32 44 37)" />
            <circle cx="44" cy="37" r="1.5" fill="#FACC15" />
            {/* Signature White & Gold Daisy Blossoms */}
            {[
              { cx: 68, cy: 42, r: 7.5 },
              { cx: 49, cy: 62, r: 6.5 },
              { cx: 70, cy: 71, r: 6.0 },
              { cx: 54, cy: 79, r: 4.8 }
            ].map((fl, idx) => (
              <g key={idx} transform={`translate(${fl.cx}, ${fl.cy})`}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
                  <ellipse
                    key={ang}
                    cx="0"
                    cy={-fl.r * 0.72}
                    rx={fl.r * 0.28}
                    ry={fl.r * 0.48}
                    fill="#FFFFFF"
                    transform={`rotate(${ang})`}
                  />
                ))}
                <circle cx="0" cy="0" r={fl.r * 0.34} fill="#FACC15" />
              </g>
            ))}
          </svg>
        );
      }

      if (itemId === 'sailor_blouse') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path
              d="M35 16 L85 16 L104 35 L93 49 L82 40 L82 88 L38 88 L38 40 L27 49 L16 35 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2.2"
            />
            {/* Nautical Navy Sailor Collar with White Stripes */}
            <path d="M36 16 L60 44 L84 16 L73 15 L60 32 L47 15 Z" fill="#1E3A8A" />
            <path d="M40 19 L60 40 L80 19" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            {/* Navy Cuff Trim */}
            <path d="M18 36 L28 48" stroke="#1E3A8A" strokeWidth="4" />
            <path d="M102 36 L92 48" stroke="#1E3A8A" strokeWidth="4" />
            {/* Crimson Satin Bow */}
            <polygon points="60,41 48,35 48,47" fill="#E11D48" />
            <polygon points="60,41 72,35 72,47" fill="#E11D48" />
            <path d="M58 43 L53 56 M62 43 L67 56" stroke="#BE123C" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="60" cy="41" r="3.5" fill="#F43F5E" />
          </svg>
        );
      }

      if (itemId === 'era_uniform') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path
              d="M35 16 L85 16 L104 35 L93 49 L82 40 L82 88 L38 88 L38 40 L27 49 L16 35 Z"
              fill="#F97316"
              stroke="#C2410C"
              strokeWidth="2.2"
            />
            {/* White Polo Placket & Collar */}
            <rect x="56" y="20" width="8" height="28" rx="3" fill="#FFFFFF" />
            <polygon points="44,14 60,24 52,29 38,19" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <polygon points="76,14 60,24 68,29 82,19" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            {/* Chest Pocket with White Trim */}
            <rect x="66" y="38" width="11" height="13" rx="2" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
            <line x1="66" y1="41" x2="77" y2="41" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* White Cuff Bands */}
            <path d="M18 35 L28 48" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M102 35 L92 48" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      }

      if (itemId === 'casual_tee') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path
              d="M36 16 Q60 24 84 16 L104 34 L93 48 L82 40 L82 88 L38 88 L38 40 L27 48 L16 34 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2.2"
            />
            <path d="M44 16 Q60 25 76 16" fill="none" stroke="#94A3B8" strokeWidth="3.5" />
            {/* Nature Emblem Badge */}
            <circle cx="60" cy="48" r="13" fill="#16A34A" />
            <path d="M60 39 C65 44 65 52 60 56 C55 52 55 44 60 39 Z" fill="#BBF7D0" />
          </svg>
        );
      }

      if (itemId === 'knit_sweater') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path
              d="M36 16 Q60 22 84 16 L105 58 L93 64 L82 38 L82 88 L38 88 L38 38 L27 64 L15 58 Z"
              fill="#F43F5E"
              stroke="#BE123C"
              strokeWidth="2.2"
            />
            {/* Ribbed Knit Texture Lines */}
            <line x1="48" y1="22" x2="48" y2="86" stroke="#FFE4E6" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="60" y1="22" x2="60" y2="86" stroke="#FFE4E6" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="72" y1="22" x2="72" y2="86" stroke="#FFE4E6" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="38" y="81" width="44" height="7" rx="2" fill="#FFE4E6" />
          </svg>
        );
      }

      if (itemId === 'sport_jersey') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path
              d="M36 16 L84 16 L104 35 L93 49 L82 40 L82 88 L38 88 L38 40 L27 49 L16 35 Z"
              fill="#10B981"
              stroke="#047857"
              strokeWidth="2.2"
            />
            <path d="M36 18 L18 35 M84 18 L102 35" stroke="#FFFFFF" strokeWidth="4" />
            <text x="60" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">09</text>
          </svg>
        );
      }

      // oxford_shirt
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <path
            d="M36 16 L84 16 L104 54 L92 60 L82 38 L82 88 L38 88 L38 38 L28 60 L16 54 Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.2"
          />
          <line x1="60" y1="22" x2="60" y2="88" stroke="#1E40AF" strokeWidth="3" />
          <polygon points="45,14 60,24 51,30 39,18" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1.5" />
          <polygon points="75,14 60,24 69,30 81,18" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1.5" />
          <circle cx="60" cy="36" r="2" fill="#1E40AF" />
          <circle cx="60" cy="50" r="2" fill="#1E40AF" />
          <circle cx="60" cy="64" r="2" fill="#1E40AF" />
        </svg>
      );
    }

    // 2. OUTER JACKETS & VESTS
    if (category === 'jackets') {
      const pCol = primaryColor || '#1E3A8A';
      const sCol = secondaryColor || '#38BDF8';
      if (itemId === 'none') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full">
            <circle cx="60" cy="50" r="28" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5 4" />
            <line x1="42" y1="32" x2="78" y2="68" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      }
      const isVest = itemId === 'hoodie_vest' || itemId === 'puffer_vest';
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          {isVest ? (
            <path
              d="M36 16 L50 14 L56 86 L34 86 L34 36 Z M84 16 L70 14 L64 86 L86 86 L86 36 Z"
              fill={pCol}
              stroke="#0F172A"
              strokeWidth="2"
            />
          ) : (
            <path
              d="M35 16 L85 16 L106 58 L94 64 L84 38 L84 86 L36 86 L36 38 L26 64 L14 58 Z"
              fill={pCol}
              stroke="#0F172A"
              strokeWidth="2"
            />
          )}
          {/* Open Front Zipper / Lapel */}
          <rect x="56" y="16" width="8" height="70" fill={sCol} />
          <rect x="39" y="58" width="13" height="15" rx="2" fill={sCol} />
          <rect x="68" y="58" width="13" height="15" rx="2" fill={sCol} />
        </svg>
      );
    }

    // 3. BOTTOMS (JEANS, SHORTS, PLEATED SKIRTS)
    if (category === 'bottoms') {
      const col = primaryColor || '#2563EB';
      if (itemId === 'pleated_skirt' || itemId === 'plaid_skirt') {
        const skCol = itemId === 'plaid_skirt' ? '#991B1B' : '#F8FAFC';
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <rect x="38" y="18" width="44" height="10" rx="2" fill={skCol} stroke="#475569" strokeWidth="2" />
            <polygon points="38,28 82,28 96,82 24,82" fill={skCol} stroke="#475569" strokeWidth="2" />
            <line x1="46" y1="28" x2="38" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="55" y1="28" x2="52" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="65" y1="28" x2="68" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="74" y1="28" x2="82" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
          </svg>
        );
      }
      const isShorts = itemId === 'cargo_shorts' || itemId === 'denim_shorts';
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <path
            d={
              isShorts
                ? 'M36 16 L84 16 L88 60 L63 60 L60 40 L57 60 L32 60 Z'
                : 'M38 14 L82 14 L86 88 L64 88 L60 42 L56 88 L34 88 Z'
            }
            fill={col}
            stroke="#0F172A"
            strokeWidth="2"
          />
          {itemId === 'cuffed_jeans' && (
            <>
              <rect x="33" y="81" width="23" height="7" rx="1.5" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
              <rect x="64" y="81" width="23" height="7" rx="1.5" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
            </>
          )}
        </svg>
      );
    }

    // 4. BELTS
    if (category === 'belts') {
      const strap =
        itemId === 'Belt_Brown'
          ? '#78350F'
          : itemId === 'Belt_White'
          ? '#F8FAFC'
          : '#18181B';
      const buckle = itemId === 'Belt_Gold' ? '#FACC15' : '#CBD5E1';
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <rect x="16" y="40" width="88" height="20" rx="6" fill={strap} stroke="#475569" strokeWidth="2" />
          <rect x="46" y="34" width="28" height="32" rx="5" fill="none" stroke={buckle} strokeWidth="6" />
          <line x1="60" y1="50" x2="72" y2="50" stroke={buckle} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    }

    // 5. SHOES
    if (category === 'shoes') {
      const sCol = primaryColor || '#EA580C';
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <path
            d="M24 36 L54 36 L66 56 L96 60 Q102 62 102 74 L20 74 Q18 56 24 36 Z"
            fill={sCol}
            stroke="#0F172A"
            strokeWidth="2"
          />
          <rect x="18" y="70" width="85" height="9" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="52" y1="44" x2="62" y2="41" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <line x1="58" y1="51" x2="68" y2="48" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }

    // 6. HAIRSTYLES
    if (category === 'hair') {
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          {/* Head silhouette */}
          <circle cx="60" cy="56" r="22" fill="#FFE7D6" stroke="#E2E8F0" strokeWidth="1.5" />
          {/* Hair crown & locks */}
          <path d="M36 52 Q36 22 60 22 Q84 22 84 52 Q72 38 60 40 Q48 38 36 52 Z" fill="#1C1917" />
          {itemId === 'twin_buns' && (
            <>
              <circle cx="34" cy="28" r="10" fill="#1C1917" />
              <circle cx="86" cy="28" r="10" fill="#1C1917" />
            </>
          )}
          {(itemId === 'long_wavy' || itemId === 'twin_tails' || itemId === 'braided_crown' || itemId === 'wolf_cut') && (
            <>
              <path d="M37 48 Q28 68 34 86" stroke="#1C1917" strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M83 48 Q92 68 86 86" stroke="#1C1917" strokeWidth="9" strokeLinecap="round" fill="none" />
            </>
          )}
          {itemId === 'high_ponytail' && (
            <path d="M68 24 Q96 20 92 56" stroke="#1C1917" strokeWidth="10" strokeLinecap="round" fill="none" />
          )}
        </svg>
      );
    }

    // 7. HEADGEAR
    if (category === 'headgear') {
      if (itemId === 'gold_crown') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <polygon points="24,72 30,32 48,52 60,24 72,52 90,32 96,72" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
            <circle cx="60" cy="58" r="4.5" fill="#E11D48" />
            <circle cx="42" cy="60" r="3.5" fill="#2563EB" />
            <circle cx="78" cy="60" r="3.5" fill="#2563EB" />
          </svg>
        );
      }
      if (itemId === 'angel_halo') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <ellipse cx="60" cy="48" rx="34" ry="12" fill="none" stroke="#FACC15" strokeWidth="7" />
            <ellipse cx="60" cy="48" rx="34" ry="12" fill="none" stroke="#FEF08A" strokeWidth="2.5" />
          </svg>
        );
      }
      if (itemId === 'sprout_clip') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path d="M60 78 Q60 48 64 36" stroke="#16A34A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="48" cy="34" rx="14" ry="8" fill="#22C55E" transform="rotate(-20 48 34)" />
            <ellipse cx="76" cy="34" rx="14" ry="8" fill="#22C55E" transform="rotate(20 76 34)" />
          </svg>
        );
      }
      if (itemId === 'daisy_clips') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            {[44, 76].map((cx, i) => (
              <g key={i} transform={`translate(${cx}, 50)`}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <ellipse key={a} cx="0" cy="-11" rx="4.5" ry="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" transform={`rotate(${a})`} />
                ))}
                <circle cx="0" cy="0" r="5.5" fill="#FACC15" />
              </g>
            ))}
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <path d="M30 58 Q30 26 60 26 Q90 26 90 58 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.2" />
          <path d="M22 58 Q60 66 98 58" stroke="#1E3A8A" strokeWidth="6" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    // 8. PROPS
    if (category === 'props') {
      if (itemId === 'round_glasses' || itemId === 'aviator_sun' || itemId === 'cyber_visor') {
        const isVisor = itemId === 'cyber_visor';
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            {isVisor ? (
              <rect x="20" y="36" width="80" height="26" rx="12" fill="#22D3EE" stroke="#0891B2" strokeWidth="3" />
            ) : (
              <>
                <circle cx="40" cy="50" r="16" fill={itemId === 'aviator_sun' ? '#0F172A' : '#E0F2FE'} stroke="#1E293B" strokeWidth="4" />
                <circle cx="80" cy="50" r="16" fill={itemId === 'aviator_sun' ? '#0F172A' : '#E0F2FE'} stroke="#1E293B" strokeWidth="4" />
                <line x1="56" y1="48" x2="64" y2="48" stroke="#1E293B" strokeWidth="4" />
              </>
            )}
          </svg>
        );
      }
      if (itemId === 'angel_wings') {
        return (
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
            <path d="M54 56 Q20 20 16 48 Q20 72 52 68 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            <path d="M66 56 Q100 20 104 48 Q100 72 68 68 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <rect x="38" y="24" width="44" height="52" rx="10" fill="#0284C7" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="46" y="42" width="28" height="22" rx="4" fill="#38BDF8" />
        </svg>
      );
    }

    // 9. BIKES & RIDES
    const bikeCol = itemId === 'gold_bike' ? '#FACC15' : '#F97316';
    if (itemId === 'skateboard') {
      return (
        <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
          <rect x="20" y="44" width="80" height="12" rx="6" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
          <circle cx="36" cy="64" r="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="84" cy="64" r="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-sm">
        <circle cx="32" cy="64" r="16" fill="none" stroke="#1E293B" strokeWidth="4" />
        <circle cx="88" cy="64" r="16" fill="none" stroke="#1E293B" strokeWidth="4" />
        <path d="M32 64 L54 40 L82 40 L60 64 Z" fill="none" stroke={bikeCol} strokeWidth="4" strokeLinejoin="round" />
        <line x1="88" y1="64" x2="78" y2="28" stroke={bikeCol} strokeWidth="4" strokeLinecap="round" />
        <line x1="72" y1="28" x2="86" y2="28" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <line x1="48" y1="34" x2="60" y2="34" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-sky-50/70 border border-slate-200/90 shadow-inner flex items-center justify-center p-1.5 shrink-0">
      {renderArtwork()}
    </div>
  );
};

// ============================================================================
// 1. ERASHOP & REALISTIC 3D CHARACTER WARDROBE STUDIO (REALISTIC MESH v10+)
// ============================================================================
interface EraShopModalProps {
  isOpen: boolean;
  initialTab?: 'shop' | 'customizer';
  initialCategory?: 'all' | 'vehicles' | 'clothes' | 'belts' | 'accessories' | 'fish_bags';
  playerProfile: any;
  eraGems: number;
  eraDollars?: number;
  ownedItems: string[];
  isAdmin: boolean;
  studentCourse?: string | null;
  onUpdateProfile: (updated: any) => void;
  onBuyItem: (item: EraShopItem, currency?: 'gems' | 'dollars') => void;
  onEquipItem: (item: EraShopItem) => void;
  onSaveAndSync: () => void;
  onClose: () => void;
  onRewardGems?: (gemsWon: number, dollarsWon: number, reason: string) => void;
}

type StudioTab = 'body' | 'hair' | 'clothes' | 'headgear' | 'props' | 'bikes' | 'fish_bags';
type BodySubTab = 'skin_body' | 'face_ears' | 'eyes_brows' | 'nose_mouth';
type ClothesSubTab = 'tops' | 'jackets' | 'bottoms' | 'belts' | 'shoes';

interface TryOnState {
  item: EraShopItem;
  previewOverrides: Record<string, any>;
}

export const EraShopModal: React.FC<EraShopModalProps> = ({
  isOpen,
  initialTab = 'shop',
  initialCategory = 'all',
  playerProfile,
  eraGems,
  eraDollars = 0,
  ownedItems,
  isAdmin,
  studentCourse,
  onUpdateProfile,
  onBuyItem,
  onSaveAndSync,
  onClose,
  onRewardGems
}) => {
  // Determine initial studio tab from legacy initialTab / initialCategory
  const getInitialStudioTab = (): StudioTab => {
    if (initialCategory === 'fish_bags') return 'fish_bags';
    if (initialTab === 'customizer') return 'body';
    if (initialCategory === 'vehicles') return 'bikes';
    if (initialCategory === 'belts' || initialCategory === 'clothes') return 'clothes';
    if (initialCategory === 'accessories') return 'props';
    return 'fish_bags';
  };

  const [mainTab, setMainTab] = useState<StudioTab>(getInitialStudioTab());
  const [bodySubTab, setBodySubTab] = useState<BodySubTab>('skin_body');
  const [clothesSubTab, setClothesSubTab] = useState<ClothesSubTab>(
    initialCategory === 'belts' ? 'belts' : 'tops'
  );

  // 3D Viewport Controls
  const [animMode, setAnimMode] = useState<'idle' | 'walk' | 'wave' | 'ride' | 'tpose'>('idle');
  const [camFocus, setCamFocus] = useState<'full' | 'face'>('full');
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [studioThemeId, setStudioThemeId] = useState<string>('studio_white');

  // Try-On Preview State for locked shop items
  const [tryOn, setTryOn] = useState<TryOnState | null>(null);

  // Snapshot / 3D Student ID Card Modal
  const captureFnRef = useRef<(() => string | null) | null>(null);
  const [snapshotDataUrl, setSnapshotDataUrl] = useState<string | null>(null);

  // Course-matched Quiz Modal inside EraSHOP (IELTS -> IELTS, KET -> KET, PET -> PET, etc.)
  const resolvedShopCourse =
    resolveCanonicalEslCourse(studentCourse, playerProfile?.course, playerProfile?.cohort) || 'IELTS';
  const shopQuizQuestions = React.useMemo(() => {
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

  if (!isOpen) return null;

  const normalized = normalizeCharacterOptions(playerProfile);
  const activePreview = tryOn
    ? normalizeCharacterOptions({ ...playerProfile, ...tryOn.previewOverrides })
    : normalized;

  const currentStudioTheme =
    STUDIO_THEMES.find((t) => t.id === studioThemeId) || STUDIO_THEMES[0];

  // Check if an item ID is owned (free items are always owned)
  const checkIsOwned = (id: string, price: number) => {
    if (price === 0) return true;
    if (ownedItems.includes(id)) return true;
    // Also check legacy catalog aliases
    if (id === 'cruiser_bike' && ownedItems.includes('vehicle-bike')) return true;
    if (id === 'skateboard' && ownedItems.includes('vehicle-skateboard')) return true;
    if (id === 'Belt_Gold' && ownedItems.includes('belt-gold')) return true;
    if (id === 'Belt_White' && ownedItems.includes('belt-cyber')) return true;
    if (id === 'Belt_Brown' && ownedItems.includes('belt-leather')) return true;
    if (id === 'cyber_jacket' && ownedItems.includes('clothes-cyber')) return true;
    if (id === 'school_blazer' && ownedItems.includes('clothes-royal')) return true;
    if (id === 'qipao_daisy' && ownedItems.includes('clothes-skirt')) return true;
    if (id === 'hoodie_vest' && ownedItems.includes('clothes-hoodie')) return true;
    if (id === 'angel_wings' && ownedItems.includes('acc-wings')) return true;
    if (id === 'cyber_visor' && ownedItems.includes('acc-visor')) return true;
    if (id === 'angel_halo' && ownedItems.includes('hat-halo')) return true;
    if (id === 'gold_crown' && ownedItems.includes('hat-crown')) return true;
    if (id === 'cat_headphones' && ownedItems.includes('hat-headphones')) return true;
    if (id === 'aviator_sun' && ownedItems.includes('acc-shades')) return true;
    return false;
  };

  // Apply profile changes & keep legacy keys in sync
  const updateAvatarFields = (changes: Record<string, any>) => {
    setTryOn(null);
    const merged: Record<string, any> = { ...playerProfile, ...changes };

    if (changes.gender) {
      merged.gender = changes.gender;
    }
    if (changes.skinTone) {
      merged.skinColor = changes.skinTone;
    }
    if (changes.topColor) {
      merged.shirtColor = changes.topColor;
    }
    if (changes.bottomColor) {
      merged.pantsColor = changes.bottomColor;
    }
    if (changes.hatStyle !== undefined) {
      merged.hatType = changes.hatStyle;
    }
    if (changes.beltStyle !== undefined) {
      merged.beltType = changes.beltStyle;
    }
    if (changes.rideStyle !== undefined) {
      merged.vehicleType =
        changes.rideStyle === 'cruiser_bike' || changes.rideStyle === 'gold_bike'
          ? 'bike'
          : changes.rideStyle === 'skateboard' || changes.rideStyle === 'scooter'
          ? 'skateboard'
          : changes.rideStyle;
    }
    onUpdateProfile(merged);
  };

  // Handle clicking a catalog item (Equip immediately if owned, or Try-On if locked)
  const handleSelectCatalogItem = (
    itemId: string,
    name: string,
    price: number,
    dollarPrice: number,
    badge: string,
    desc: string,
    applyKey: string,
    applyValue: any,
    extraUpdates: Record<string, any> = {}
  ) => {
    const owned = checkIsOwned(itemId, price);
    const allChanges = { [applyKey]: applyValue, ...extraUpdates };

    if (owned) {
      updateAvatarFields(allChanges);
      if (applyKey === 'rideStyle') {
        setAnimMode(applyValue === 'none' ? 'idle' : 'ride');
      }
    } else {
      const shopItem: EraShopItem = {
        id: itemId,
        name,
        category: 'clothes',
        price,
        dollarPrice: dollarPrice || Math.max(1, Math.round(price / 10)),
        badge,
        desc,
        previewColor: 'from-pink-500 to-indigo-600',
        applyKey,
        applyValue: typeof applyValue === 'string' ? applyValue : String(itemId),
        extraUpdates: allChanges
      };
      setTryOn({
        item: shopItem,
        previewOverrides: allChanges
      });
      if (applyKey === 'rideStyle') {
        setAnimMode(applyValue === 'none' ? 'idle' : 'ride');
      }
    }
  };

  // Purchase the currently previewed or selected shop item using Era Dollars
  const executePurchase = (shopItem: EraShopItem, _currency: 'gems' | 'dollars' = 'dollars') => {
    const effectivePrice =
      shopItem.dollarPrice || Math.max(1, Math.round(shopItem.price / 10));

    const itemForHandler: EraShopItem = {
      ...shopItem,
      price: effectivePrice
    };

    onBuyItem(itemForHandler, 'dollars');
    if (shopItem.extraUpdates) {
      updateAvatarFields(shopItem.extraUpdates);
    }
    setTryOn(null);
  };

  const handleTakeSnapshot = () => {
    if (captureFnRef.current) {
      const dataUrl = captureFnRef.current();
      if (dataUrl) setSnapshotDataUrl(dataUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-[2rem] max-w-7xl w-full h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* TOP HEADER BAR */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-5 py-3.5 text-white flex flex-wrap items-center justify-between gap-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center shadow-lg border border-white/20">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-pink-500/20 text-pink-300 border border-pink-400/30 px-2.5 py-0.5 rounded-full">
                  Realistic Mesh v10+
                </span>
                <span className="text-[11px] font-bold text-amber-300">
                  ★ Hosted by Candy (EraSHOP Manager)
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                EraSHOP & 3D Character Wardrobe Studio
              </h2>
            </div>
          </div>

          {/* Wallet + Earn Dollars + ID Snapshot + Close */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Era Dollar Wallet */}
            <div className="flex items-center gap-2 bg-slate-950/90 border border-emerald-400/40 rounded-2xl px-3.5 py-1.5 shadow">
              <span className="text-base">💵</span>
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-300 leading-none">
                  Era Dollar
                </div>
                <div className="text-sm font-black text-white tabular-nums">
                  {eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`}
                </div>
              </div>
            </div>

            {/* Earn +$5 Dollars Course-Matched Quiz Button */}
            {onRewardGems && (
              <button
                type="button"
                onClick={() => {
                  setQuizIndex((prev) => (prev + 1) % shopQuizQuestions.length);
                  setQuizSelected(null);
                  setShowQuizModal(true);
                }}
                className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{resolvedShopCourse} Quiz (+$5 💵)</span>
              </button>
            )}

            {/* 3D ID Snapshot Button */}
            <button
              type="button"
              onClick={handleTakeSnapshot}
              className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              title="Capture 3D Student ID Portrait"
            >
              <Camera className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">3D ID Card</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MAIN 2-COLUMN WORKSPACE */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
          {/* ==============================================================
              LEFT COLUMN (5 cols): INTERACTIVE 3D STUDIO VIEWPORT & PRESETS
             ============================================================== */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-slate-50 flex flex-col justify-between gap-3 overflow-y-auto">
            {/* Live 3D Stage - Enlarged Viewport */}
            <div
              className="relative w-full flex-1 min-h-[440px] sm:min-h-[480px] lg:min-h-[520px] rounded-3xl overflow-hidden border-2 border-slate-200/80 shadow-inner shrink-0"
              style={{ background: currentStudioTheme.bg }}
            >
              <EraVerseAvatar3D
                {...activePreview}
                interactive={true}
                showPedestal={true}
                animationMode={animMode}
                cameraFocus={camFocus}
                autoSpin={autoSpin}
                studioTheme={studioThemeId}
                onSnapshotReady={(fn) => {
                  captureFnRef.current = fn;
                }}
                className="w-full h-full"
              />

              {/* Top-Left Camera Focus & Spin Controls */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCamFocus(camFocus === 'full' ? 'face' : 'full')}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold backdrop-blur-md border transition-all cursor-pointer flex items-center gap-1 ${
                    camFocus === 'face'
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow'
                      : 'bg-white/85 text-slate-800 border-slate-200 hover:bg-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{camFocus === 'face' ? 'Face Close-Up' : 'Full Body'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoSpin(!autoSpin)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold backdrop-blur-md border transition-all cursor-pointer flex items-center gap-1 ${
                    autoSpin
                      ? 'bg-pink-600 text-white border-pink-400 shadow'
                      : 'bg-white/85 text-slate-800 border-slate-200 hover:bg-white'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
                  <span>Spin</span>
                </button>
              </div>

              {/* Top-Right Studio Backdrop Cycler */}
              <div className="absolute top-3 right-3">
                <button
                  type="button"
                  onClick={() => {
                    const idx = STUDIO_THEMES.findIndex((t) => t.id === studioThemeId);
                    const next = STUDIO_THEMES[(idx + 1) % STUDIO_THEMES.length];
                    setStudioThemeId(next.id);
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold bg-white/85 hover:bg-white text-slate-800 border border-slate-200 backdrop-blur-md cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <Palette className="w-3.5 h-3.5 text-pink-600" />
                  <span>{currentStudioTheme.name}</span>
                </button>
              </div>

              {/* Bottom Pose Switcher Pill Bar */}
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-center gap-1 bg-slate-900/80 backdrop-blur-md p-1.5 rounded-2xl border border-white/15">
                {(
                  [
                    { id: 'idle', label: 'Idle' },
                    { id: 'walk', label: 'Walk' },
                    { id: 'wave', label: 'Wave' },
                    { id: 'ride', label: 'Ride' },
                    { id: 'tpose', label: 'T-Pose' }
                  ] as const
                ).map((pose) => (
                  <button
                    key={pose.id}
                    type="button"
                    onClick={() => setAnimMode(pose.id)}
                    className={`flex-1 py-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                      animMode === pose.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {pose.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Try-On Floating Purchase Banner (when previewing a locked item) */}
            {tryOn && (
              <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-pink-950 text-white p-3.5 rounded-2xl border border-pink-400/40 shadow-lg flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-pink-300">
                      TRY-ON PREVIEW MODE
                    </span>
                    <h4 className="text-sm font-black text-white">{tryOn.item.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTryOn(null)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    Revert
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => executePurchase(tryOn.item, 'dollars')}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs cursor-pointer shadow"
                  >
                    Buy for 💵 ${tryOn.item.dollarPrice || Math.max(1, Math.round(tryOn.item.price / 10))}
                  </button>
                </div>
              </div>
            )}

            {/* Candy Boutique Greeting + Save Changes Button */}
            <div className="space-y-2.5">
              <div className="bg-white rounded-2xl p-3 border border-pink-200 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-pink-400 shrink-0 bg-pink-50">
                  <EraVerseAvatar3D
                    gender="female"
                    skinTone="#FFE7D6"
                    hairStyle="twin_buns"
                    hairColor="#1C1917"
                    topStyle="qipao_daisy"
                    topColor="#EC4899"
                    bottomStyle="pleated_skirt"
                    bottomColor="#FFFFFF"
                    hatStyle="gold_crown"
                    size={48}
                    interactive={false}
                    showPedestal={false}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-xs text-slate-900">Candy</span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
                      EraSHOP Stylist
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                    "Customize your sculpted face, eyes, hair, layered outfits & bikes! Click any locked item to try it on live in 3D!"
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onSaveAndSync}
                className="w-full py-3.5 bg-gradient-to-r from-pink-600 via-rose-600 to-indigo-600 hover:from-pink-700 hover:to-indigo-700 text-white font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          {/* ==============================================================
              RIGHT COLUMN (7 cols): 6-TAB WARDROBE & ANATOMICAL CUSTOMIZER
             ============================================================== */}
          <div className="lg:col-span-7 flex flex-col min-h-0 bg-white">
            {/* 7 Main Category Tabs (Including Fish Bags) */}
            <div className="px-4 pt-3 pb-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-4 sm:grid-cols-7 gap-1.5 shrink-0">
              {(
                [
                  { id: 'fish_bags', label: 'Fish Bags', badge: '10→50 Fish', icon: ShoppingBag },
                  { id: 'body', label: 'Body/Skin', badge: 'FREE', icon: User },
                  { id: 'hair', label: 'Hair', badge: '12 Styles', icon: Scissors },
                  { id: 'clothes', label: 'Clothes', badge: 'Layered', icon: Shirt },
                  { id: 'headgear', label: 'Headgear', badge: 'Hats/Clips', icon: Crown },
                  { id: 'props', label: 'Props', badge: 'Gear', icon: Glasses },
                  { id: 'bikes', label: 'Bikes', badge: '3D Rides', icon: Bike }
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = mainTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setMainTab(t.id);
                      if (t.id === 'body' && (bodySubTab === 'eyes_brows' || bodySubTab === 'nose_mouth')) {
                        setCamFocus('face');
                      } else if (t.id === 'bikes') {
                        setCamFocus('full');
                      }
                    }}
                    className={`p-2 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-black leading-tight">{t.label}</span>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 rounded-full ${
                        active ? 'bg-pink-500 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {t.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT AREA */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* ============================================================
                  TAB 1: BODY, SKIN & SCULPTED FACIAL ANATOMY (100% FREE)
                 ============================================================ */}
              {mainTab === 'body' && (
                <div className="space-y-5">
                  {/* 4 Anatomical Sub-Tabs */}
                  <div className="flex flex-wrap gap-2 pb-3 border-b border-slate-200">
                    {(
                      [
                        { id: 'skin_body', label: '1. Skin & Proportions', focus: 'full' as const },
                        { id: 'face_ears', label: '2. Face Shape & Ears', focus: 'face' as const },
                        { id: 'eyes_brows', label: '3. Eyes & Eyebrows', focus: 'face' as const },
                        { id: 'nose_mouth', label: '4. Nose, Lips & Details', focus: 'face' as const }
                      ]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setBodySubTab(st.id as BodySubTab);
                          setCamFocus(st.focus);
                        }}
                        className={`px-3.5 py-2 rounded-xl font-extrabold text-xs border transition-all cursor-pointer ${
                          bodySubTab === st.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {bodySubTab === 'skin_body' && (
                    <div className="space-y-5">
                      {/* Gender & Nickname */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                            Character Gender
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { id: 'boy', label: '👦 Boy / Male' },
                                { id: 'girl', label: '👧 Girl / Female' }
                              ] as const
                            ).map((g) => {
                              const isSelected =
                                (g.id === 'girl' && activePreview.gender === 'female') ||
                                (g.id === 'boy' && activePreview.gender === 'male');
                              return (
                                <button
                                  key={g.id}
                                  type="button"
                                  onClick={() =>
                                    updateAvatarFields({
                                      gender: g.id,
                                      hairStyle: g.id === 'girl' ? 'twin_buns' : 'fluffy_swept'
                                    })
                                  }
                                  className={`py-2.5 px-3 rounded-xl font-extrabold text-xs border-2 cursor-pointer transition-all ${
                                    isSelected
                                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 shadow-xs'
                                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                  }`}
                                >
                                  {g.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                            Character Nickname
                          </label>
                          <input
                            type="text"
                            value={playerProfile.name || ''}
                            onChange={(e) => updateAvatarFields({ name: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600"
                          />
                        </div>
                      </div>

                      {/* 16 Skin Tones */}
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Natural PBR Skin Tone (16 Shades — FREE)
                        </label>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                          {SKIN_TONES.map((tone) => (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => updateAvatarFields({ skinTone: tone.hex })}
                              className={`group p-1.5 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                                activePreview.skinTone.toLowerCase() === tone.hex.toLowerCase()
                                  ? 'border-indigo-600 bg-indigo-50/50 scale-105 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-400'
                              }`}
                              title={tone.name}
                            >
                              <span
                                className="w-7 h-7 rounded-full border border-black/10 shadow-inner"
                                style={{ backgroundColor: tone.hex }}
                              />
                              <span className="text-[9px] font-bold text-slate-600 truncate w-full text-center">
                                {tone.name.split(' ')[1] || tone.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Body Proportions Sliders */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                            <span>Height Scale</span>
                            <span className="text-indigo-600">{Math.round(activePreview.bodyScale * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min={0.88}
                            max={1.12}
                            step={0.01}
                            value={activePreview.bodyScale}
                            onChange={(e) => updateAvatarFields({ bodyScale: parseFloat(e.target.value) })}
                            className="w-full accent-indigo-600 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                            <span>Body Build / Softness</span>
                            <span className="text-indigo-600">{Math.round(activePreview.chubbiness * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min={0.88}
                            max={1.15}
                            step={0.01}
                            value={activePreview.chubbiness}
                            onChange={(e) => updateAvatarFields({ chubbiness: parseFloat(e.target.value) })}
                            className="w-full accent-indigo-600 cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                            <span>Head Proportion</span>
                            <span className="text-indigo-600">{Math.round(activePreview.headScale * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min={0.92}
                            max={1.16}
                            step={0.01}
                            value={activePreview.headScale}
                            onChange={(e) => updateAvatarFields({ headScale: parseFloat(e.target.value) })}
                            className="w-full accent-indigo-600 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {bodySubTab === 'face_ears' && (
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          3D Sculpted Face & Jawline Shape (10 Topologies)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {FACE_SHAPES.map((fs) => (
                            <button
                              key={fs.id}
                              type="button"
                              onClick={() => updateAvatarFields({ faceShape: fs.id })}
                              className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-all ${
                                activePreview.faceShape === fs.id
                                  ? 'border-indigo-600 bg-indigo-50/60 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="text-xs font-black text-slate-900">{fs.name}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">{fs.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                          <span>Chin & Jawline Definition</span>
                          <span className="text-indigo-600">{Math.round(activePreview.jawDefine * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={1.0}
                          step={0.05}
                          value={activePreview.jawDefine}
                          onChange={(e) => updateAvatarFields({ jawDefine: parseFloat(e.target.value) })}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Ear Style & Piercings
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {EAR_STYLES.map((ear) => (
                            <button
                              key={ear.id}
                              type="button"
                              onClick={() => updateAvatarFields({ earStyle: ear.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.earStyle === ear.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {ear.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {bodySubTab === 'eyes_brows' && (
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Eye Shape (6 Anatomical Styles)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {EYE_SHAPES.map((es) => (
                            <button
                              key={es.id}
                              type="button"
                              onClick={() => updateAvatarFields({ eyeShape: es.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.eyeShape === es.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {es.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Procedural Radial Iris Color (12 Colors)
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                          {EYE_COLORS.map((ec) => (
                            <button
                              key={ec.id}
                              type="button"
                              onClick={() => updateAvatarFields({ eyeColor: ec.id })}
                              className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                                activePreview.eyeColor === ec.id
                                  ? 'border-indigo-600 bg-indigo-50 scale-105'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <span
                                className="w-6 h-6 rounded-full border-2 border-white shadow"
                                style={{ backgroundColor: ec.hex }}
                              />
                              <span className="text-[10px] font-bold text-slate-700 truncate w-full text-center">
                                {ec.name.split(' ')[1] || ec.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          3D Eyebrow Shape
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {EYEBROW_STYLES.map((eb) => (
                            <button
                              key={eb.id}
                              type="button"
                              onClick={() => updateAvatarFields({ eyebrowStyle: eb.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.eyebrowStyle === eb.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {eb.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {bodySubTab === 'nose_mouth' && (
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Sculpted 3D Nose Bridge & Tip
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {NOSE_SHAPES.map((ns) => (
                            <button
                              key={ns.id}
                              type="button"
                              onClick={() => updateAvatarFields({ noseShape: ns.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.noseShape === ns.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {ns.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                          Mouth & Lip Expression (8 Styles)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {MOUTH_STYLES.map((ms) => (
                            <button
                              key={ms.id}
                              type="button"
                              onClick={() => updateAvatarFields({ mouthStyle: ms.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.mouthStyle === ms.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {ms.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                            Freckles, Beauty Marks & Blush
                          </label>
                          <button
                            type="button"
                            onClick={() => updateAvatarFields({ blush: !activePreview.blush })}
                            className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer border ${
                              activePreview.blush
                                ? 'bg-rose-100 text-rose-800 border-rose-300'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            Cheek Blush: {activePreview.blush ? 'ON' : 'OFF'}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {SKIN_DETAILS.map((sd) => (
                            <button
                              key={sd.id}
                              type="button"
                              onClick={() => updateAvatarFields({ skinDetail: sd.id })}
                              className={`p-2.5 rounded-xl border-2 font-bold text-xs cursor-pointer transition-all ${
                                activePreview.skinDetail === sd.id
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              {sd.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================
                  TAB 2: VOLUMETRIC 3D HAIRSTYLES & HAIR COLOR
                 ============================================================ */}
              {mainTab === 'hair' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                      Hair Color Palette (15 Natural & Fantasy Shades — FREE)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {HAIR_COLORS.map((hc) => (
                        <button
                          key={hc.id}
                          type="button"
                          onClick={() => updateAvatarFields({ hairColor: hc.hex })}
                          className={`w-9 h-9 rounded-xl border-2 cursor-pointer transition-transform ${
                            activePreview.hairColor.toLowerCase() === hc.hex.toLowerCase()
                              ? 'scale-110 border-indigo-600 shadow-md ring-2 ring-indigo-300'
                              : 'border-slate-200 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hc.hex }}
                          title={hc.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-2">
                      Volumetric Sculpted 3D Hairstyles (4 FREE + 8 Boutique Cuts)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {HAIRSTYLES.map((h) => {
                        const owned = checkIsOwned(h.id, h.price);
                        const equipped = activePreview.hairStyle === h.id;
                        return (
                          <div
                            key={h.id}
                            onClick={() =>
                              handleSelectCatalogItem(
                                h.id,
                                h.name,
                                h.price,
                                h.dollarPrice,
                                h.badge,
                                h.desc,
                                'hairStyle',
                                h.id
                              )
                            }
                            className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                              equipped
                                ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                                : owned
                                ? 'border-slate-200 hover:border-indigo-300 bg-white'
                                : 'border-slate-200 hover:border-pink-400 bg-slate-50/60'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-1 shadow-xs">
                                <WardrobeItemVisualPreview
                                  itemId={h.id}
                                  category="hair"
                                  primaryColor={activePreview.hairColor}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                                    {h.badge}
                                  </span>
                                  {owned ? (
                                    <span className="text-[11px] font-black text-emerald-700 flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5" /> {h.price === 0 ? 'FREE' : 'Owned'}
                                    </span>
                                  ) : (
                                    <span className="text-[11px] font-black text-emerald-700">
                                      💵 ${h.dollarPrice}
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm font-black text-slate-900 truncate">{h.name}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{h.desc}</div>
                              </div>
                            </div>

                            {!owned && (
                              <div
                                className="flex gap-1.5 pt-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    executePurchase(
                                      {
                                        id: h.id,
                                        name: h.name,
                                        category: 'hair',
                                        price: h.price,
                                        dollarPrice: h.dollarPrice,
                                        badge: h.badge,
                                        desc: h.desc,
                                        previewColor: 'from-emerald-500 to-teal-600',
                                        applyKey: 'hairStyle',
                                        applyValue: h.id,
                                        extraUpdates: { hairStyle: h.id }
                                      },
                                      'dollars'
                                    )
                                  }
                                  className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] cursor-pointer"
                                >
                                  Buy 💵 ${h.dollarPrice}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================
                  TAB 3: LAYERED CLOTHING (TOPS, JACKETS, BOTTOMS, BELTS, SHOES)
                 ============================================================ */}
              {mainTab === 'clothes' && (
                <div className="space-y-5">
                  {/* 5 Clothing Sub-Tabs */}
                  <div className="flex flex-wrap gap-1.5 pb-3 border-b border-slate-200">
                    {(
                      [
                        { id: 'tops', label: '👕 Inner Tops (7)' },
                        { id: 'jackets', label: '🧥 Outer Jackets/Vests (8)' },
                        { id: 'bottoms', label: '👖 Pants & Skirts (7)' },
                        { id: 'belts', label: '✨ Waist Belts (5)' },
                        { id: 'shoes', label: '👟 3D Footwear (6)' }
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setClothesSubTab(st.id)}
                        className={`px-3 py-2 rounded-xl font-extrabold text-xs border transition-all cursor-pointer ${
                          clothesSubTab === st.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Color Swatches for active clothing layer */}
                  {clothesSubTab === 'tops' && (
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                      <div>
                        <span className="block text-[11px] font-black uppercase text-slate-600 mb-1.5">
                          Top Primary Fabric Color
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {CLOTHING_PALETTE.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => updateAvatarFields({ topColor: hex })}
                              className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                                activePreview.topColor.toLowerCase() === hex.toLowerCase()
                                  ? 'border-slate-950 scale-110 shadow'
                                  : 'border-slate-200'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[11px] font-black uppercase text-slate-600 mb-1.5">
                          Collar / Badge / Piping Trim Color
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {CLOTHING_PALETTE.slice(0, 12).map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => updateAvatarFields({ topSecondary: hex })}
                              className={`w-6 h-6 rounded-lg border cursor-pointer ${
                                activePreview.topSecondary.toLowerCase() === hex.toLowerCase()
                                  ? 'border-slate-950 scale-110 shadow'
                                  : 'border-slate-200'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {clothesSubTab === 'jackets' && (
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                      <span className="block text-[11px] font-black uppercase text-slate-600">
                        Jacket / Vest Primary & Pocket Accent Color
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CLOTHING_PALETTE.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateAvatarFields({ jacketPrimary: hex })}
                            className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                              activePreview.jacketPrimary.toLowerCase() === hex.toLowerCase()
                                ? 'border-slate-950 scale-110 shadow'
                                : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {clothesSubTab === 'bottoms' && (
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                      <span className="block text-[11px] font-black uppercase text-slate-600">
                        Pants / Shorts / Pleated Skirt Color
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CLOTHING_PALETTE.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateAvatarFields({ bottomColor: hex })}
                            className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                              activePreview.bottomColor.toLowerCase() === hex.toLowerCase()
                                ? 'border-slate-950 scale-110 shadow'
                                : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {clothesSubTab === 'shoes' && (
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                      <span className="block text-[11px] font-black uppercase text-slate-600">
                        3D Shoe Color
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CLOTHING_PALETTE.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateAvatarFields({ shoeColor: hex })}
                            className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                              activePreview.shoeColor.toLowerCase() === hex.toLowerCase()
                                ? 'border-slate-950 scale-110 shadow'
                                : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Catalog Cards for Selected Clothing Sub-Tab */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(clothesSubTab === 'tops'
                      ? TOP_STYLES.map((it) => ({
                          ...it,
                          category: 'tops' as const,
                          applyKey: 'topStyle',
                          equipped: activePreview.topStyle === it.id,
                          primaryColor: activePreview.topColor,
                          secondaryColor: activePreview.topSecondary,
                          extra: {
                            topStyle: it.id,
                            topColor: it.defaultPrimary,
                            topSecondary: it.defaultSecondary
                          }
                        }))
                      : clothesSubTab === 'jackets'
                      ? JACKET_STYLES.map((it) => ({
                          ...it,
                          category: 'jackets' as const,
                          applyKey: 'jacketStyle',
                          equipped: activePreview.jacketStyle === it.id,
                          primaryColor: activePreview.jacketPrimary,
                          secondaryColor: activePreview.jacketSecondary,
                          extra: {
                            jacketStyle: it.id,
                            jacketPrimary: it.defaultPrimary,
                            jacketSecondary: it.defaultSecondary
                          }
                        }))
                      : clothesSubTab === 'bottoms'
                      ? BOTTOM_STYLES.map((it) => ({
                          ...it,
                          category: 'bottoms' as const,
                          applyKey: 'bottomStyle',
                          equipped: activePreview.bottomStyle === it.id,
                          primaryColor: activePreview.bottomColor,
                          extra: { bottomStyle: it.id, bottomColor: it.defaultColor }
                        }))
                      : clothesSubTab === 'belts'
                      ? BELT_STYLES.map((it) => ({
                          ...it,
                          category: 'belts' as const,
                          applyKey: 'beltStyle',
                          equipped: activePreview.beltStyle === it.id,
                          extra: { beltStyle: it.id }
                        }))
                      : SHOE_STYLES.map((it) => ({
                          ...it,
                          category: 'shoes' as const,
                          applyKey: 'shoeStyle',
                          equipped: activePreview.shoeStyle === it.id,
                          primaryColor: activePreview.shoeColor,
                          extra: { shoeStyle: it.id, shoeColor: it.defaultColor }
                        }))
                    ).map((item) => {
                      const owned = checkIsOwned(item.id, item.price);
                      return (
                        <div
                          key={item.id}
                          onClick={() =>
                            handleSelectCatalogItem(
                              item.id,
                              item.name,
                              item.price,
                              item.dollarPrice,
                              item.badge,
                              item.desc,
                              item.applyKey,
                              item.id,
                              item.extra
                            )
                          }
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            item.equipped
                              ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                              : owned
                              ? 'border-slate-200 hover:border-indigo-300 bg-white'
                              : 'border-slate-200 hover:border-pink-400 bg-slate-50/60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-1 shadow-xs">
                              <WardrobeItemVisualPreview
                                itemId={item.id}
                                category={item.category}
                                primaryColor={item.primaryColor}
                                secondaryColor={item.secondaryColor}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                                  {item.badge}
                                </span>
                                {owned ? (
                                  <span className="text-[11px] font-black text-emerald-700 flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" /> {item.price === 0 ? 'FREE' : 'Owned'}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-black text-emerald-700">
                                    💵 ${item.dollarPrice}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-black text-slate-900 truncate">{item.name}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{item.desc}</div>
                            </div>
                          </div>

                          {!owned && (
                            <div className="flex gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() =>
                                  executePurchase(
                                    {
                                      id: item.id,
                                      name: item.name,
                                      category: 'clothes',
                                      price: item.price,
                                      dollarPrice: item.dollarPrice,
                                      badge: item.badge,
                                      desc: item.desc,
                                      previewColor: 'from-emerald-500 to-teal-600',
                                      applyKey: item.applyKey,
                                      applyValue: item.id,
                                      extraUpdates: item.extra
                                    },
                                    'dollars'
                                  )
                                }
                                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] cursor-pointer"
                              >
                                Buy 💵 ${item.dollarPrice}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ============================================================
                  TAB 4: 3D HEADGEAR, HAIR CLIPS, CROWNS & HEADPHONES
                 ============================================================ */}
              {mainTab === 'headgear' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HEADGEAR_ITEMS.map((item) => {
                    const owned = checkIsOwned(item.id, item.price);
                    const equipped = activePreview.hatStyle === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() =>
                          handleSelectCatalogItem(
                            item.id,
                            item.name,
                            item.price,
                            item.dollarPrice,
                            item.badge,
                            item.desc,
                            'hatStyle',
                            item.id
                          )
                        }
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          equipped
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                            : owned
                            ? 'border-slate-200 hover:border-indigo-300 bg-white'
                            : 'border-slate-200 hover:border-pink-400 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-1 shadow-xs">
                            <WardrobeItemVisualPreview
                              itemId={item.id}
                              category="headgear"
                              primaryColor={activePreview.hairColor}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                                {item.badge}
                              </span>
                              {owned ? (
                                <span className="text-[11px] font-black text-emerald-700 flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" /> {item.price === 0 ? 'FREE' : 'Owned'}
                                </span>
                              ) : (
                                <span className="text-[11px] font-black text-emerald-700">
                                  💵 ${item.dollarPrice}
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-black text-slate-900 truncate">{item.name}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{item.desc}</div>
                          </div>
                        </div>

                        {!owned && (
                          <div className="flex gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() =>
                                executePurchase(
                                  {
                                    id: item.id,
                                    name: item.name,
                                    category: 'headgear',
                                    price: item.price,
                                    dollarPrice: item.dollarPrice,
                                    badge: item.badge,
                                    desc: item.desc,
                                    previewColor: 'from-emerald-500 to-teal-600',
                                    applyKey: 'hatStyle',
                                    applyValue: item.id,
                                    extraUpdates: { hatStyle: item.id }
                                  },
                                  'dollars'
                                )
                              }
                              className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] cursor-pointer"
                            >
                              Buy 💵 ${item.dollarPrice}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ============================================================
                  TAB 5: 3D WEARABLE PROPS (GLASSES, SMARTWATCH, BACKPACK, WINGS)
                 ============================================================ */}
              {mainTab === 'props' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-600">
                      Equip multiple accessories together (Eyewear + Wristwatch + Backpack/Wings + Neckwear)
                    </span>
                    {activePreview.accessories.length > 0 && (
                      <button
                        type="button"
                        onClick={() => updateAvatarFields({ accessories: [], accessoryType: 'none', glassesStyle: 'None' })}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        Clear All Props
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ACCESSORY_ITEMS.map((item) => {
                      const owned = checkIsOwned(item.id, item.price);
                      const equipped = activePreview.accessories.includes(item.id);

                      const computeNextAccessories = () => {
                        const current = [...activePreview.accessories];
                        if (current.includes(item.id)) {
                          return current.filter((x) => x !== item.id);
                        }
                        // Replace same-slot prop so eyewear doesn't stack on eyewear
                        const sameSlotIds = ACCESSORY_ITEMS.filter((a) => a.slot === item.slot).map((a) => a.id);
                        const filtered = current.filter((x) => !sameSlotIds.includes(x));
                        return [...filtered, item.id];
                      };

                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            const nextAcc = computeNextAccessories();
                            handleSelectCatalogItem(
                              item.id,
                              item.name,
                              item.price,
                              item.dollarPrice,
                              item.badge,
                              item.desc,
                              'accessories',
                              nextAcc,
                              { accessories: nextAcc }
                            );
                          }}
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            equipped
                              ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                              : owned
                              ? 'border-slate-200 hover:border-indigo-300 bg-white'
                              : 'border-slate-200 hover:border-pink-400 bg-slate-50/60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-1 shadow-xs">
                              <WardrobeItemVisualPreview
                                itemId={item.id}
                                category="props"
                                primaryColor="#f59e0b"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                                  {item.badge} • {item.slot.toUpperCase()}
                                </span>
                                {owned ? (
                                  <span className="text-[11px] font-black text-emerald-700 flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" /> {equipped ? 'Equipped' : 'Owned'}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-black text-emerald-700">
                                    💵 ${item.dollarPrice}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-black text-slate-900 truncate">{item.name}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{item.desc}</div>
                            </div>
                          </div>

                          {!owned && (
                            <div className="flex gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextAcc = computeNextAccessories();
                                  executePurchase(
                                    {
                                      id: item.id,
                                      name: item.name,
                                      category: 'accessories',
                                      price: item.price,
                                      dollarPrice: item.dollarPrice,
                                      badge: item.badge,
                                      desc: item.desc,
                                      previewColor: 'from-emerald-500 to-teal-600',
                                      applyKey: 'accessories',
                                      applyValue: item.id,
                                      extraUpdates: { accessories: nextAcc }
                                    },
                                    'dollars'
                                  );
                                }}
                                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] cursor-pointer"
                              >
                                Buy 💵 ${item.dollarPrice}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ============================================================
                  TAB 6: 3D BICYCLES, SKATEBOARDS, SCOOTER & EXAM DESK
                 ============================================================ */}
              {mainTab === 'bikes' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                    <span className="block text-[11px] font-black uppercase text-slate-600">
                      Vehicle Custom Paint Color
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {CLOTHING_PALETTE.slice(0, 14).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updateAvatarFields({ bikeColor: hex })}
                          className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                            activePreview.bikeColor.toLowerCase() === hex.toLowerCase()
                              ? 'border-slate-950 scale-110 shadow'
                              : 'border-slate-200'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {VEHICLE_ITEMS.map((item) => {
                      const owned = checkIsOwned(item.id, item.price);
                      const equipped = activePreview.rideStyle === item.id;
                      return (
                        <div
                          key={item.id}
                          onClick={() =>
                            handleSelectCatalogItem(
                              item.id,
                              item.name,
                              item.price,
                              item.dollarPrice,
                              item.badge,
                              item.desc,
                              'rideStyle',
                              item.id,
                              {
                                rideStyle: item.id,
                                vehicleType:
                                  item.id === 'cruiser_bike' || item.id === 'gold_bike'
                                    ? 'bike'
                                    : item.id === 'skateboard' || item.id === 'scooter'
                                    ? 'skateboard'
                                    : 'none'
                              }
                            )
                          }
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                            equipped
                              ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                              : owned
                              ? 'border-slate-200 hover:border-indigo-300 bg-white'
                              : 'border-slate-200 hover:border-pink-400 bg-slate-50/60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-1 shadow-xs">
                              <WardrobeItemVisualPreview
                                itemId={item.id}
                                category="bikes"
                                primaryColor={activePreview.bikeColor}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                                  {item.badge}
                                </span>
                                {owned ? (
                                  <span className="text-[11px] font-black text-emerald-700 flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" /> {item.price === 0 ? 'FREE' : 'Owned'}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-black text-emerald-700">
                                    💵 ${item.dollarPrice}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-black text-slate-900 truncate">{item.name}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{item.desc}</div>
                            </div>
                          </div>

                          {!owned && (
                            <div className="flex gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() =>
                                  executePurchase(
                                    {
                                      id: item.id,
                                      name: item.name,
                                      category: 'vehicles',
                                      price: item.price,
                                      dollarPrice: item.dollarPrice,
                                      badge: item.badge,
                                      desc: item.desc,
                                      previewColor: 'from-emerald-500 to-teal-600',
                                      applyKey: 'rideStyle',
                                      applyValue: item.id,
                                      extraUpdates: {
                                        rideStyle: item.id,
                                        vehicleType:
                                          item.id === 'cruiser_bike' || item.id === 'gold_bike'
                                            ? 'bike'
                                            : 'skateboard'
                                      }
                                    },
                                    'dollars'
                                  )
                                }
                                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] cursor-pointer"
                              >
                                Buy 💵 ${item.dollarPrice}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ============================================================
                  TAB 7: FISHING BAGS (10 STARTER -> 25 MEDIUM -> 50 LARGE)
                 ============================================================ */}
              {mainTab === 'fish_bags' && (() => {
                const activeBagTier = resolveFishBagTier(ownedItems);
                return (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FishBagArtwork tierId={activeBagTier.tierId} className="w-14 h-14 shrink-0" />
                        <div>
                          <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-100">
                            Active Fishing Gear
                          </div>
                          <div className="text-lg font-black">
                            {activeBagTier.name} — Max {activeBagTier.capacity} Fish
                          </div>
                          <div className="text-xs text-cyan-50 mt-0.5">
                            Upgrade your Fish Bag here to carry up to 25 or 50 fish before selling at the Port Fish Market!
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5">
                      {FISH_BAG_SHOP_UPGRADES.map((bag) => {
                        const isStarter = bag.tierId === 'starter';
                        const isOwned =
                          isStarter ||
                          ownedItems.includes(bag.id) ||
                          (bag.tierId === 'medium' && ownedItems.includes('fish-bag-large'));
                        const isActiveTier = activeBagTier.tierId === bag.tierId;

                        return (
                          <div
                            key={bag.id}
                            className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                              isActiveTier
                                ? 'border-emerald-500 bg-gradient-to-r from-emerald-50/90 via-sky-50/70 to-white shadow-md'
                                : isOwned
                                ? 'border-sky-200 bg-white'
                                : 'border-sky-200 hover:border-amber-400 bg-sky-50/40'
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="w-16 h-16 rounded-2xl bg-sky-100/90 border border-sky-200 flex items-center justify-center shrink-0 shadow-xs">
                                <FishBagArtwork tierId={bag.tierId} className="w-13 h-13" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <span className="text-base font-black text-slate-900">
                                    {bag.name}
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-sky-100 text-sky-800 border border-sky-200">
                                    {bag.badge}
                                  </span>
                                  {isActiveTier && (
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-600 text-white">
                                      Active Capacity ({bag.capacity} Fish)
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-slate-600">
                                  {bag.desc}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center justify-end">
                              {isOwned ? (
                                <span className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 font-black text-xs flex items-center gap-1.5">
                                  <Check className="w-4 h-4" />
                                  <span>{isStarter ? 'Default Bag (10 Fish)' : 'Unlocked'}</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    executePurchase(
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
                                    )
                                  }
                                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm cursor-pointer shadow-md whitespace-nowrap"
                                >
                                  Buy Upgrade · 💵 ${bag.dollarPrice}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          SUB-MODAL A: 3D STUDENT ID CARD SNAPSHOT & PNG DOWNLOAD
         ==================================================================== */}
      {snapshotDataUrl && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600">
                OFFICIAL ERAVERSE 3D STUDENT ID
              </span>
              <button
                type="button"
                onClick={() => setSnapshotDataUrl(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border-2 border-indigo-100 bg-gradient-to-b from-sky-50 to-indigo-50 p-4 shadow-inner">
              <img
                src={snapshotDataUrl}
                alt="3D Student Avatar"
                className="w-56 h-56 object-contain mx-auto"
              />
              <div className="mt-2 pt-2 border-t border-indigo-200/60">
                <div className="text-lg font-black text-slate-900">{playerProfile.name}</div>
                <div className="text-xs font-bold text-indigo-600">{playerProfile.cohort} • Kỷ Nguyên Era</div>
              </div>
            </div>

            <div className="flex gap-2">
              <a
                href={snapshotDataUrl}
                download={`${(playerProfile.name || 'student').toLowerCase()}-3d-avatar.png`}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG Portrait</span>
              </a>
              <button
                type="button"
                onClick={() => setSnapshotDataUrl(null)}
                className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUB-MODAL B: COURSE-MATCHED VOCABULARY QUIZ (+$5 ERA DOLLARS REWARD)
         ==================================================================== */}
      {showQuizModal && shopQuizQuestions.length > 0 && (() => {
        const activeQuizItem = shopQuizQuestions[quizIndex % shopQuizQuestions.length];
        return (
          <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-300 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-xs">
                  ⚡ {resolvedShopCourse} BOOSTER QUIZ • +$5 💵 DOLLARS
                </span>
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-base font-black text-slate-900">
                {activeQuizItem.q}
              </h3>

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
                      className={`p-3.5 rounded-xl border-2 text-left font-bold text-xs transition-all cursor-pointer flex items-center justify-between ${
                        quizSelected === null
                          ? 'border-slate-200 hover:border-indigo-500 bg-slate-50'
                          : isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : isChosen
                          ? 'border-rose-500 bg-rose-50 text-rose-950'
                          : 'border-slate-200 opacity-60'
                      }`}
                    >
                      <span>{opt}</span>
                      {quizSelected !== null && isCorrect && (
                        <span className="text-emerald-700 font-black">+$5 💵</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && (
                <div className="p-3.5 rounded-2xl bg-slate-100 text-xs text-slate-700 space-y-2">
                  <p className="font-bold">{activeQuizItem.explanation}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIndex((prev) => (prev + 1) % shopQuizQuestions.length);
                        setQuizSelected(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-black text-xs cursor-pointer"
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

// ============================================================================
// 2. ERA GALLERY MODAL ("LIFE AT KỶ NGUYÊN ERA" PHOTOS & CAMPUS VIDEOS)
// ============================================================================
interface EraGalleryModalProps {
  isOpen: boolean;
  initialTab?: 'all' | 'photos' | 'videos';
  onClose: () => void;
}

export const EraGalleryModal: React.FC<EraGalleryModalProps> = ({
  isOpen,
  initialTab = 'all',
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'photos' | 'videos'>(initialTab);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; title: string; caption: string } | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-[2rem] max-w-6xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-cyan-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-700 via-teal-600 to-blue-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/25">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-cyan-200">
                ERAVERSE CAMPUS EXHIBITION HALL
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Era Gallery — Life at Kỷ Nguyên Era & Videos
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All Photos & Videos', icon: Sparkles },
                { id: 'photos', label: `Life at Kỷ Nguyên Era Photos (${ERA_GALLERY_PHOTOS.length})`, icon: ImageIcon },
                { id: 'videos', label: `Campus Highlight Videos (${ERA_GALLERY_VIDEOS.length})`, icon: Film }
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs border transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-500">
            Click any photo to enlarge or any video to watch in HD!
          </span>
        </div>

        {/* Content Scroll */}
        <div className="p-6 overflow-y-auto space-y-10 flex-1">
          {/* SECTION 1: LIFE AT KỶ NGUYÊN ERA PHOTOS */}
          {(activeTab === 'all' || activeTab === 'photos') && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-6">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Life at Kỷ Nguyên Era
                </h3>
                <p className="text-slate-500 text-sm sm:text-base mt-1">
                  A vibrant community of learners achieving their dreams together.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ERA_GALLERY_PHOTOS.map((photo, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLightboxPhoto(photo)}
                    className="group relative rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all cursor-pointer bg-slate-100 aspect-[4/3]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-teal-500 text-white px-2.5 py-0.5 rounded-full">
                          Kỷ Nguyên Era
                        </span>
                        <h4 className="text-white font-bold text-sm mt-1">{photo.title}</h4>
                        <p className="text-slate-200 text-xs line-clamp-2">{photo.caption}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: VIDEOS */}
          {(activeTab === 'all' || activeTab === 'videos') && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-6">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Videos</h3>
                <p className="text-slate-500 text-sm sm:text-base mt-1">
                  Watch highlights and stories from our campus.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {ERA_GALLERY_VIDEOS.map((video) => (
                  <div
                    key={video.id}
                    className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-lg border border-slate-200 bg-slate-950"
                  >
                    {playingVideoId !== video.id ? (
                      <div
                        className="absolute inset-0 cursor-pointer group"
                        onClick={() => setPlayingVideoId(video.id)}
                      >
                        <img
                          src={`https://drive.google.com/thumbnail?id=${video.id}&sz=w1000`}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 bg-slate-950/70 group-hover:bg-teal-600 rounded-full flex items-center justify-center transition-colors border-2 border-white/40 shadow-xl">
                            <Play className="w-7 h-7 text-white ml-1" fill="currentColor" />
                          </div>
                        </div>
                        <div className="absolute bottom-3 left-4 right-4 text-white font-bold text-xs truncate">
                          {video.title}
                        </div>
                      </div>
                    ) : (
                      <iframe
                        src={`https://drive.google.com/file/d/${video.id}/preview?autoplay=1&vq=hd1080`}
                        width="100%"
                        height="100%"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        title={video.title}
                        className="border-0 w-full h-full"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-950 rounded-3xl overflow-hidden border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              className="w-full max-h-[75vh] object-contain bg-black"
              referrerPolicy="no-referrer"
            />
            <div className="p-5 text-white">
              <h4 className="font-black text-lg">{lightboxPhoto.title}</h4>
              <p className="text-slate-300 text-sm mt-1">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. ERAGAMES ARCADE MODAL (HAMSTERENGLISH.ONLINE COMMUNITY HUB + BUBBLE ISLAND)
// ============================================================================
interface EraGamesModalProps {
  isOpen: boolean;
  eraGems: number;
  eraDollars?: number;
  studentCourse?: string;
  playerAvatar?: Partial<RealisticCharacterOptions>;
  onRewardGems: (gemsWon: number, xpWon: number, dollarsWon: number, gameTitle: string) => void;
  onOpenEraShop: () => void;
  onClose: () => void;
}

export const EraGamesModal: React.FC<EraGamesModalProps> = ({
  isOpen,
  eraGems,
  eraDollars = 0,
  studentCourse,
  onRewardGems,
  onOpenEraShop,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-[2rem] max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-purple-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-fuchsia-600 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/25 overflow-hidden">
              <img
                src="/assets/aistudio/image_44bb8d05.png"
                alt="Bubble Island"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-purple-200">
                ERAGAMES • HAMSTERENGLISH.ONLINE COMMUNITY HUB • BUBBLE ISLAND
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                EraGames — Community Hub & Bubble Island
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">

            <div className="flex items-center gap-2 bg-slate-950/85 border-2 border-emerald-400/80 rounded-2xl px-3.5 py-2">
              <span className="text-lg">💵</span>
              <div>
                <div className="text-[9px] font-bold uppercase text-emerald-300">Era Dollar</div>
                <div className="text-base font-black text-white tabular-nums">
                  {eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEraShop}
              className="bg-pink-500 hover:bg-pink-600 text-white font-black text-xs px-4 py-3 rounded-2xl shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Spend in EraSHOP</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Community Hub + Bubble Island Game */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50">
          <EraGamesHub
            initialCourse={studentCourse}
            externalDollars={eraDollars}
            externalGems={eraGems}
            onWalletReward={onRewardGems}
            onOpenEraShop={onOpenEraShop}
            onClose={onClose}
            compactModal={true}
          />
        </div>
      </div>
    </div>
  );
};

