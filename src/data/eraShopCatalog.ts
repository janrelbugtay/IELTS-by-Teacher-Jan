import { COMPANION_PETS, type PetSpeciesId } from '../utils/eraverseQuestsAndLife';
import { resolveFishBagTier } from '../components/EraFishingClubModal';

export interface EraShopItem {
  id: string;
  name: string;
  category: 'vehicles' | 'clothes' | 'belts' | 'accessories' | 'hair' | 'headgear' | 'bags' | 'fish_bags';
  subCategory?: 'eyewear' | 'headgear' | 'flair' | 'backpack' | 'fish_bag' | 'ride';
  tierLabel?: 'Tier I' | 'Tier II' | 'Tier III';
  perkLabel?: string;
  price: number;
  dollarPrice?: number;
  badge: string;
  desc: string;
  previewColor: string;
  accentHex?: string;
  applyKey: string;
  applyValue: string;
  shirtColorOverride?: string;
  pantsColorOverride?: string;
  extraUpdates?: Record<string, any>;
}

export interface ActiveCampusPerks {
  speedMult: number;
  speedBonusPct: number;
  xpBonusPct: number;
  dollarBonusPct: number;
  fishSellBonusPct: number;
  fishBagCapacity: number;
  fishBagName: string;
  activeSummary: string[];
}

export function resolveActiveCampusPerks(
  profile: { vehicleType?: string; rideStyle?: string; bagType?: string } | null | undefined,
  ownedItems: string[] = [],
  equippedPetId?: PetSpeciesId | null
): ActiveCampusPerks {
  const rawRide = String(profile?.vehicleType || profile?.rideStyle || 'none').toLowerCase();
  let speedMult = 1.0;
  let speedBonusPct = 0;
  if (rawRide === 'pro_bike' || rawRide === 'gold_bike') {
    speedMult = 1.85;
    speedBonusPct = 85;
  } else if (rawRide === 'bike' || rawRide === 'cruiser_bike') {
    speedMult = 1.65;
    speedBonusPct = 65;
  } else if (rawRide === 'scooter') {
    speedMult = 1.55;
    speedBonusPct = 55;
  } else if (rawRide === 'skateboard') {
    speedMult = 1.45;
    speedBonusPct = 45;
  }

  const rawBag = String(profile?.bagType || 'none').toLowerCase();
  let xpBonusPct = 0;
  let dollarBonusPct = 0;
  let fishSellBonusPct = 0;

  if (rawBag === 'tech_pack') {
    xpBonusPct += 15;
    dollarBonusPct += 10;
  } else if (rawBag === 'explorer_pack') {
    xpBonusPct += 10;
    dollarBonusPct += 5;
  } else if (rawBag === 'daypack') {
    xpBonusPct += 5;
  }

  if (equippedPetId) {
    const pet = COMPANION_PETS.find((p) => p.id === equippedPetId);
    if (pet) {
      xpBonusPct += pet.xpBonusPct;
      dollarBonusPct += pet.dollarBonusPct;
      fishSellBonusPct += pet.fishSellBonusPct;
    }
  }

  const fishTier = resolveFishBagTier(ownedItems);
  const activeSummary: string[] = [];
  if (speedBonusPct > 0) activeSummary.push(`+${speedBonusPct}% Speed`);
  if (xpBonusPct > 0) activeSummary.push(`+${xpBonusPct}% XP`);
  if (dollarBonusPct > 0) activeSummary.push(`+${dollarBonusPct}% Dollars`);
  if (fishSellBonusPct > 0) activeSummary.push(`+${fishSellBonusPct}% Fish Value`);
  activeSummary.push(`${fishTier.capacity} Fish Bag`);

  return {
    speedMult,
    speedBonusPct,
    xpBonusPct,
    dollarBonusPct,
    fishSellBonusPct,
    fishBagCapacity: fishTier.capacity,
    fishBagName: fishTier.name,
    activeSummary
  };
}

const SHOP_ITEM_ALIASES: Record<string, string[]> = {
  'acc-round-glasses': ['round_glasses'],
  'acc-rect-glasses': ['rect_glasses'],
  'acc-shades': ['aviator_sun', 'aviator_shades', 'shades'],
  'acc-sport-shades': ['sport_shades'],
  'acc-star-shades': ['star_shades'],
  'acc-visor': ['cyber_visor'],
  'hat-cap': ['baseball_cap', 'cap'],
  'hat-beanie': ['beanie'],
  'hat-bow': ['bow'],
  'hat-headband': ['headband'],
  'hat-beret': ['beret'],
  'hat-headphones': ['cat_headphones', 'headphones'],
  'hat-cat-ears': ['cat_ears'],
  'hat-grad': ['grad_cap', 'grad'],
  'hat-crown': ['gold_crown', 'crown'],
  'hat-halo': ['angel_halo', 'halo'],
  'acc-scarf': ['scarf'],
  'acc-medal': ['medal'],
  'acc-wings': ['angel_wings', 'wings'],
  'bag-daypack': ['daypack'],
  'bag-explorer': ['explorer_pack'],
  'bag-tech': ['tech_pack'],
  'vehicle-skateboard': ['skateboard'],
  'vehicle-scooter': ['scooter'],
  'vehicle-bike': ['cruiser_bike', 'bike'],
  'vehicle-pro-bike': ['gold_bike', 'pro_bike'],
  'fish-bag-medium': ['fish-bag-large']
};

export function isShopItemIdOwned(itemId: string, ownedIds: string[]): boolean {
  if (!ownedIds || ownedIds.length === 0) return false;
  if (ownedIds.includes(itemId)) return true;
  const aliases = SHOP_ITEM_ALIASES[itemId];
  return Boolean(aliases && aliases.some((a) => ownedIds.includes(a)));
}

export function sanitizeEquippedGearByOwnership<T extends Record<string, any>>(
  profile: T,
  ownedIds: string[] = []
): T {
  const cleanOwned = Array.isArray(ownedIds) ? ownedIds : [];
  const next: Record<string, any> = { ...profile };

  const ownsApplyValue = (applyKey: string, val: string): boolean => {
    const target = val.toLowerCase().trim();
    if (!target || target === 'none') return false;
    return ERASHOP_CATALOG.some((item) => {
      if (item.applyKey !== applyKey) return false;
      const itemVal = String(item.applyValue || '').toLowerCase();
      const matchesVal =
        itemVal === target ||
        (itemVal === 'aviator_shades' && (target === 'shades' || target === 'aviator_sun')) ||
        (itemVal === 'wings' && target === 'angel_wings');
      return matchesVal && isShopItemIdOwned(item.id, cleanOwned);
    });
  };

  // Eyewear (accessoryType / glassesStyle / legacy accessories array)
  const rawAcc = String(next.accessoryType || 'none').toLowerCase().trim();
  const rawGlasses = String(next.glassesStyle || 'none').toLowerCase().trim();
  const resolvedEyewear =
    rawAcc && rawAcc !== 'none'
      ? rawAcc
      : rawGlasses && rawGlasses !== 'none'
      ? rawGlasses
      : 'none';
  if (!ownsApplyValue('accessoryType', resolvedEyewear)) {
    next.accessoryType = 'none';
    next.glassesStyle = 'None';
  }
  next.accessories = Array.isArray(next.accessories)
    ? next.accessories.filter((a: string) => ownsApplyValue('accessoryType', String(a)))
    : [];

  // Headgear (hatType / hatStyle — strips legacy sprout_clip or unbought crowns/hats)
  const rawHat = String(next.hatType || next.hatStyle || 'none').toLowerCase().trim();
  const normalizedHat =
    rawHat === 'baseball_cap'
      ? 'cap'
      : rawHat === 'gold_crown'
      ? 'crown'
      : rawHat === 'angel_halo'
      ? 'halo'
      : rawHat === 'cat_headphones'
      ? 'headphones'
      : rawHat === 'grad_cap'
      ? 'grad'
      : rawHat;
  if (!ownsApplyValue('hatType', normalizedHat)) {
    next.hatType = 'none';
    next.hatStyle = 'none';
  } else {
    next.hatType = normalizedHat;
    next.hatStyle = normalizedHat;
  }

  // Bags & Flair (bagType)
  const rawBag = String(next.bagType || 'none').toLowerCase().trim();
  if (!ownsApplyValue('bagType', rawBag)) {
    next.bagType = 'none';
  }

  // Rides / Vehicles (vehicleType / rideStyle)
  const rawVehicle = String(next.vehicleType || next.rideStyle || 'none').toLowerCase().trim();
  const normalizedRide =
    rawVehicle === 'cruiser_bike'
      ? 'bike'
      : rawVehicle === 'gold_bike'
      ? 'pro_bike'
      : rawVehicle;
  if (!ownsApplyValue('vehicleType', normalizedRide)) {
    next.vehicleType = 'none';
    next.rideStyle = 'none';
  } else {
    next.vehicleType = normalizedRide;
  }

  return next as T;
}

export const ERASHOP_CATALOG: EraShopItem[] = [
  // =========================================================================
  // 1. ACCESSORIES — EYEWEAR (Strictly locked until purchased)
  // =========================================================================
  {
    id: 'acc-round-glasses',
    name: 'Classic Round Glasses',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier I',
    perkLabel: '3D Mounted Eyewear',
    price: 15,
    dollarPrice: 15,
    badge: 'Tier I · Eyewear',
    desc: 'Minimalist thin-rimmed study glasses crafted for campus reading.',
    previewColor: 'from-slate-600 to-slate-800',
    accentHex: '#334155',
    applyKey: 'accessoryType',
    applyValue: 'round_glasses',
    extraUpdates: { glassesStyle: 'round_glasses' }
  },
  {
    id: 'acc-rect-glasses',
    name: 'Academy Slate Frames',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier I',
    perkLabel: '3D Mounted Eyewear',
    price: 18,
    dollarPrice: 18,
    badge: 'Tier I · Eyewear',
    desc: 'Structured rectangular optical frames in matte charcoal.',
    previewColor: 'from-zinc-700 to-slate-900',
    accentHex: '#1E293B',
    applyKey: 'accessoryType',
    applyValue: 'rect_glasses',
    extraUpdates: { glassesStyle: 'rect_glasses' }
  },
  {
    id: 'acc-shades',
    name: 'Gold Aviator Shades',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier II',
    perkLabel: '3D Sun Protection',
    price: 24,
    dollarPrice: 24,
    badge: 'Tier II · Sunglasses',
    desc: 'Obsidian lenses set in brushed gold frames for sunny quad walks.',
    previewColor: 'from-amber-500 to-slate-900',
    accentHex: '#D97706',
    applyKey: 'accessoryType',
    applyValue: 'aviator_shades',
    extraUpdates: { glassesStyle: 'aviator_shades' }
  },
  {
    id: 'acc-sport-shades',
    name: 'Sport Horizon Shades',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier II',
    perkLabel: '3D Athletic Shades',
    price: 26,
    dollarPrice: 26,
    badge: 'Tier II · Sunglasses',
    desc: 'Sleek wrap-around sunglasses built for beach fishing and football.',
    previewColor: 'from-sky-600 to-slate-900',
    accentHex: '#0284C7',
    applyKey: 'accessoryType',
    applyValue: 'sport_shades',
    extraUpdates: { glassesStyle: 'sport_shades' }
  },
  {
    id: 'acc-star-shades',
    name: 'Rose Tint Sunglasses',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier II',
    perkLabel: '3D Boutique Shades',
    price: 28,
    dollarPrice: 28,
    badge: 'Tier II · Sunglasses',
    desc: 'Signature rose-berry tinted shades straight from ERA SHOP.',
    previewColor: 'from-pink-500 to-rose-700',
    accentHex: '#DB2777',
    applyKey: 'accessoryType',
    applyValue: 'star_shades',
    extraUpdates: { glassesStyle: 'star_shades' }
  },
  {
    id: 'acc-visor',
    name: 'Holographic Cyber Visor',
    category: 'accessories',
    subCategory: 'eyewear',
    tierLabel: 'Tier III',
    perkLabel: 'Luminous 3D Visor',
    price: 42,
    dollarPrice: 42,
    badge: 'Tier III · Futuristic',
    desc: 'Translucent electric-cyan visor for arcade and campus champions.',
    previewColor: 'from-cyan-400 to-blue-700',
    accentHex: '#06B6D4',
    applyKey: 'accessoryType',
    applyValue: 'cyber_visor',
    extraUpdates: { glassesStyle: 'cyber_visor' }
  },

  // =========================================================================
  // 2. ACCESSORIES — HEADGEAR
  // =========================================================================
  {
    id: 'hat-cap',
    name: 'Campus Sport Cap',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier I',
    perkLabel: '3D Headgear',
    price: 20,
    dollarPrice: 20,
    badge: 'Tier I · Headgear',
    desc: 'Curved-brim baseball cap matched cleanly to your uniform colors.',
    previewColor: 'from-blue-600 to-indigo-700',
    accentHex: '#2563EB',
    applyKey: 'hatType',
    applyValue: 'cap',
    extraUpdates: { hatStyle: 'cap' }
  },
  {
    id: 'hat-beanie',
    name: 'Cozy Knit Beanie',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier I',
    perkLabel: '3D Headgear',
    price: 22,
    dollarPrice: 22,
    badge: 'Tier I · Headgear',
    desc: 'Soft cuffed beanie topped with a contrast pom-pom.',
    previewColor: 'from-emerald-500 to-teal-700',
    accentHex: '#0D9488',
    applyKey: 'hatType',
    applyValue: 'beanie',
    extraUpdates: { hatStyle: 'beanie' }
  },
  {
    id: 'hat-bow',
    name: 'Silk Ribbon Bow',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier I',
    perkLabel: '3D Hair Accessory',
    price: 18,
    dollarPrice: 18,
    badge: 'Tier I · Hair Bow',
    desc: 'Classic satin hair ribbon bow tailored for academy uniforms.',
    previewColor: 'from-rose-400 to-pink-600',
    accentHex: '#EC4899',
    applyKey: 'hatType',
    applyValue: 'bow',
    extraUpdates: { hatStyle: 'bow' }
  },
  {
    id: 'hat-headband',
    name: 'Studio Hair Headband',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier I',
    perkLabel: '3D Hair Accessory',
    price: 16,
    dollarPrice: 16,
    badge: 'Tier I · Headband',
    desc: 'Clean sculpted headband that frames your hairstyle neatly.',
    previewColor: 'from-violet-500 to-purple-700',
    accentHex: '#7C3AED',
    applyKey: 'hatType',
    applyValue: 'headband',
    extraUpdates: { hatStyle: 'headband' }
  },
  {
    id: 'hat-beret',
    name: 'Rose Studio Beret',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier II',
    perkLabel: '3D Boutique Hat',
    price: 26,
    dollarPrice: 26,
    badge: 'Tier II · Headgear',
    desc: 'Tilted crimson-rose wool beret for gallery and café strolls.',
    previewColor: 'from-rose-600 to-pink-800',
    accentHex: '#BE185D',
    applyKey: 'hatType',
    applyValue: 'beret',
    extraUpdates: { hatStyle: 'beret' }
  },
  {
    id: 'hat-headphones',
    name: 'Studio Over-Ear Headphones',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier II',
    perkLabel: '3D Audio Gear',
    price: 32,
    dollarPrice: 32,
    badge: 'Tier II · Audio',
    desc: 'Sleek matte wireless headphones built for listening practice.',
    previewColor: 'from-teal-500 to-cyan-700',
    accentHex: '#0891B2',
    applyKey: 'hatType',
    applyValue: 'headphones',
    extraUpdates: { hatStyle: 'headphones' }
  },
  {
    id: 'hat-cat-ears',
    name: 'Playful Cat Ears',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier II',
    perkLabel: '3D Fun Headgear',
    price: 30,
    dollarPrice: 30,
    badge: 'Tier II · Playful',
    desc: 'Cute twin cat ears color-matched to your character’s hair.',
    previewColor: 'from-fuchsia-500 to-pink-600',
    accentHex: '#D946EF',
    applyKey: 'hatType',
    applyValue: 'cat_ears',
    extraUpdates: { hatStyle: 'cat_ears' }
  },
  {
    id: 'hat-grad',
    name: 'Scholar Graduation Cap',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier III',
    perkLabel: '3D Honor Headgear',
    price: 38,
    dollarPrice: 38,
    badge: 'Tier III · Scholar',
    desc: 'Classic academy mortarboard with a swinging gold honor tassel.',
    previewColor: 'from-indigo-700 to-slate-900',
    accentHex: '#4338CA',
    applyKey: 'hatType',
    applyValue: 'grad',
    extraUpdates: { hatStyle: 'grad' }
  },
  {
    id: 'hat-crown',
    name: 'Royal Champion Crown',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier III',
    perkLabel: '3D Prestige Crown',
    price: 48,
    dollarPrice: 48,
    badge: 'Tier III · Prestige',
    desc: 'Polished five-point golden crown earned by top EraVerse scholars.',
    previewColor: 'from-amber-400 to-yellow-600',
    accentHex: '#EAB308',
    applyKey: 'hatType',
    applyValue: 'crown',
    extraUpdates: { hatStyle: 'crown' }
  },
  {
    id: 'hat-halo',
    name: 'Radiant Floating Halo',
    category: 'accessories',
    subCategory: 'headgear',
    tierLabel: 'Tier III',
    perkLabel: '3D Mythic Ring',
    price: 60,
    dollarPrice: 60,
    badge: 'Tier III · Mythic',
    desc: 'Golden ring of light hovering smoothly above your character.',
    previewColor: 'from-yellow-400 to-amber-500',
    accentHex: '#F59E0B',
    applyKey: 'hatType',
    applyValue: 'halo',
    extraUpdates: { hatStyle: 'halo' }
  },

  // =========================================================================
  // 3. ACCESSORIES — FLAIR & BACKWEAR
  // =========================================================================
  {
    id: 'acc-scarf',
    name: 'Academy Knit Scarf',
    category: 'accessories',
    subCategory: 'flair',
    tierLabel: 'Tier I',
    perkLabel: '3D Neckwear',
    price: 22,
    dollarPrice: 22,
    badge: 'Tier I · Flair',
    desc: 'Warm woven scarf draped cleanly over your uniform collar.',
    previewColor: 'from-orange-500 to-red-600',
    accentHex: '#EA580C',
    applyKey: 'bagType',
    applyValue: 'scarf'
  },
  {
    id: 'acc-medal',
    name: 'Gold Honor Medal',
    category: 'accessories',
    subCategory: 'flair',
    tierLabel: 'Tier II',
    perkLabel: '3D Scholar Award',
    price: 34,
    dollarPrice: 34,
    badge: 'Tier II · Award',
    desc: 'Gleaming gold medal on an academy ribbon worn over your chest.',
    previewColor: 'from-amber-500 to-orange-600',
    accentHex: '#D97706',
    applyKey: 'bagType',
    applyValue: 'medal'
  },
  {
    id: 'acc-wings',
    name: 'Feathered Valkyrie Wings',
    category: 'accessories',
    subCategory: 'flair',
    tierLabel: 'Tier III',
    perkLabel: '3D Luminous Wings',
    price: 65,
    dollarPrice: 65,
    badge: 'Tier III · Legendary',
    desc: 'Sculpted white feathered wings mounted cleanly to your back.',
    previewColor: 'from-sky-400 to-indigo-500',
    accentHex: '#38BDF8',
    applyKey: 'bagType',
    applyValue: 'wings'
  },

  // =========================================================================
  // 4. WEARABLE 3D BACKPACKS (REAL XP & ERA DOLLAR PERKS!)
  // =========================================================================
  {
    id: 'bag-daypack',
    name: 'Canvas Campus Daypack',
    category: 'bags',
    subCategory: 'backpack',
    tierLabel: 'Tier I',
    perkLabel: '+5% Campus XP',
    price: 28,
    dollarPrice: 28,
    badge: 'Tier I · +5% XP',
    desc: 'Warm amber canvas school backpack with leather straps. Boosts all Campus XP by +5%.',
    previewColor: 'from-amber-500 to-orange-600',
    accentHex: '#D97706',
    applyKey: 'bagType',
    applyValue: 'daypack'
  },
  {
    id: 'bag-explorer',
    name: 'Campus Explorer Pack',
    category: 'bags',
    subCategory: 'backpack',
    tierLabel: 'Tier II',
    perkLabel: '+10% XP · +5% Dollars',
    price: 52,
    dollarPrice: 52,
    badge: 'Tier II · +10% XP · +5% $',
    desc: 'Teal field backpack with gold buckles & side water bottle. Boosts XP +10% and Era Dollars +5%.',
    previewColor: 'from-teal-600 to-emerald-700',
    accentHex: '#0F766E',
    applyKey: 'bagType',
    applyValue: 'explorer_pack'
  },
  {
    id: 'bag-tech',
    name: 'Scholar Tech Pack',
    category: 'bags',
    subCategory: 'backpack',
    tierLabel: 'Tier III',
    perkLabel: '+15% XP · +10% Dollars',
    price: 82,
    dollarPrice: 82,
    badge: 'Tier III · +15% XP · +10% $',
    desc: 'Matte-obsidian hardshell pack with cyan LED strip. Grants +15% Campus XP and +10% Era Dollars.',
    previewColor: 'from-slate-800 to-cyan-600',
    accentHex: '#06B6D4',
    applyKey: 'bagType',
    applyValue: 'tech_pack'
  },

  // =========================================================================
  // 5. BIKES & RIDES (REAL TIERED CAMPUS SPEED BOOSTS!)
  // =========================================================================
  {
    id: 'vehicle-skateboard',
    name: 'Pro Street Skateboard',
    category: 'vehicles',
    subCategory: 'ride',
    tierLabel: 'Tier I',
    perkLabel: '+45% Move Speed',
    price: 40,
    dollarPrice: 40,
    badge: 'Tier I · +45% Speed',
    desc: 'Maple street deck with urethane wheels for swift quad cruising.',
    previewColor: 'from-rose-500 to-orange-500',
    accentHex: '#F97316',
    applyKey: 'vehicleType',
    applyValue: 'skateboard',
    extraUpdates: { rideStyle: 'skateboard' }
  },
  {
    id: 'vehicle-scooter',
    name: 'Electric Kick Scooter',
    category: 'vehicles',
    subCategory: 'ride',
    tierLabel: 'Tier II',
    perkLabel: '+55% Move Speed',
    price: 52,
    dollarPrice: 52,
    badge: 'Tier II · +55% Speed',
    desc: 'Agile urban kick scooter for zipping between classrooms and shops.',
    previewColor: 'from-sky-500 to-indigo-600',
    accentHex: '#0284C7',
    applyKey: 'vehicleType',
    applyValue: 'scooter',
    extraUpdates: { rideStyle: 'scooter' }
  },
  {
    id: 'vehicle-bike',
    name: 'City Cruiser Bicycle',
    category: 'vehicles',
    subCategory: 'ride',
    tierLabel: 'Tier II',
    perkLabel: '+65% Move Speed',
    price: 65,
    dollarPrice: 65,
    badge: 'Tier II · +65% Speed',
    desc: 'Classic step-through 3D bicycle with chrome rims and rapid travel speed.',
    previewColor: 'from-emerald-500 to-teal-600',
    accentHex: '#10B981',
    applyKey: 'vehicleType',
    applyValue: 'bike',
    extraUpdates: { rideStyle: 'cruiser_bike' }
  },
  {
    id: 'vehicle-pro-bike',
    name: 'Pro Gold Aero Bike',
    category: 'vehicles',
    subCategory: 'ride',
    tierLabel: 'Tier III',
    perkLabel: '+85% Move Speed',
    price: 95,
    dollarPrice: 95,
    badge: 'Tier III · +85% Speed',
    desc: 'Championship metallic-gold racing bicycle — fastest ride on EraVerse campus.',
    previewColor: 'from-amber-400 to-yellow-600',
    accentHex: '#EAB308',
    applyKey: 'vehicleType',
    applyValue: 'pro_bike',
    extraUpdates: { rideStyle: 'gold_bike' }
  },

  // =========================================================================
  // 6. FISHING BAGS (CAPACITY UPGRADES FOR BEACH & ISLAND FISHING)
  // =========================================================================
  {
    id: 'fish-bag-medium',
    name: 'Medium Fish Bag',
    category: 'fish_bags',
    subCategory: 'fish_bag',
    tierLabel: 'Tier II',
    perkLabel: '25 Fish Capacity',
    price: 35,
    dollarPrice: 35,
    badge: 'Tier II · 25 Fish Max',
    desc: 'Upgrades your ocean Fish Bag from 10 to 25 fish before selling at the Port Fish Market.',
    previewColor: 'from-sky-500 to-blue-600',
    accentHex: '#0284C7',
    applyKey: 'fishBagTier',
    applyValue: 'medium'
  },
  {
    id: 'fish-bag-large',
    name: 'Large Fish Bag',
    category: 'fish_bags',
    subCategory: 'fish_bag',
    tierLabel: 'Tier III',
    perkLabel: '50 Fish Capacity',
    price: 75,
    dollarPrice: 75,
    badge: 'Tier III · 50 Fish Max',
    desc: 'Master Angler Fish Bag holding up to 50 fish across all coastal islands and reefs.',
    previewColor: 'from-amber-400 to-orange-500',
    accentHex: '#F59E0B',
    applyKey: 'fishBagTier',
    applyValue: 'large'
  }
];

export const FISH_BAG_SHOP_UPGRADES: Array<{
  id: 'fish-bag-starter' | 'fish-bag-medium' | 'fish-bag-large';
  tierId: 'starter' | 'medium' | 'large';
  tierLabel: 'Tier I' | 'Tier II' | 'Tier III';
  name: string;
  capacity: number;
  dollarPrice: number;
  badge: string;
  desc: string;
}> = [
  {
    id: 'fish-bag-starter',
    tierId: 'starter',
    tierLabel: 'Tier I',
    name: 'Starter Fish Bag',
    capacity: 10,
    dollarPrice: 0,
    badge: '10 Fish Max · Included',
    desc: 'Included for all students. Carries up to 10 caught fish before visiting the Fish Market.'
  },
  {
    id: 'fish-bag-medium',
    tierId: 'medium',
    tierLabel: 'Tier II',
    name: 'Medium Fish Bag',
    capacity: 25,
    dollarPrice: 35,
    badge: '25 Fish Max · +15 Slots',
    desc: 'Carry up to 25 fish per trip — ideal for Coral Cove and Emerald Atoll voyages.'
  },
  {
    id: 'fish-bag-large',
    tierId: 'large',
    tierLabel: 'Tier III',
    name: 'Large Fish Bag',
    capacity: 50,
    dollarPrice: 75,
    badge: '50 Fish Max · Master Angler',
    desc: 'Top-tier fishing creel holding 50 fish at once for high-value Golden Reef hauls.'
  }
];
