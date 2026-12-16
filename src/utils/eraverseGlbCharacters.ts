import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export type BaseGlbModelId = 'mia' | 'mike' | 'annie';
export type GlbAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
  | 'wave'
  | 'dance'
  | 'cheer'
  | 'kick'
  | 'swing'
  | 'crouch'
  | 'jump'
  | 'fish_hold'
  | 'fish_cast'
  | 'fish_reel'
  | 'tennis_hold'
  | 'save';

export interface GlbAvatarInputOpts {
  id?: string;
  name?: string;
  fullName?: string;
  cohort?: string;
  gender?: string;
  shirtColor?: string;
  topColor?: string;
  hairColor?: string;
  skinColor?: string;
  skinTone?: string;
  eyeColor?: string;
  pantsColor?: string;
  bottomColor?: string;
  shoeColor?: string;
  hatType?: string;
  hatStyle?: string;
  accessoryType?: string;
  glassesStyle?: string;
  bagType?: string;
  backGear?: string;
  vehicleType?: string;
  rideStyle?: string;
  bodyType?: string;
  /** When false (default for unowned NPCs), strips all shop accessories so characters wear clean uniforms only. */
  allowShopGear?: boolean;
}

export interface UniqueGlbCharacterStyle {
  key: string;
  gender: 'boy' | 'girl';
  baseModel: BaseGlbModelId;
  skinHex: string;
  eyeHex: string;
  hairHex: string;
  topHex: string;
  bottomHex: string;
  shoeHex: string;
  accentHex: string;
  eyewear:
    | 'none'
    | 'round_glasses'
    | 'rect_glasses'
    | 'aviator_shades'
    | 'sport_shades'
    | 'star_shades'
    | 'cyber_visor';
  headwear:
    | 'none'
    | 'cap'
    | 'crown'
    | 'grad'
    | 'headphones'
    | 'bow'
    | 'headband'
    | 'beanie'
    | 'beret'
    | 'cat_ears'
    | 'halo';
  backGear:
    | 'none'
    | 'backpack'
    | 'daypack'
    | 'explorer_pack'
    | 'tech_pack'
    | 'scarf'
    | 'medal'
    | 'wings';
  blushStrength: number;
  heightScale: number;
  widthScale: number;
}

export interface GlbAvatarController {
  style: UniqueGlbCharacterStyle;
  container: THREE.Group;
  isLoaded: () => boolean;
  setAnimState: (state: GlbAnimState, forceRestart?: boolean, moveSpeed?: number) => void;
  getRightHandBone: () => THREE.Object3D | null;
  update: (dt: number) => void;
  dispose: () => void;
}

// ============================================================================
// 1. AUTOMATIC BOY / GIRL NAME CLASSIFIER (ENGLISH + VIETNAMESE)
// ============================================================================
const GIRL_NAMES = new Set([
  'suzie', 'sophia', 'may', 'emily', 'hailey', 'trang', 'uyen', 'ngan', 'annie',
  'aisha', 'rustina', 'kim', 'hannah', 'nhi', 'tracy', 'candy', 'mia', 'lisa',
  'anna', 'amy', 'emma', 'chloe', 'lily', 'jenny', 'ruby', 'bella', 'grace',
  'luna', 'sarah', 'sara', 'alice', 'olivia', 'ava', 'ella', 'claire', 'zoe',
  'zoey', 'kate', 'katy', 'katie', 'jennifer', 'jessica', 'rose', 'daisy', 'iris',
  'ivy', 'sunny', 'mint', 'linh', 'ngoc', 'vy', 'tram', 'thao', 'my', 'phuong',
  'huong', 'quynh', 'chi', 'han', 'mai', 'lan', 'van', 'truc', 'yen', 'thuy',
  'nguyet', 'nhu', 'diem', 'hanh', 'hoa', 'hong', 'ly', 'nhung', 'oanh', 'quyen',
  'thu', 'tien', 'trinh', 'xuan', 'min', 'mimi', 'mina', 'yuna', 'hana', 'cherry',
  'elsa', 'elena', 'elise', 'clara', 'natalie', 'nicole', 'rachel', 'helen', 'julia',
  'vicky', 'wendy', 'bonnie', 'molly', 'cindy', 'kelly', 'megan', 'stella', 'melody',
  'joyce', 'angel', 'angela', 'vivian', 'diana', 'fiona', 'tina', 'nina', 'gina',
  'jolie', 'kylie', 'peach', 'berry', 'eliza', 'lucy', 'selena', 'ariel', 'jasmine',
  'sophie', 'scarlett', 'violet', 'hazel', 'amber', 'kitty', 'boba', 'mira', 'aria',
  'naomi', 'chibi', 'sally', 'judy', 'betty', 'dora', 'momo', 'kiki', 'lulu', 'nana',
  'vi', 'tuyen', 'diep', 'chau', 'dao', 'gam', 'giang', 'ha', 'khue', 'kieu', 'le',
  'lien', 'lieu', 'loan', 'nga', 'nha', 'phung', 'suong', 'tam', 'tham', 'thanh',
  'tho', 'tuyet', 'tuong', 'duyen', 'cam', 'bich', 'cat', 'cuc', 'que', 'quyn'
]);

const BOY_NAMES = new Set([
  'kai', 'jack', 'jack2', 'dragon', 'billy', 'charlie', 'loyd', 'lloyd', 'tim',
  'mike', 'dan', 'dat', 'tom', 'vinh', 'jan', 'minh', 'khang', 'khoa', 'huy',
  'nam', 'long', 'binh', 'phuc', 'phat', 'son', 'bao', 'duc', 'hung', 'quang',
  'tuan', 'kiet', 'tri', 'dung', 'duy', 'hoang', 'khai', 'lam', 'loc', 'manh',
  'nghia', 'nhan', 'nhat', 'phong', 'phu', 'quan', 'quoc', 'sang', 'tai', 'tan',
  'thang', 'thien', 'thinh', 'toan', 'trong', 'trung', 'tu', 'tung', 'viet', 'vu',
  'cuong', 'hai', 'hieu', 'alex', 'leo', 'ben', 'max', 'sam', 'lucas', 'kevin',
  'david', 'henry', 'ryan', 'ethan', 'daniel', 'peter', 'tony', 'ken', 'jay',
  'harry', 'james', 'john', 'jason', 'justin', 'eric', 'adam', 'owen', 'noah',
  'liam', 'mason', 'logan', 'jacob', 'william', 'oliver', 'elijah', 'aiden',
  'dylan', 'nathan', 'caleb', 'chris', 'marcus', 'victor', 'oscar', 'felix',
  'simon', 'nick', 'steve', 'bruce', 'frank', 'george', 'paul', 'mark', 'luke',
  'mateo', 'theo', 'arthur', 'edward', 'thomas', 'charles', 'andrew', 'joshua',
  'isaac', 'evan', 'gavin', 'cole', 'chase', 'kyle', 'tyler', 'brian', 'derek',
  'ivan', 'alan', 'ray', 'roy', 'carl', 'dean', 'neil', 'sean', 'ian', 'troy',
  'pixel', 'coach', 'keeper', 'proctor', 'teacher', 'mr', 'sir', 'bo', 'bi',
  'bin', 'kenji', 'hiro', 'ren', 'sora', 'riku', 'zack', 'zach', 'cody',
  'toby', 'finn', 'milo', 'jude', 'ezra', 'axel', 'ace', 'rex', 'bobby', 'ricky',
  'danny', 'tommy', 'jimmy', 'johnny', 'teddy', 'eddie', 'fred', 'albert', 'ronaldo', 'messi',
  'michael', 'mike', 'luis', 'gabriel', 'rafael', 'miguel', 'diego', 'carlos', 'jose', 'juan',
  'antonio', 'jorge', 'pedro', 'pablo', 'eduardo', 'fernando', 'ricardo', 'roberto', 'alejandro',
  'sebastian', 'julian', 'adrian', 'damian', 'christian', 'nicholas', 'jonathan', 'benjamin',
  'samuel', 'matthew', 'anthony', 'joseph', 'christopher', 'patrick', 'brandon', 'aaron', 'austin',
  'jordan', 'cameron', 'hunter', 'connor', 'landon', 'brayden', 'jackson', 'carter', 'wyatt',
  'jayden', 'grayson', 'nolan', 'roman', 'eli', 'dominic', 'xavier', 'cooper', 'brody', 'zachary',
  'stephen', 'steven', 'timothy', 'richard', 'jeffrey', 'scott', 'gregory', 'raymond', 'vincent',
  'kenneth', 'ronald', 'donald', 'gary', 'larry', 'dennis', 'jerry', 'terry', 'keith', 'roger',
  'ralph', 'bryan', 'wayne', 'randy', 'phillip', 'philip', 'bradley', 'jesse', 'craig', 'shawn',
  'todd', 'chad', 'brett', 'blake', 'grant', 'lance', 'wade', 'drew', 'kurt', 'seth', 'joel',
  'omar', 'ali', 'amir', 'tariq', 'zayn', 'yusuf', 'ibrahim', 'ahmed', 'hassan', 'karim', 'samir',
  'arjun', 'rohan', 'vikram', 'rahul', 'dev', 'raj', 'nikhil', 'kiran', 'jin', 'jun', 'minho',
  'haruto', 'yuto', 'sota', 'kaito', 'ryo', 'daiki', 'takumi', 'kenta', 'naoki'
]);

function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function inferStudentGender(
  name?: string,
  fullName?: string,
  explicitGender?: string
): 'boy' | 'girl' {
  const g = String(explicitGender || '').trim().toLowerCase();
  if (g === 'girl' || g === 'female' || g === 'f' || g === 'woman') return 'girl';
  if (g === 'boy' || g === 'male' || g === 'm' || g === 'man') return 'boy';

  const rawCombined = `${name || ''} ${fullName || ''}`.trim();
  const cleanName = stripVietnameseDiacritics(name || '');
  const cleanFull = stripVietnameseDiacritics(fullName || '');

  const fullTokens = cleanFull.split(/[^a-z0-9]+/).filter(Boolean);
  if (fullTokens.includes('thi') || fullTokens.includes('ngoc') || fullTokens.includes('thu') || fullTokens.includes('thuy')) {
    return 'girl';
  }
  if (fullTokens.includes('van') && !GIRL_NAMES.has(cleanName.split(/[^a-z0-9]+/)[0] || '')) {
    return 'boy';
  }
  if (cleanName.includes('ms.') || cleanName.includes('mrs.') || cleanName.includes('miss ')) return 'girl';
  if (cleanName.includes('mr.') || cleanName.includes('coach ') || cleanName.includes('keeper ') || cleanName.includes('teacher jan')) {
    return 'boy';
  }

  const nameTokens = cleanName.split(/[^a-z0-9]+/).filter(Boolean);
  for (const tok of nameTokens) {
    const baseTok = tok.replace(/\d+$/, '');
    if (GIRL_NAMES.has(tok) || GIRL_NAMES.has(baseTok)) return 'girl';
    if (BOY_NAMES.has(tok) || BOY_NAMES.has(baseTok)) return 'boy';
  }

  for (let i = fullTokens.length - 1; i >= 0; i--) {
    const tok = fullTokens[i];
    const baseTok = tok.replace(/\d+$/, '');
    if (GIRL_NAMES.has(tok) || GIRL_NAMES.has(baseTok)) return 'girl';
    if (BOY_NAMES.has(tok) || BOY_NAMES.has(baseTok)) return 'boy';
  }

  const primary = (nameTokens[0] || fullTokens[fullTokens.length - 1] || '').replace(/\d+$/, '');
  if (primary.length >= 4 && /(?:ia|na|la|ra|sa|ta|ya|ie|ey|yn|ine|elle|ette|ssa|sha)$/.test(primary)) {
    return 'girl';
  }

  return hashString(rawCombined || 'student') % 2 === 0 ? 'boy' : 'girl';
}

// ============================================================================
// 2. CURATED STUDIO ACADEMY PALETTES (VARIED HAIR, TIES, BOTTOMS, SHOES, GEAR)
// ============================================================================
const SKIN_PALETTE = [
  '#ffe5d4', '#fad7bf', '#f4ccad', '#ecc09c', '#e3b28c', '#d7a178', '#c99168', '#f7d4be'
];

const EYE_PALETTE = [
  '#2563eb', '#0284c7', '#0d9488', '#15803d', '#7c3aed',
  '#b45309', '#5c3a21', '#334155', '#be185d', '#1d4ed8'
];

const GIRL_HAIR_PALETTE = [
  '#1f1c20', // Silky jet black
  '#3a261d', // Espresso brown
  '#5a3825', // Warm chestnut
  '#7c4d2f', // Honey caramel
  '#a66a3c', // Golden auburn
  '#d4a559', // Champagne blonde
  '#e2bf77', // Sunny butter blonde
  '#8c3f35', // Soft strawberry copper
  '#4a2e45', // Deep berry plum
  '#29344a', // Midnight navy-black
  '#6e4c36', // Milk tea brown
  '#9e6b52'  // Rose chestnut
];

const BOY_HAIR_PALETTE = [
  '#1b1b1f', // Classic jet black
  '#2d2018', // Deep espresso
  '#462e1e', // Dark chocolate
  '#63412a', // Warm chestnut
  '#825834', // Golden brown
  '#783b24', // Auburn copper
  '#333c4a', // Charcoal slate
  '#202f46', // Midnight ink
  '#563c28', // Natural walnut
  '#966d3e'  // Sandy honey
];

// Complete uniform skirt / trouser colors
const BOTTOM_PALETTE = [
  '#1e3a5f', // Academy navy
  '#7f1d1d', // Burgundy plaid
  '#14532d', // Forest tartan
  '#334155', // Slate charcoal
  '#4c1d95', // Deep plum
  '#831843', // Berry wine
  '#1e40af', // Royal cobalt
  '#6b4423', // Warm cocoa
  '#115e59', // Deep teal
  '#312e81', // Classic indigo
  '#3f3f46', // Graphite grey
  '#7c2d12'  // Autumn chestnut
];

// Footwear colors (solid leather & canvas loafers/sneakers)
const SHOE_PALETTE = [
  '#27272a', // Classic dark charcoal
  '#3b261c', // Espresso leather
  '#1e293b', // Navy canvas
  '#5c3a21', // Saddle brown
  '#475569', // Slate grey
  '#7f1d1d', // Deep burgundy loafers
  '#1e3a5f', // Midnight blue
  '#3f3f46'  // Graphite
];

// Accent color for ties, collar ribbons, badges, sleeve stripes, headphones, caps & backpacks
const ACCENT_PALETTE = [
  '#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed', '#db2777',
  '#0891b2', '#ea580c', '#4f46e5', '#0d9488', '#be123c', '#ca8a04'
];

// Exact sRGB hex parser (never linear-shifted by THREE.Color!)
function parseHexToSrgb(hex: string): [number, number, number] {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16)
    ];
  }
  return [220, 180, 150];
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  const d = max - min;
  const s = max <= 1e-6 ? 0 : d / max;
  let h = 0;
  if (d > 1e-6) {
    if (max === rf) h = (gf - bf) / d + (gf < bf ? 6 : 0);
    else if (max === gf) h = (bf - rf) / d + 2;
    else h = (rf - gf) / d + 4;
    h *= 60;
  }
  return [h, s, max];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  let h = 0;
  let s = 0;
  const l = (max + min) * 0.5;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rf:
        h = (gf - bf) / d + (gf < bf ? 6 : 0);
        break;
      case gf:
        h = (bf - rf) / d + 2;
        break;
      default:
        h = (rf - gf) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 1) + 1) % 1;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  if (s <= 0.0001) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
  ];
}

function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = parseHexToSrgb(hex);
  return rgbToHsl(r, g, b);
}

export function resolveUniqueGlbCharacterStyle(opts: GlbAvatarInputOpts): UniqueGlbCharacterStyle {
  const gender = inferStudentGender(opts.name, opts.fullName, opts.gender);
  const seedKey = `${opts.name || 'student'}|${opts.id || ''}|${opts.cohort || ''}`.toLowerCase();
  const h1 = hashString(seedKey);
  const h2 = hashString(`${seedKey}#face`);
  const h3 = hashString(`${seedKey}#gear`);

  const cleanLower = stripVietnameseDiacritics(opts.name || '');
  let baseModel: BaseGlbModelId;
  if (gender === 'boy') {
    baseModel = 'mike';
  } else if (cleanLower.includes('annie')) {
    baseModel = 'annie';
  } else if (cleanLower.includes('mia')) {
    baseModel = 'mia';
  } else {
    baseModel = h1 % 2 === 0 ? 'mia' : 'annie';
  }

  const hairPalette = gender === 'girl' ? GIRL_HAIR_PALETTE : BOY_HAIR_PALETTE;
  const skinHex = SKIN_PALETTE[h2 % SKIN_PALETTE.length];
  const eyeHex = opts.eyeColor || EYE_PALETTE[(h2 >>> 3) % EYE_PALETTE.length];
  const hairHex = opts.hairColor || hairPalette[(h1 >>> 2) % hairPalette.length];

  // Crisp academy white shirts stay spotless; ties/bows/badges, skirts/trousers, shoes, hair & 3D gear vary uniquely!
  const accentHex = opts.topColor || opts.shirtColor || ACCENT_PALETTE[(h1 >>> 5) % ACCENT_PALETTE.length];
  const topHex = '#ffffff';
  const bottomHex = opts.bottomColor || opts.pantsColor || BOTTOM_PALETTE[(h3 >>> 1) % BOTTOM_PALETTE.length];
  const shoeHex = opts.shoeColor || SHOE_PALETTE[(h3 >>> 4) % SHOE_PALETTE.length];

  // Clean-by-default rule: ZERO random or free accessories on any character.
  // Eyewear, headwear, and backpacks/back gear render ONLY when explicitly purchased & equipped from ERA SHOP!
  const allowGear = opts.allowShopGear !== false;

  const rawAcc = allowGear ? String(opts.accessoryType || opts.glassesStyle || '').toLowerCase().trim() : '';
  let eyewear: UniqueGlbCharacterStyle['eyewear'] = 'none';
  if (rawAcc && rawAcc !== 'none') {
    if (rawAcc.includes('visor')) eyewear = 'cyber_visor';
    else if (rawAcc.includes('star')) eyewear = 'star_shades';
    else if (rawAcc.includes('sport')) eyewear = 'sport_shades';
    else if (rawAcc.includes('shade') || rawAcc.includes('sunglass') || rawAcc.includes('aviator')) {
      eyewear = 'aviator_shades';
    } else if (rawAcc.includes('rect')) {
      eyewear = 'rect_glasses';
    } else if (rawAcc.includes('glass') || rawAcc.includes('round')) {
      eyewear = 'round_glasses';
    }
  }

  const rawHat = allowGear ? String(opts.hatStyle || opts.hatType || '').toLowerCase().trim() : '';
  let headwear: UniqueGlbCharacterStyle['headwear'] = 'none';
  if (rawHat && rawHat !== 'none') {
    if (rawHat.includes('crown')) headwear = 'crown';
    else if (rawHat.includes('grad')) headwear = 'grad';
    else if (rawHat.includes('headphone')) headwear = 'headphones';
    else if (rawHat.includes('cap')) headwear = 'cap';
    else if (rawHat.includes('halo')) headwear = 'halo';
    else if (rawHat.includes('beanie')) headwear = 'beanie';
    else if (rawHat.includes('beret')) headwear = 'beret';
    else if (rawHat.includes('bow') || rawHat.includes('ribbon')) headwear = 'bow';
    else if (rawHat.includes('headband')) headwear = 'headband';
    else if (rawHat.includes('cat')) headwear = 'cat_ears';
  }

  const rawBag = allowGear ? String(opts.bagType || opts.backGear || '').toLowerCase().trim() : '';
  let backGear: UniqueGlbCharacterStyle['backGear'] = 'none';
  if (allowGear) {
    if (rawBag === 'tech_pack' || rawAcc.includes('tech_pack')) {
      backGear = 'tech_pack';
    } else if (rawBag === 'explorer_pack' || rawAcc.includes('explorer_pack')) {
      backGear = 'explorer_pack';
    } else if (rawBag === 'daypack' || rawAcc.includes('daypack')) {
      backGear = 'daypack';
    } else if (rawBag.includes('backpack') || rawBag.includes('bag') || rawAcc.includes('backpack')) {
      backGear = 'backpack';
    } else if (rawAcc.includes('wing') || rawBag.includes('wing')) {
      backGear = 'wings';
    } else if (rawAcc.includes('scarf') || rawBag.includes('scarf')) {
      backGear = 'scarf';
    } else if (rawAcc.includes('medal') || rawBag.includes('medal')) {
      backGear = 'medal';
    }
  }

  const blushStrength = gender === 'girl' ? 0.12 : 0.0;
  const heightScale = 0.96 + ((h1 >>> 10) % 9) * 0.01;
  const widthScale = 0.97 + ((h3 >>> 11) % 7) * 0.01;

  const key = [
    baseModel,
    eyeHex,
    hairHex,
    bottomHex,
    shoeHex,
    accentHex,
    eyewear,
    headwear,
    backGear
  ].join('|');

  return {
    key,
    gender,
    baseModel,
    skinHex,
    eyeHex,
    hairHex,
    topHex,
    bottomHex,
    shoeHex,
    accentHex,
    eyewear,
    headwear,
    backGear,
    blushStrength,
    heightScale,
    widthScale
  };
}

// ============================================================================
// 3. UV-ISLAND-AWARE CONTINUOUS SMOOTH WEIGHT MASKS (ZERO DOTS / ZERO PATCHES)
// ============================================================================
const MODEL_URLS: Record<BaseGlbModelId, string> = {
  mia: '/models/mia.glb?v=14anims',
  mike: '/models/mike.glb?v=11anims',
  annie: '/models/annie.glb?v=12anims'
};

const TEX_SIZE = 512;
const PIXEL_COUNT = TEX_SIZE * TEX_SIZE;

// Semantic 3D surface zones (used only during one-time base-model mask generation!)
const ZONE_NONE = 0;
const ZONE_HAIR_CROWN = 1;
const ZONE_HAIR_EDGE = 2;
const ZONE_FACE_PROTECTED = 3; // Front face oval, eyebrows, nose, mouth, chin — ALWAYS pristine!
const ZONE_EYES = 4;
const ZONE_SKIN_ONLY = 5;      // Forearms, hands, fingers, ears — ALWAYS pristine!
const ZONE_TOP = 6;            // White shirt/blouse + tie/bow/badge/sleeve stripes
const ZONE_WAIST = 7;          // Mike's waistband (shirt hem + belt + trousers top)
const ZONE_BOTTOM = 8;         // Trousers / plaid skirt (excludes socks & bare thighs)
const ZONE_ANKLE_SHOE = 9;     // Foot/ankle transition (separates shoes cleanly from socks & trouser cuffs)

interface CleanModelMasks {
  islandGrid: Uint16Array; // 0 = empty UV background gutter, 1..N = connected UV island ID
  hairMask: Uint8Array;    // 0..255 smooth continuous weight
  accentMask: Uint8Array;  // 0..255 smooth continuous weight (tie, bow, badge, sleeve stripes)
  bottomMask: Uint8Array;  // 0..255 smooth continuous weight (trousers / plaid skirt)
  shoeMask: Uint8Array;    // 0..255 smooth continuous weight (footwear only)
  eyeMask: Uint8Array;     // 0..255 smooth continuous weight (iris only)
}

interface CachedGlbTemplate {
  id: BaseGlbModelId;
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  retargetedClips: Partial<Record<GlbAnimState, THREE.AnimationClip>>;
  sourcePixels: Uint8ClampedArray | null;
  cleanMasks: CleanModelMasks | null;
  baseScale: number;
  baseOffset: THREE.Vector3;
  baseHairL: number;
  headCenterY: number;
  headTopY: number;
  faceFrontZ: number;
  chestY: number;
  backZ: number;
}

const sharedLoader = new GLTFLoader();
const rawTemplatePromises = new Map<BaseGlbModelId, Promise<CachedGlbTemplate | null>>();
const templateCache = new Map<BaseGlbModelId, CachedGlbTemplate>();
const recoloredTextureCache = new Map<string, THREE.CanvasTexture>();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Continuous HSV warm skin probability [0..1]
function computeSkinWeightHsv(r: number, g: number, b: number, hDeg: number, sHsv: number, v: number): number {
  const inWarmHue = hDeg <= 34.5 || hDeg >= 344;
  if (!inWarmHue) return 0;
  if (r < g - 2 || r < b + 8) return 0;
  const vScore = smoothstep(0.36, 0.50, v);
  const sScore = smoothstep(0.11, 0.21, sHsv) * (1 - smoothstep(0.64, 0.78, sHsv));
  const hScore = hDeg >= 344 ? smoothstep(344, 352, hDeg) : 1 - smoothstep(31.5, 35.5, hDeg);
  return vScore * sScore * hScore;
}

// Fast, block-aware, island-safe separable morphological filter (dilate = max, erode = min)
// STRICTLY within the same UV island and NEVER enters blocked pixels (skin, white shirts, belts, white socks, cuffs)!
function islandMorphFilter(
  src: Uint8Array,
  islandGrid: Uint16Array,
  blockGrid: Uint8Array | null,
  radius: number,
  isDilate: boolean,
  tmp: Uint8Array,
  out: Uint8Array
): void {
  tmp.fill(0);
  out.fill(0);

  // Horizontal pass
  for (let y = 0; y < TEX_SIZE; y++) {
    const row = y * TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const idx = row + x;
      const isl = islandGrid[idx];
      if (isl === 0 || (blockGrid && blockGrid[idx])) continue;
      let acc = src[idx];
      if (isDilate ? acc === 255 : acc === 0) {
        tmp[idx] = acc;
        continue;
      }
      const x0 = x > radius ? x - radius : 0;
      const x1 = x + radius < TEX_SIZE ? x + radius : TEX_SIZE - 1;
      for (let nx = x0; nx <= x1; nx++) {
        const nIdx = row + nx;
        if (islandGrid[nIdx] !== isl || (blockGrid && blockGrid[nIdx])) continue;
        const val = src[nIdx];
        if (isDilate ? val > acc : val < acc) acc = val;
      }
      tmp[idx] = acc;
    }
  }

  // Vertical pass
  for (let y = 0; y < TEX_SIZE; y++) {
    const row = y * TEX_SIZE;
    const y0 = y > radius ? y - radius : 0;
    const y1 = y + radius < TEX_SIZE ? y + radius : TEX_SIZE - 1;
    for (let x = 0; x < TEX_SIZE; x++) {
      const idx = row + x;
      const isl = islandGrid[idx];
      if (isl === 0 || (blockGrid && blockGrid[idx])) continue;
      let acc = tmp[idx];
      if (isDilate ? acc === 255 : acc === 0) {
        out[idx] = acc;
        continue;
      }
      for (let ny = y0; ny <= y1; ny++) {
        const nIdx = ny * TEX_SIZE + x;
        if (islandGrid[nIdx] !== isl || (blockGrid && blockGrid[nIdx])) continue;
        const val = tmp[nIdx];
        if (isDilate ? val > acc : val < acc) acc = val;
      }
      out[idx] = acc;
    }
  }
}

// Block-aware, island-safe separable 3x3 [1,2,1] Gaussian feathering for silky anti-aliased transitions!
function islandSmooth3x3(
  src: Uint8Array,
  islandGrid: Uint16Array,
  blockGrid: Uint8Array | null,
  tmp: Uint8Array,
  out: Uint8Array
): void {
  tmp.fill(0);
  out.fill(0);

  for (let y = 0; y < TEX_SIZE; y++) {
    const row = y * TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const idx = row + x;
      const isl = islandGrid[idx];
      if (isl === 0 || (blockGrid && blockGrid[idx])) continue;
      let sum = src[idx] * 2;
      let wSum = 2;
      if (x > 0 && islandGrid[idx - 1] === isl && !(blockGrid && blockGrid[idx - 1])) {
        sum += src[idx - 1];
        wSum += 1;
      }
      if (x < TEX_SIZE - 1 && islandGrid[idx + 1] === isl && !(blockGrid && blockGrid[idx + 1])) {
        sum += src[idx + 1];
        wSum += 1;
      }
      tmp[idx] = (sum / wSum) | 0;
    }
  }

  for (let y = 0; y < TEX_SIZE; y++) {
    const row = y * TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const idx = row + x;
      const isl = islandGrid[idx];
      if (isl === 0 || (blockGrid && blockGrid[idx])) continue;
      let sum = tmp[idx] * 2;
      let wSum = 2;
      if (y > 0 && islandGrid[idx - TEX_SIZE] === isl && !(blockGrid && blockGrid[idx - TEX_SIZE])) {
        sum += tmp[idx - TEX_SIZE];
        wSum += 1;
      }
      if (y < TEX_SIZE - 1 && islandGrid[idx + TEX_SIZE] === isl && !(blockGrid && blockGrid[idx + TEX_SIZE])) {
        sum += tmp[idx + TEX_SIZE];
        wSum += 1;
      }
      out[idx] = (sum / wSum) | 0;
    }
  }
}

// Removes isolated 1px JPEG/specular noise pixels from a binary block mask without shrinking real protected regions
function denoiseBlockMask(block: Uint8Array, islandGrid: Uint16Array): void {
  const clearList: number[] = [];
  for (let y = 1; y < TEX_SIZE - 1; y++) {
    const row = y * TEX_SIZE;
    for (let x = 1; x < TEX_SIZE - 1; x++) {
      const i = row + x;
      if (!block[i]) continue;
      const isl = islandGrid[i];
      if (isl === 0) continue;
      let nb = 0;
      if (islandGrid[i - 1] === isl && block[i - 1]) nb++;
      if (islandGrid[i + 1] === isl && block[i + 1]) nb++;
      if (islandGrid[i - TEX_SIZE] === isl && block[i - TEX_SIZE]) nb++;
      if (islandGrid[i + TEX_SIZE] === isl && block[i + TEX_SIZE]) nb++;
      if (nb === 0) clearList.push(i);
    }
  }
  for (let k = 0; k < clearList.length; k++) {
    block[clearList[k]] = 0;
  }
}

// Build UV-island topology + 5 morphologically cleaned continuous smooth masks ONCE per base model!
function buildCleanMasksFromMesh(
  mesh: THREE.Mesh,
  sourcePixels: Uint8ClampedArray,
  modelId: BaseGlbModelId
): CleanModelMasks | null {
  const geo = mesh.geometry;
  if (!geo) return null;
  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  if (!posAttr || !uvAttr) return null;

  const skinIdxAttr = geo.attributes.skinIndex;
  const skinWgtAttr = geo.attributes.skinWeight;
  const bones: THREE.Bone[] = (mesh as THREE.SkinnedMesh).skeleton?.bones || [];
  const boneNamesLower = bones.map((b) => b.name.toLowerCase());

  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return null;
  const minY = bb.min.y;
  const height = Math.max(bb.max.y - bb.min.y, 1e-4);
  const centerX = (bb.min.x + bb.max.x) * 0.5;
  const centerZ = (bb.min.z + bb.max.z) * 0.5;

  const isMia = modelId === 'mia';
  const isMike = modelId === 'mike';
  const waistSplitY = isMike ? 0.522 : isMia ? 0.556 : 0.535;

  const index = geo.index;
  const vCount = posAttr.count;
  const triCount = index ? index.count / 3 : vCount / 3;

  // Step 1: Union-Find on mesh triangle vertex indices -> exact connected UV islands!
  const ufParent = new Int32Array(vCount);
  for (let i = 0; i < vCount; i++) ufParent[i] = i;
  const ufFind = (x: number): number => {
    while (ufParent[x] !== x) {
      ufParent[x] = ufParent[ufParent[x]];
      x = ufParent[x];
    }
    return x;
  };
  const ufUnion = (a: number, b: number) => {
    const ra = ufFind(a);
    const rb = ufFind(b);
    if (ra !== rb) ufParent[ra] = rb;
  };

  for (let t = 0; t < triCount; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
    ufUnion(i0, i1);
    ufUnion(i1, i2);
  }

  const rootToIslandId = new Map<number, number>();
  let nextIslandId = 1;
  const vertIslandId = new Uint16Array(vCount);
  for (let i = 0; i < vCount; i++) {
    const r = ufFind(i);
    let iid = rootToIslandId.get(r);
    if (iid === undefined) {
      iid = nextIslandId++;
      if (iid > 65534) iid = 65534;
      rootToIslandId.set(r, iid);
    }
    vertIslandId[i] = iid;
  }

  // Step 2: Rasterize UV island ID + 3D semantic body zone at exact 1024x1024 resolution
  const islandGrid = new Uint16Array(PIXEL_COUNT);
  const zoneGrid = new Uint8Array(PIXEL_COUNT);
  const cyGrid = new Float32Array(PIXEL_COUNT);

  const boneWeightAccum = new Float32Array(Math.max(1, boneNamesLower.length));
  const touchedBones: number[] = [];

  const getTriangleDominantBone = (i0: number, i1: number, i2: number): string => {
    if (!skinIdxAttr || !skinWgtAttr || boneNamesLower.length === 0) return '';
    touchedBones.length = 0;
    const verts = [i0, i1, i2];
    for (let v = 0; v < 3; v++) {
      const vi = verts[v];
      const idxs = [skinIdxAttr.getX(vi), skinIdxAttr.getY(vi), skinIdxAttr.getZ(vi), skinIdxAttr.getW(vi)];
      const wgts = [skinWgtAttr.getX(vi), skinWgtAttr.getY(vi), skinWgtAttr.getZ(vi), skinWgtAttr.getW(vi)];
      for (let k = 0; k < 4; k++) {
        const bi = idxs[k];
        const bw = wgts[k];
        if (bw > 0.001 && bi >= 0 && bi < boneWeightAccum.length) {
          if (boneWeightAccum[bi] === 0) touchedBones.push(bi);
          boneWeightAccum[bi] += bw;
        }
      }
    }
    let bestIdx = 0;
    let bestW = -1;
    for (let t = 0; t < touchedBones.length; t++) {
      const bi = touchedBones[t];
      const w = boneWeightAccum[bi];
      if (w > bestW) {
        bestW = w;
        bestIdx = bi;
      }
      boneWeightAccum[bi] = 0;
    }
    return boneNamesLower[bestIdx] || '';
  };

  const classifyTriangle = (i0: number, i1: number, i2: number): { zone: number; cy: number } => {
    const cx = ((posAttr.getX(i0) + posAttr.getX(i1) + posAttr.getX(i2)) / 3 - centerX) / height;
    const cy = ((posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2)) / 3 - minY) / height;
    const cz = ((posAttr.getZ(i0) + posAttr.getZ(i1) + posAttr.getZ(i2)) / 3 - centerZ) / height;
    const absX = Math.abs(cx);

    const bn = getTriangleDominantBone(i0, i1, i2);

    // 1. Feet & Ankle transition (handles shoes cleanly without coloring white socks or Mike's trouser cuffs!)
    if (bn.includes('foot') || bn.includes('toe') || cy < 0.084) {
      return { zone: ZONE_ANKLE_SHOE, cy };
    }

    // 2. Pure skin limbs: Forearms, Hands & Fingers -> ALWAYS pristine!
    if (
      bn.includes('forearm') ||
      bn.includes('hand') ||
      bn.includes('thumb') ||
      bn.includes('index') ||
      bn.includes('middle') ||
      bn.includes('ring') ||
      bn.includes('pinky')
    ) {
      return { zone: ZONE_SKIN_ONLY, cy };
    }

    // 3. Head bone (face, eyes, ears, eyebrows, and hair including long back hair!)
    if (bn.includes('head')) {
      if (cz > 0.068 && cy >= 0.782 && cy <= 0.858 && absX >= 0.018 && absX <= 0.088) {
        return { zone: ZONE_EYES, cy };
      }
      // Generous front face oval (protects face, eyebrows, forehead below bangs, nose, mouth, chin!)
      if (cz > 0.042 && cy >= 0.715 && cy <= 0.878 && absX <= 0.098) {
        return { zone: ZONE_FACE_PROTECTED, cy };
      }
      // Side ears (front AND back!) -> route front to strict skin-only, back-of-ear to strict warm-skin-guarded hair edge!
      if (isMike && absX >= 0.074 && cy >= 0.745 && cy <= 0.865 && cz >= -0.036 && cz <= 0.078) {
        return { zone: ZONE_SKIN_ONLY, cy };
      }
      if (isMike && absX >= 0.074 && cy >= 0.745 && cy <= 0.865 && cz >= -0.116 && cz < -0.036) {
        return { zone: ZONE_HAIR_EDGE, cy };
      }
      if (cy >= 0.895 || cz <= -0.012 || cy < 0.715) {
        return { zone: ZONE_HAIR_CROWN, cy };
      }
      return { zone: ZONE_HAIR_EDGE, cy };
    }

    // 4. Neck bone: bare skin under chin (cy >= 0.678) is 100% protected so zero green/red tie specks ever touch the neck!
    if (bn.includes('neck')) {
      return { zone: cy >= 0.678 ? ZONE_SKIN_ONLY : ZONE_TOP, cy };
    }

    // 5. Upper arms: short sleeve near torso + bare upper arm past sleeve cuff
    if (bn.includes('arm') && !bn.includes('shoulder')) {
      if (absX > 0.146) return { zone: ZONE_SKIN_ONLY, cy };
      return { zone: ZONE_TOP, cy };
    }

    // 6. Mike's waistband band (separates shirt hem, black leather belt/buckle, and trousers cleanly!)
    if (isMike && cy >= 0.474 && cy <= 0.532) {
      return { zone: ZONE_WAIST, cy };
    }

    // 7. Lower body vs Upper body
    if (cy < waistSplitY || bn.includes('hips') || bn.includes('upleg') || bn.includes('leg')) {
      return { zone: ZONE_BOTTOM, cy };
    }

    return { zone: ZONE_TOP, cy };
  };

  for (let t = 0; t < triCount; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    const { zone, cy } = classifyTriangle(i0, i1, i2);
    const islId = vertIslandId[i0];

    const u0 = uvAttr.getX(i0) * (TEX_SIZE - 1);
    const v0 = uvAttr.getY(i0) * (TEX_SIZE - 1);
    const u1 = uvAttr.getX(i1) * (TEX_SIZE - 1);
    const v1 = uvAttr.getY(i1) * (TEX_SIZE - 1);
    const u2 = uvAttr.getX(i2) * (TEX_SIZE - 1);
    const v2 = uvAttr.getY(i2) * (TEX_SIZE - 1);

    const minU = Math.max(0, Math.floor(Math.min(u0, u1, u2)));
    const maxU = Math.min(TEX_SIZE - 1, Math.ceil(Math.max(u0, u1, u2)));
    const minV = Math.max(0, Math.floor(Math.min(v0, v1, v2)));
    const maxV = Math.min(TEX_SIZE - 1, Math.ceil(Math.max(v0, v1, v2)));

    const denom = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2);
    if (Math.abs(denom) < 1e-4) {
      const pu = Math.min(TEX_SIZE - 1, Math.max(0, Math.round((u0 + u1 + u2) / 3)));
      const pv = Math.min(TEX_SIZE - 1, Math.max(0, Math.round((v0 + v1 + v2) / 3)));
      const pIdx = pv * TEX_SIZE + pu;
      islandGrid[pIdx] = islId;
      zoneGrid[pIdx] = zone;
      cyGrid[pIdx] = cy;
      continue;
    }
    const invDenom = 1 / denom;
    for (let pv = minV; pv <= maxV; pv++) {
      for (let pu = minU; pu <= maxU; pu++) {
        const a = ((v1 - v2) * (pu - u2) + (u2 - u1) * (pv - v2)) * invDenom;
        const b = ((v2 - v0) * (pu - u2) + (u0 - u2) * (pv - v2)) * invDenom;
        const c = 1 - a - b;
        // Tight barycentric tolerance prevents triangles from overwriting adjacent UV islands!
        if (a >= -0.008 && b >= -0.008 && c >= -0.008) {
          const pIdx = pv * TEX_SIZE + pu;
          // Protected face/skin zones take precedence over hair edge overlaps
          const prevZ = zoneGrid[pIdx];
          if (
            prevZ === ZONE_NONE ||
            zone === ZONE_FACE_PROTECTED ||
            zone === ZONE_EYES ||
            zone === ZONE_SKIN_ONLY ||
            (prevZ !== ZONE_FACE_PROTECTED && prevZ !== ZONE_SKIN_ONLY)
          ) {
            islandGrid[pIdx] = islId;
            zoneGrid[pIdx] = zone;
            cyGrid[pIdx] = cy;
          }
        }
      }
    }
  }

  // Step 3: Build raw continuous [0..255] weight maps + hard block masks (0.00% bleed into skin, white shirts, belts, socks, cuffs!)
  const hairMask = new Uint8Array(PIXEL_COUNT);
  const accentMask = new Uint8Array(PIXEL_COUNT);
  const bottomMask = new Uint8Array(PIXEL_COUNT);
  const shoeMask = new Uint8Array(PIXEL_COUNT);
  const eyeMask = new Uint8Array(PIXEL_COUNT);

  const blockHair = new Uint8Array(PIXEL_COUNT);
  const blockAccent = new Uint8Array(PIXEL_COUNT);
  const blockBottom = new Uint8Array(PIXEL_COUNT);
  const blockShoe = new Uint8Array(PIXEL_COUNT);

  for (let i = 0; i < PIXEL_COUNT; i++) {
    const isl = islandGrid[i];
    if (isl === 0) continue;
    const zone = zoneGrid[i];
    if (zone === ZONE_FACE_PROTECTED || zone === ZONE_SKIN_ONLY || zone === ZONE_NONE) {
      blockHair[i] = 1;
      blockAccent[i] = 1;
      blockBottom[i] = 1;
      blockShoe[i] = 1;
      continue;
    }

    const rgbaIdx = i * 4;
    const r = sourcePixels[rgbaIdx];
    const g = sourcePixels[rgbaIdx + 1];
    const b = sourcePixels[rgbaIdx + 2];
    const [hDeg, sHsv, v] = rgbToHsv(r, g, b);
    const skinW = computeSkinWeightHsv(r, g, b, hDeg, sHsv, v);

    if (zone === ZONE_HAIR_CROWN || zone === ZONE_HAIR_EDGE) {
      let w = 0;
      if (isMia) {
        const hueHair = smoothstep(33.2, 36.2, hDeg);
        const satHair = smoothstep(0.52, 0.62, sHsv);
        w = zone === ZONE_HAIR_CROWN ? Math.max(hueHair, satHair) : hueHair * satHair;
        if (zone === ZONE_HAIR_EDGE && skinW > 0.40 && hDeg < 34.5) blockHair[i] = 1;
      } else {
        // Mike & Annie have neutral dark charcoal/black hair — ANY warm peach/tan shadowed skin (back of ears, hairline, neck) is 100% blocked!
        const isWarmShadowedSkin =
          hDeg >= 6 && hDeg <= 54 && r > g && g >= b && r - b >= 12 && sHsv >= 0.18 && v >= 0.18;
        if (isWarmShadowedSkin) {
          blockHair[i] = 1;
          w = 0;
        } else if (zone === ZONE_HAIR_EDGE) {
          // Strict warm skin protection along bangs/forehead & behind-ear edge so zero dots ever touch forehead or ears!
          const skinGuard = skinW * smoothstep(0.24, 0.42, v);
          w = (1 - skinGuard) * (1 - smoothstep(0.54, 0.66, v));
          if (skinW > 0.30 && v > 0.32) blockHair[i] = 1;
        } else {
          // Crown/back hair: 100% hair including specular highlights; protect any shadowed warm skin
          const skinGuard = skinW * smoothstep(0.42, 0.60, v);
          w = 1 - skinGuard;
          if (skinW > 0.42 && v > 0.36) blockHair[i] = 1;
        }
      }
      hairMask[i] = Math.round(THREE.MathUtils.clamp(w, 0, 1) * 255);
    } else if (zone === ZONE_EYES) {
      blockHair[i] = 1;
      const isSclera = v > 0.70 && sHsv < 0.24;
      const isPupilOrLash = v < 0.16;
      if (!isSclera && !isPupilOrLash) {
        if (isMia && b > r + 14 && v > 0.16 && v < 0.85) {
          eyeMask[i] = Math.round(smoothstep(10, 28, b - r) * 255);
        } else if (!isMia && v > 0.16 && v < 0.45 && sHsv > 0.24 && skinW < 0.15) {
          eyeMask[i] = Math.round((1 - skinW) * 210);
        }
      }
    } else if (zone === ZONE_TOP) {
      blockBottom[i] = 1;
      // Crisp white academy shirt & bare/shadowed neck/arm skin stay 100% blocked from accent bleed!
      const isWhiteShirt = sHsv < 0.18 && v > 0.66;
      const isWarmSkin =
        hDeg >= 6 && hDeg <= 50 && r > g && g >= b && r - b >= 13 && sHsv >= 0.18 && v >= 0.20;
      if (isWhiteShirt || isWarmSkin || skinW > 0.30) {
        blockAccent[i] = 1;
      } else {
        const satAccent =
          smoothstep(0.24, 0.36, sHsv) *
          (1 - smoothstep(0.84, 0.94, v) * (1 - smoothstep(0.32, 0.48, sHsv)));
        const darkNavyTie = b > r + 14 && v < 0.62 && sHsv > 0.18 ? smoothstep(0.16, 0.26, sHsv) : 0;
        const w = Math.max(satAccent, darkNavyTie) * (1 - smoothstep(0.14, 0.28, skinW));
        accentMask[i] = Math.round(THREE.MathUtils.clamp(w, 0, 1) * 255);
      }
    } else if (zone === ZONE_WAIST) {
      blockAccent[i] = 1;
      // Mike's waistband: white shirt hem, black leather belt, and silver buckle stay 100% blocked; navy trousers = 255!
      const isBluePants = hDeg >= 190 && hDeg <= 270 && sHsv >= 0.27 && v < 0.56;
      if (isBluePants) {
        const w = smoothstep(0.25, 0.36, sHsv) * (1 - smoothstep(0.46, 0.58, v));
        bottomMask[i] = Math.round(THREE.MathUtils.clamp(w, 0, 1) * 255);
      } else {
        blockBottom[i] = 1;
      }
    } else if (zone === ZONE_BOTTOM) {
      blockAccent[i] = 1;
      const cy = cyGrid[i];
      if (isMike) {
        // 100% continuous navy trousers below waistband
        bottomMask[i] = 255;
      } else if (cy >= 0.335) {
        // Mia & Annie plaid skirt body: full continuous plaid (including cream/gold tartan lines!), protect top shirt hem only
        const isTopShirtHem = cy > waistSplitY - 0.012 && sHsv < 0.15 && v > 0.72;
        if (isTopShirtHem) blockBottom[i] = 1;
        else bottomMask[i] = 255;
      } else if (cy >= 0.295) {
        // Lower skirt hem overlap with bare thighs: protect bare thighs strictly!
        if (skinW > 0.30 || (sHsv < 0.16 && v > 0.70)) {
          blockBottom[i] = 1;
        } else {
          bottomMask[i] = Math.round((1 - smoothstep(0.15, 0.32, skinW)) * 255);
        }
      } else {
        // Bare thighs & crisp white knee socks strictly protected!
        blockBottom[i] = 1;
      }
    } else if (zone === ZONE_ANKLE_SHOE) {
      if (isMike) {
        // Separate Mike's blue trouser cuffs (cy >= 0.056) cleanly into bottomMask — ZERO brown cuff rings & ZERO blue specks on shoe tongues!
        const cy = cyGrid[i];
        const isTrouserCuff = cy >= 0.056 && hDeg >= 190 && hDeg <= 270 && sHsv >= 0.24 && v < 0.56;
        if (isTrouserCuff) {
          bottomMask[i] = 255;
          blockShoe[i] = 1;
        } else {
          shoeMask[i] = 255;
          blockBottom[i] = 1;
        }
      } else {
        blockBottom[i] = 1;
        // Mia & Annie: protect crisp white ankle socks strictly, fill dark loafers cleanly!
        const isWhiteSock = sHsv < 0.18 && v > 0.62;
        if (isWhiteSock || skinW > 0.35) {
          blockShoe[i] = 1;
        } else {
          const sockW = smoothstep(0.54, 0.66, v) * (1 - smoothstep(0.14, 0.24, sHsv));
          const w = (1 - sockW) * (1 - smoothstep(0.22, 0.40, skinW));
          shoeMask[i] = Math.round(THREE.MathUtils.clamp(w, 0, 1) * 255);
        }
      }
    }
  }

  // Remove isolated 1px JPEG/specular noise dots from block masks so closing fills 100% of pinholes
  denoiseBlockMask(blockHair, islandGrid);
  denoiseBlockMask(blockAccent, islandGrid);
  denoiseBlockMask(blockBottom, islandGrid);
  denoiseBlockMask(blockShoe, islandGrid);

  // Step 4: Block-Aware, Island-Safe Morphological Cleanup + Anti-Aliased Smoothing (shared scratch buffers!)
  const tmpA = new Uint8Array(PIXEL_COUNT);
  const tmpB = new Uint8Array(PIXEL_COUNT);
  const tmpC = new Uint8Array(PIXEL_COUNT);

  const cleanMask = (mask: Uint8Array, block: Uint8Array, closeR: number, openR: number) => {
    islandMorphFilter(mask, islandGrid, block, closeR, true, tmpA, tmpB);
    islandMorphFilter(tmpB, islandGrid, block, closeR, false, tmpA, tmpC);
    islandMorphFilter(tmpC, islandGrid, block, openR, false, tmpA, tmpB);
    islandMorphFilter(tmpB, islandGrid, block, openR, true, tmpA, tmpC);
    islandSmooth3x3(tmpC, islandGrid, block, tmpA, mask);
  };

  cleanMask(hairMask, blockHair, 1, 1);
  // Accent mask: open first to erase any stray specks near white shirt, then close to fill tie/bow highlights
  islandMorphFilter(accentMask, islandGrid, blockAccent, 1, false, tmpA, tmpB);
  islandMorphFilter(tmpB, islandGrid, blockAccent, 1, true, tmpA, tmpC);
  islandMorphFilter(tmpC, islandGrid, blockAccent, 1, true, tmpA, tmpB);
  islandMorphFilter(tmpB, islandGrid, blockAccent, 1, false, tmpA, tmpC);
  islandSmooth3x3(tmpC, islandGrid, blockAccent, tmpA, accentMask);
  cleanMask(bottomMask, blockBottom, 1, 1);
  cleanMask(shoeMask, blockShoe, 1, 1);
  islandSmooth3x3(eyeMask, islandGrid, null, tmpA, tmpB);
  eyeMask.set(tmpB);

  // Step 5: Enforce hard skin/face protection & mutual exclusivity across all 5 masks!
  for (let i = 0; i < PIXEL_COUNT; i++) {
    const z = zoneGrid[i];
    if (z === ZONE_FACE_PROTECTED || z === ZONE_SKIN_ONLY || islandGrid[i] === 0) {
      hairMask[i] = 0;
      accentMask[i] = 0;
      bottomMask[i] = 0;
      shoeMask[i] = 0;
      eyeMask[i] = 0;
      continue;
    }
    if (hairMask[i] < 12) hairMask[i] = 0;
    if (accentMask[i] < 16) accentMask[i] = 0;
    if (bottomMask[i] < 12) bottomMask[i] = 0;
    if (shoeMask[i] < 12) shoeMask[i] = 0;
    if (eyeMask[i] < 14) eyeMask[i] = 0;

    // Normalize if any two masks overlap at a seam so total blend weight never exceeds 1.0
    const total = hairMask[i] + accentMask[i] + bottomMask[i] + shoeMask[i] + eyeMask[i];
    if (total > 255) {
      const s = 255 / total;
      hairMask[i] = Math.round(hairMask[i] * s);
      accentMask[i] = Math.round(accentMask[i] * s);
      bottomMask[i] = Math.round(bottomMask[i] * s);
      shoeMask[i] = Math.round(shoeMask[i] * s);
      eyeMask[i] = Math.round(eyeMask[i] * s);
    }
  }

  return { islandGrid, hairMask, accentMask, bottomMask, shoeMask, eyeMask };
}

// Fast zero-branch per-student texture synthesis + post-color empty-gutter dilation (zero mipmap bleed!)
function getOrCreateRecoloredTexture(
  tpl: CachedGlbTemplate,
  style: UniqueGlbCharacterStyle
): THREE.CanvasTexture | null {
  if (!tpl.sourcePixels || !tpl.cleanMasks) return null;

  const texKey = `${tpl.id}|${style.eyeHex}|${style.hairHex}|${style.bottomHex}|${style.shoeHex}|${style.accentHex}`;
  const existing = recoloredTextureCache.get(texKey);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const outImg = ctx.createImageData(TEX_SIZE, TEX_SIZE);
  const dst = outImg.data;
  const src = tpl.sourcePixels;
  const { islandGrid, hairMask, accentMask, bottomMask, shoeMask, eyeMask } = tpl.cleanMasks;

  const [eyeH, eyeS, eyeL] = hexToHsl(style.eyeHex);
  const [hairH, hairS, hairL] = hexToHsl(style.hairHex);
  const [accH, accS, accL] = hexToHsl(style.accentHex);
  const [botH, botS, botL] = hexToHsl(style.bottomHex);
  const [shoeH, shoeS, shoeL] = hexToHsl(style.shoeHex);
  const baseHairL = tpl.baseHairL;
  const isMike = tpl.id === 'mike';

  for (let i = 0; i < PIXEL_COUNT; i++) {
    const idx = i * 4;
    const r = src[idx];
    const g = src[idx + 1];
    const b = src[idx + 2];
    const a = src[idx + 3];

    const wh = hairMask[i];
    const wa = accentMask[i];
    const wb = bottomMask[i];
    const ws = shoeMask[i];
    const we = eyeMask[i];

    // Fast path: 100% pristine untouched original pixel (skin, face, ears, arms, hands, white shirts, belt, white socks!)
    if ((wh | wa | wb | ws | we) === 0 || a < 10) {
      dst[idx] = r;
      dst[idx + 1] = g;
      dst[idx + 2] = b;
      dst[idx + 3] = a;
      continue;
    }

    const [, sHsv] = rgbToHsv(r, g, b);
    const [, sHsl, l] = rgbToHsl(r, g, b);
    let outR = r;
    let outG = g;
    let outB = b;

    if (wh > 0) {
      const w = wh / 255;
      const deltaL = l - baseHairL;
      const mappedL = THREE.MathUtils.clamp(hairL + deltaL * 0.74, 0.06, 0.85);
      const mappedS = THREE.MathUtils.clamp(hairS * (0.78 + sHsv * 0.26), 0.04, 0.76);
      const [tr, tg, tb] = hslToRgb(hairH, mappedS, mappedL);
      outR += (tr - r) * w;
      outG += (tg - g) * w;
      outB += (tb - b) * w;
    }

    if (wa > 0) {
      const w = wa / 255;
      const mappedL = THREE.MathUtils.clamp(accL * 0.68 + (l - 0.36) * 0.66, 0.12, 0.74);
      const mappedS = THREE.MathUtils.clamp(accS * 0.86, 0.28, 0.84);
      const [tr, tg, tb] = hslToRgb(accH, mappedS, mappedL);
      outR += (tr - r) * w;
      outG += (tg - g) * w;
      outB += (tb - b) * w;
    }

    if (wb > 0) {
      const w = wb / 255;
      const mappedL = THREE.MathUtils.clamp(botL + (l - 0.30) * (isMike ? 0.70 : 0.76), 0.09, 0.72);
      const mappedS = THREE.MathUtils.clamp(botS * (isMike ? 0.68 + sHsv * 0.34 : 0.58 + sHsl * 0.38), 0.12, 0.68);
      const [tr, tg, tb] = hslToRgb(botH, mappedS, mappedL);
      outR += (tr - r) * w;
      outG += (tg - g) * w;
      outB += (tb - b) * w;
    }

    if (ws > 0) {
      const w = ws / 255;
      const mappedL = THREE.MathUtils.clamp(shoeL + (l - 0.22) * 0.58, 0.08, 0.68);
      const mappedS = THREE.MathUtils.clamp(shoeS * 0.65, 0.04, 0.55);
      const [tr, tg, tb] = hslToRgb(shoeH, mappedS, mappedL);
      outR += (tr - r) * w;
      outG += (tg - g) * w;
      outB += (tb - b) * w;
    }

    if (we > 0) {
      const w = we / 255;
      const mappedL = THREE.MathUtils.clamp(l * 0.72 + eyeL * 0.28, 0.16, 0.66);
      const mappedS = THREE.MathUtils.clamp(Math.max(0.45, eyeS * 0.88), 0.35, 0.82);
      const [tr, tg, tb] = hslToRgb(eyeH, mappedS, mappedL);
      outR += (tr - r) * w;
      outG += (tg - g) * w;
      outB += (tb - b) * w;
    }

    dst[idx] = Math.min(255, Math.max(0, Math.round(outR)));
    dst[idx + 1] = Math.min(255, Math.max(0, Math.round(outG)));
    dst[idx + 2] = Math.min(255, Math.max(0, Math.round(outB)));
    dst[idx + 3] = a;
  }

  // Fast frontier-queue 3-pass RGB dilation STRICTLY into empty UV gutters (islandGrid === 0)
  // Guarantees crisp mipmap edge sampling with ZERO black UV seams and ZERO cross-island bleed!
  const filled = new Uint8Array(PIXEL_COUNT);
  let frontier: number[] = [];
  for (let y = 1; y < TEX_SIZE - 1; y++) {
    const row = y * TEX_SIZE;
    for (let x = 1; x < TEX_SIZE - 1; x++) {
      const i = row + x;
      if (islandGrid[i] !== 0) {
        filled[i] = 1;
        if (
          islandGrid[i - 1] === 0 ||
          islandGrid[i + 1] === 0 ||
          islandGrid[i - TEX_SIZE] === 0 ||
          islandGrid[i + TEX_SIZE] === 0
        ) {
          frontier.push(i);
        }
      }
    }
  }
  const offsets = [-1, 1, -TEX_SIZE, TEX_SIZE];
  for (let pass = 0; pass < 3 && frontier.length > 0; pass++) {
    const nextFrontier: number[] = [];
    for (let k = 0; k < frontier.length; k++) {
      const srcI = frontier[k];
      const sIdx = srcI * 4;
      const sr = dst[sIdx];
      const sg = dst[sIdx + 1];
      const sb = dst[sIdx + 2];
      for (let d = 0; d < 4; d++) {
        const nb = srcI + offsets[d];
        if (nb < 0 || nb >= PIXEL_COUNT || filled[nb]) continue;
        filled[nb] = 1;
        const dIdx = nb * 4;
        dst[dIdx] = sr;
        dst[dIdx + 1] = sg;
        dst[dIdx + 2] = sb;
        dst[dIdx + 3] = 255;
        nextFrontier.push(nb);
      }
    }
    frontier = nextFrontier;
  }

  ctx.putImageData(outImg, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  recoloredTextureCache.set(texKey, texture);
  return texture;
}

// ============================================================================
// 4. EXACT 65-BONE WORLD-SPACE BIND-POSE ANIMATION RETARGETING
// ============================================================================
function pickClip(clips: THREE.AnimationClip[], keywords: string[]): THREE.AnimationClip | undefined {
  for (const kw of keywords) {
    const low = kw.toLowerCase();
    const found = clips.find((c) => c.name.toLowerCase().includes(low));
    if (found) return found;
  }
  return clips[0];
}

function createPoseFromFrameZero(sourceClip: THREE.AnimationClip, name: string): THREE.AnimationClip {
  const newTracks: THREE.KeyframeTrack[] = [];
  for (const track of sourceClip.tracks) {
    const stride = track.getValueSize();
    const val0 = Array.from(track.values.slice(0, stride));
    const vals = new Float32Array([...val0, ...val0]);
    if (track instanceof THREE.QuaternionKeyframeTrack) {
      newTracks.push(new THREE.QuaternionKeyframeTrack(track.name, [0, 1], vals));
    } else if (track instanceof THREE.VectorKeyframeTrack) {
      newTracks.push(new THREE.VectorKeyframeTrack(track.name, [0, 1], vals));
    }
  }
  return new THREE.AnimationClip(name, 1, newTracks);
}

interface BoneBindData {
  node: THREE.Object3D;
  localPos: THREE.Vector3;
  worldQuat: THREE.Quaternion;
  parentWorldQuat: THREE.Quaternion;
}

function collectBoneBindData(root: THREE.Object3D): Map<string, BoneBindData> {
  root.updateMatrixWorld(true);
  const map = new Map<string, BoneBindData>();
  const tmpWorld = new THREE.Quaternion();
  const tmpParent = new THREE.Quaternion();

  root.traverse((obj) => {
    if (!obj.name) return;
    obj.getWorldQuaternion(tmpWorld);
    if (obj.parent) {
      obj.parent.getWorldQuaternion(tmpParent);
    } else {
      tmpParent.identity();
    }
    map.set(obj.name, {
      node: obj,
      localPos: obj.position.clone(),
      worldQuat: tmpWorld.clone(),
      parentWorldQuat: tmpParent.clone()
    });
  });
  return map;
}

function retargetClipWorldSpace(
  sourceClip: THREE.AnimationClip,
  sourceRoot: THREE.Object3D,
  targetRoot: THREE.Object3D,
  newName: string
): THREE.AnimationClip {
  const srcBind = collectBoneBindData(sourceRoot);
  const dstBind = collectBoneBindData(targetRoot);

  const srcHips = srcBind.get('mixamorigHips') || srcBind.get('mixamorig:Hips');
  const dstHips = dstBind.get('mixamorigHips') || dstBind.get('mixamorig:Hips');
  const yRatio =
    srcHips && dstHips && Math.abs(srcHips.localPos.y) > 1e-4
      ? dstHips.localPos.y / srcHips.localPos.y
      : 1.0;

  const newTracks: THREE.KeyframeTrack[] = [];
  const qSrc = new THREE.Quaternion();
  const qDst = new THREE.Quaternion();
  const preQ = new THREE.Quaternion();
  const postQ = new THREE.Quaternion();

  for (const track of sourceClip.tracks) {
    const dotIdx = track.name.lastIndexOf('.');
    if (dotIdx <= 0) continue;
    const boneName = track.name.slice(0, dotIdx);
    const prop = track.name.slice(dotIdx + 1);
    const sData = srcBind.get(boneName);
    const dData = dstBind.get(boneName);
    if (!sData || !dData) continue;

    if (prop === 'quaternion' && track instanceof THREE.QuaternionKeyframeTrack) {
      preQ.copy(dData.parentWorldQuat).invert().multiply(sData.parentWorldQuat);
      postQ.copy(sData.worldQuat).invert().multiply(dData.worldQuat);

      const count = track.values.length / 4;
      const outVals = new Float32Array(track.values.length);
      const prevQ = new THREE.Quaternion();
      for (let i = 0; i < count; i++) {
        qSrc.set(
          track.values[i * 4],
          track.values[i * 4 + 1],
          track.values[i * 4 + 2],
          track.values[i * 4 + 3]
        );
        qDst.copy(preQ).multiply(qSrc).multiply(postQ).normalize();
        // Enforce quaternion hemisphere continuity so slerp NEVER spins 360 degrees
        if (i > 0 && prevQ.dot(qDst) < 0) {
          qDst.x = -qDst.x;
          qDst.y = -qDst.y;
          qDst.z = -qDst.z;
          qDst.w = -qDst.w;
        }
        prevQ.copy(qDst);
        outVals[i * 4] = qDst.x;
        outVals[i * 4 + 1] = qDst.y;
        outVals[i * 4 + 2] = qDst.z;
        outVals[i * 4 + 3] = qDst.w;
      }
      newTracks.push(new THREE.QuaternionKeyframeTrack(track.name, Array.from(track.times), outVals));
    } else if (
      prop === 'position' &&
      (boneName === 'mixamorigHips' || boneName === 'mixamorig:Hips') &&
      track instanceof THREE.VectorKeyframeTrack
    ) {
      const count = track.values.length / 3;
      const outVals = new Float32Array(track.values.length);
      for (let i = 0; i < count; i++) {
        const dx = (track.values[i * 3] - sData.localPos.x) * yRatio;
        const dy = (track.values[i * 3 + 1] - sData.localPos.y) * yRatio;
        const dz = (track.values[i * 3 + 2] - sData.localPos.z) * yRatio;
        outVals[i * 3] = dData.localPos.x + dx;
        outVals[i * 3 + 1] = dData.localPos.y + dy;
        outVals[i * 3 + 2] = dData.localPos.z + dz;
      }
      newTracks.push(new THREE.VectorKeyframeTrack(track.name, Array.from(track.times), outVals));
    }
  }

  return new THREE.AnimationClip(newName, sourceClip.duration, newTracks);
}

// ============================================================================
// 4B. PHYSICALLY-CALIBRATED WORLD-SPACE NATURAL LOCOMOTION & ACTION CLIPS
// Eliminates stiff statues, hand-through-skirt clipping, mincing walks,
// loop-seam snaps, leg-marching during waves, AND per-frame foot-sole dipping!
// ============================================================================
function buildNaturalLocomotionClips(
  sceneRoot: THREE.Group,
  clips: THREE.AnimationClip[],
  id: BaseGlbModelId,
  baseScale: number,
  baseOffset: THREE.Vector3
): Partial<Record<GlbAnimState, THREE.AnimationClip>> {
  const result: Partial<Record<GlbAnimState, THREE.AnimationClip>> = {};
  if (!clips.length) return result;

  // Clone scene graph temporarily to sample exact standing-pose bone transforms & shoe-sole vertices
  const tempRoot = SkeletonUtils.clone(sceneRoot);
  const boneMap = new Map<string, THREE.Object3D>();
  let soleSkinnedMesh: THREE.SkinnedMesh | null = null;
  tempRoot.traverse((obj) => {
    if (obj.name) boneMap.set(obj.name, obj);
    if (!soleSkinnedMesh && (obj as THREE.SkinnedMesh).isSkinnedMesh) {
      soleSkinnedMesh = obj as THREE.SkinnedMesh;
    }
  });

  // Pre-collect ~160 lowest shoe-sole vertex indices ONCE so every grounded keyframe clamps minSoleY >= +0.002!
  const soleVertIndices: number[] = [];
  if (soleSkinnedMesh) {
    tempRoot.updateMatrixWorld(true);
    const sm = soleSkinnedMesh as THREE.SkinnedMesh;
    const posAttr = sm.geometry.attributes.position as THREE.BufferAttribute;
    const tmpV = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i += 3) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(sm.matrixWorld);
      const ny = tmpV.y * baseScale + baseOffset.y;
      if (ny <= 0.055) {
        soleVertIndices.push(i);
      }
    }
  }
  const tmpSoleV = new THREE.Vector3();
  const measureMinSoleY = (): number => {
    if (!soleSkinnedMesh || soleVertIndices.length === 0) return 0.002;
    tempRoot.updateMatrixWorld(true);
    const sm = soleSkinnedMesh as THREE.SkinnedMesh;
    sm.skeleton.update();
    const posAttr = sm.geometry.attributes.position as THREE.BufferAttribute;
    let minY = Infinity;
    for (let k = 0; k < soleVertIndices.length; k++) {
      const vi = soleVertIndices[k];
      tmpSoleV.fromBufferAttribute(posAttr, vi);
      sm.applyBoneTransform(vi, tmpSoleV);
      tmpSoleV.applyMatrix4(sm.matrixWorld);
      const ny = tmpSoleV.y * baseScale + baseOffset.y;
      if (ny < minY) minY = ny;
    }
    return minY;
  };

  const applyClipFrame0ToMap = (clip: THREE.AnimationClip | undefined, filter?: (bone: string) => boolean) => {
    if (!clip) return;
    for (const track of clip.tracks) {
      const dotIdx = track.name.lastIndexOf('.');
      if (dotIdx <= 0) continue;
      const boneName = track.name.slice(0, dotIdx);
      const prop = track.name.slice(dotIdx + 1);
      if (filter && !filter(boneName)) continue;
      const node = boneMap.get(boneName);
      if (!node) continue;
      if (prop === 'quaternion' && track.values.length >= 4) {
        node.quaternion.set(track.values[0], track.values[1], track.values[2], track.values[3]).normalize();
      } else if (prop === 'position' && track.values.length >= 3) {
        node.position.set(track.values[0], track.values[1], track.values[2]);
      }
    }
  };

  const isLowerBodyBone = (bn: string) => {
    const l = bn.toLowerCase();
    return l.includes('hips') || l.includes('upleg') || l.includes('leg') || l.includes('foot') || l.includes('toe');
  };

  if (id === 'mia') {
    applyClipFrame0ToMap(pickClip(clips, ['agree', 'walk']));
  } else if (id === 'mike') {
    // Upper body relaxed arms-at-sides from afraid f0 + symmetric balanced legs from clap f0!
    applyClipFrame0ToMap(pickClip(clips, ['afraid', 'clap']));
    applyClipFrame0ToMap(pickClip(clips, ['clap']), isLowerBodyBone);
  } else {
    applyClipFrame0ToMap(pickClip(clips, ['fold_arms', 'greet']));
  }

  tempRoot.updateMatrixWorld(true);

  const standPose = new Map<
    string,
    { localQ: THREE.Quaternion; worldQ: THREE.Quaternion; worldQInv: THREE.Quaternion; localP: THREE.Vector3 }
  >();
  boneMap.forEach((node, name) => {
    const wq = new THREE.Quaternion();
    node.getWorldQuaternion(wq);
    standPose.set(name, {
      localQ: node.quaternion.clone(),
      worldQ: wq.clone(),
      worldQInv: wq.clone().invert(),
      localP: node.position.clone()
    });
  });

  // Three.js GLTFLoader sanitizes colons out of Mixamo bone names (mixamorigHips, mixamorigLeftArm, etc.)
  const resolveBoneName = (shortName: string): string => {
    const noColon = `mixamorig${shortName}`;
    if (standPose.has(noColon)) return noColon;
    return `mixamorig:${shortName}`;
  };
  const hipsBoneName = resolveBoneName('Hips');
  const hipsNode = boneMap.get(hipsBoneName) || null;

  const isGirl = id !== 'mike';
  // Girls need generous outward arm clearance so hands/wrists never clip into flared plaid skirts!
  const idleArmOut = isGirl ? 0.21 : 0.10;
  const walkArmOut = isGirl ? 0.22 : 0.115;
  const runArmOut = isGirl ? 0.175 : 0.115;
  // Subtle base-pose symmetry alignment (centers Mia's narrow right foot & levels Mike's slight afraid shoulder tilt)
  const miaRFootOut = id === 'mia' ? -0.055 : 0;
  const mikeLShoulderFix = id === 'mike' ? 0.05 : 0;
  const mikeLArmFixX = id === 'mike' ? -0.04 : 0;

  const euler = new THREE.Euler();
  const rWorld = new THREE.Quaternion();
  const qLocalDelta = new THREE.Quaternion();
  const qFinal = new THREE.Quaternion();

  const buildPeriodicClip = (
    clipName: string,
    duration: number,
    numSamples: number,
    samplePose: (
      tNorm: number,
      setDelta: (shortName: string, rx: number, ry: number, rz: number) => void,
      setHipsOffset: (dx: number, dy: number, dz: number) => void
    ) => void,
    options?: { periodic?: boolean; clampGround?: boolean }
  ): THREE.AnimationClip => {
    const isPeriodic = options?.periodic !== false;
    const clampGround = options?.clampGround !== false;
    const times: number[] = [];
    for (let s = 0; s <= numSamples; s++) {
      times.push((s / numSamples) * duration);
    }

    const controlledShortNames = [
      'Hips',
      'Spine',
      'Spine1',
      'Spine2',
      'Neck',
      'Head',
      'LeftShoulder',
      'LeftArm',
      'LeftForeArm',
      'LeftHand',
      'RightShoulder',
      'RightArm',
      'RightForeArm',
      'RightHand',
      'LeftUpLeg',
      'LeftLeg',
      'LeftFoot',
      'RightUpLeg',
      'RightLeg',
      'RightFoot'
    ];

    const quatTrackData = new Map<string, Float32Array>();
    const prevQuats = new Map<string, THREE.Quaternion>();
    for (const shortName of controlledShortNames) {
      const bn = resolveBoneName(shortName);
      if (standPose.has(bn)) {
        quatTrackData.set(bn, new Float32Array((numSamples + 1) * 4));
      }
    }
    const hipsPosData = standPose.has(hipsBoneName) ? new Float32Array((numSamples + 1) * 3) : null;

    const frameDeltas = new Map<string, [number, number, number]>();
    let hipDx = 0;
    let hipDy = 0;
    let hipDz = 0;

    const setDelta = (shortName: string, rx: number, ry: number, rz: number) => {
      frameDeltas.set(resolveBoneName(shortName), [rx, ry, rz]);
    };
    const setHipsOffset = (dx: number, dy: number, dz: number) => {
      hipDx = dx;
      hipDy = dy;
      hipDz = dz;
    };

    for (let s = 0; s <= numSamples; s++) {
      // Exact periodic closure for looping clips so loop seam is 0.000 degrees!
      const tNorm = isPeriodic && s === numSamples ? 0 : s / numSamples;
      frameDeltas.clear();
      hipDx = 0;
      hipDy = 0;
      hipDz = 0;
      samplePose(tNorm, setDelta, setHipsOffset);

      quatTrackData.forEach((arr, bn) => {
        const sp = standPose.get(bn)!;
        const d = frameDeltas.get(bn);
        if (d && (d[0] !== 0 || d[1] !== 0 || d[2] !== 0)) {
          euler.set(d[0], d[1], d[2], 'YXZ');
          rWorld.setFromEuler(euler);
          qLocalDelta.copy(sp.worldQInv).multiply(rWorld).multiply(sp.worldQ);
          qFinal.copy(sp.localQ).multiply(qLocalDelta).normalize();
        } else {
          qFinal.copy(sp.localQ);
        }

        // Apply to tempRoot bone so we can measure exact skinned shoe-sole height!
        const node = boneMap.get(bn);
        if (node) node.quaternion.copy(qFinal);

        const prev = prevQuats.get(bn);
        if (prev && prev.dot(qFinal) < 0) {
          qFinal.x = -qFinal.x;
          qFinal.y = -qFinal.y;
          qFinal.z = -qFinal.z;
          qFinal.w = -qFinal.w;
        }
        prevQuats.set(bn, qFinal.clone());

        arr[s * 4] = qFinal.x;
        arr[s * 4 + 1] = qFinal.y;
        arr[s * 4 + 2] = qFinal.z;
        arr[s * 4 + 3] = qFinal.w;
      });

      if (hipsPosData) {
        const hp = standPose.get(hipsBoneName)!.localP;
        let finalHipY = hp.y + hipDy;
        if (hipsNode) {
          hipsNode.position.set(hp.x + hipDx, finalHipY, hp.z + hipDz);
          if (clampGround) {
            const minSoleY = measureMinSoleY();
            // Clamp so lowest shoe sole vertex NEVER dips below y = +0.002 (zero pavement dipping!)
            if (minSoleY < 0.002) {
              const lift = (0.002 - minSoleY) / Math.max(baseScale, 1e-4);
              finalHipY += lift;
              hipsNode.position.y = finalHipY;
            }
          }
        }
        hipsPosData[s * 3] = hp.x + hipDx;
        hipsPosData[s * 3 + 1] = finalHipY;
        hipsPosData[s * 3 + 2] = hp.z + hipDz;
      }
    }

    const tracks: THREE.KeyframeTrack[] = [];
    // Include ALL other non-controlled bones (e.g. fingers, toes) locked to clean standing pose
    standPose.forEach((sp, bn) => {
      if (quatTrackData.has(bn)) return;
      const q = sp.localQ;
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${bn}.quaternion`,
          [0, duration],
          new Float32Array([q.x, q.y, q.z, q.w, q.x, q.y, q.z, q.w])
        )
      );
    });
    quatTrackData.forEach((arr, bn) => {
      tracks.push(new THREE.QuaternionKeyframeTrack(`${bn}.quaternion`, times, arr));
    });
    if (hipsPosData) {
      tracks.push(new THREE.VectorKeyframeTrack(`${hipsBoneName}.position`, times, hipsPosData));
    }
    return new THREE.AnimationClip(clipName, duration, tracks);
  };

  // 1. IDLE: Warm relaxed breathing, gentle weight shift, balanced shoulders, skirt-clearing arms, natural head scan
  result.idle = buildPeriodicClip(`${id}_natural_idle`, 3.6, 24, (t, setD, setHip) => {
    const p1 = t * Math.PI * 2;
    const p2 = t * Math.PI * 4;
    const breath = Math.sin(p2);
    const sway = Math.sin(p1);
    setHip(sway * 0.004, breath * 0.003, 0);
    setD('Hips', 0, sway * 0.022, -sway * 0.014);
    setD('Spine1', -0.01 + breath * 0.018, -sway * 0.018, sway * 0.012);
    setD('Spine2', breath * 0.015, 0, 0);
    setD('Head', -0.01 + Math.sin(p1 + 0.5) * 0.024, Math.sin(p1) * 0.085, Math.cos(p1) * 0.022);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('LeftArm', 0.02 + mikeLArmFixX + sway * 0.025, 0, idleArmOut + breath * 0.014);
    setD('LeftForeArm', -0.17 - breath * 0.02, 0, 0);
    setD('RightArm', 0.02 - sway * 0.025, 0, -idleArmOut - breath * 0.014);
    setD('RightForeArm', -0.17 - breath * 0.02, 0, 0);
    setD('LeftUpLeg', 0, 0, 0.022 + sway * 0.008);
    setD('RightUpLeg', 0, 0, -0.022 + miaRFootOut + sway * 0.008);
  });

  // 2. WALK: Smooth physically-calibrated natural stride (ZERO shoe dipping, ZERO stiff arms, ZERO skirt clip)
  result.walk = buildPeriodicClip(`${id}_natural_walk`, 1.0, 28, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const s = Math.sin(p);
    const c = Math.cos(p);
    const lHipX = -s * 0.40;
    const rHipX = s * 0.40;
    // Knee bends cleanly during swing recovery (c > 0 for left, c < 0 for right) and absorbs landing softly
    const lKneeX = Math.max(0, c) * 0.56 + Math.max(0, -s) * 0.12 + 0.04;
    const rKneeX = Math.max(0, -c) * 0.56 + Math.max(0, s) * 0.12 + 0.04;
    const lFootX = -lHipX * 0.34 - lKneeX * 0.20;
    const rFootX = -rHipX * 0.34 - rKneeX * 0.20;

    // Opposite natural arm swing cleared comfortably away from hips & plaid skirt
    const lArmX = s * 0.34 + mikeLArmFixX;
    const rArmX = -s * 0.34;
    const lForeX = -0.20 - Math.max(0, -s) * 0.28;
    const rForeX = -0.20 - Math.max(0, s) * 0.28;

    setHip(0, 0.004 + Math.abs(c) * 0.014, 0);
    setD('Hips', 0.025, s * 0.064, -s * 0.022);
    setD('Spine', 0.018, -s * 0.038, 0);
    setD('Spine1', 0.022, -s * 0.068, s * 0.016);
    setD('Head', -0.022, s * 0.028, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('LeftUpLeg', lHipX, 0, 0.022);
    setD('LeftLeg', lKneeX, 0, 0);
    setD('LeftFoot', lFootX, 0, 0);
    setD('RightUpLeg', rHipX, 0, -0.022 + miaRFootOut);
    setD('RightLeg', rKneeX, 0, 0);
    setD('RightFoot', rFootX, 0, 0);
    setD('LeftArm', lArmX, 0, walkArmOut);
    setD('LeftForeArm', lForeX, 0, 0);
    setD('RightArm', rArmX, 0, -walkArmOut);
    setD('RightForeArm', rForeX, 0, 0);
  });

  // 3. RUN: Athletic forward-leaning sprint (0.0° loop seam, deep knee drive & energetic bent-elbow arm pump)
  result.run = buildPeriodicClip(`${id}_natural_run`, 0.68, 28, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const s = Math.sin(p);
    const c = Math.cos(p);
    const lHipX = -s * 0.66 - 0.05;
    const rHipX = s * 0.66 - 0.05;
    const lKneeX = Math.max(0, c) * 0.94 + Math.max(0, -s) * 0.32 + 0.12;
    const rKneeX = Math.max(0, -c) * 0.94 + Math.max(0, s) * 0.32 + 0.12;
    const lFootX = -lHipX * 0.30 - lKneeX * 0.22;
    const rFootX = -rHipX * 0.30 - rKneeX * 0.22;

    const lArmX = s * 0.58 - 0.08 + mikeLArmFixX;
    const rArmX = -s * 0.58 - 0.08;
    const lForeX = -0.78 - Math.max(0, -s) * 0.34;
    const rForeX = -0.78 - Math.max(0, s) * 0.34;

    setHip(0, -0.012 + Math.abs(c) * 0.032, 0);
    setD('Hips', 0.09, s * 0.095, -s * 0.032);
    setD('Spine', 0.055, -s * 0.055, 0);
    setD('Spine1', 0.075, -s * 0.10, s * 0.022);
    setD('Head', -0.13, s * 0.038, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('LeftUpLeg', lHipX, 0, 0.022);
    setD('LeftLeg', lKneeX, 0, 0);
    setD('LeftFoot', lFootX, 0, 0);
    setD('RightUpLeg', rHipX, 0, -0.022 + miaRFootOut);
    setD('RightLeg', rKneeX, 0, 0);
    setD('RightFoot', rFootX, 0, 0);
    setD('LeftArm', lArmX, 0, runArmOut);
    setD('LeftForeArm', lForeX, 0, 0);
    setD('RightArm', rArmX, 0, -runArmOut);
    setD('RightForeArm', rForeX, 0, 0);
  });

  // 4. WAVE: Friendly planted-feet wave (ZERO marching legs in place!)
  result.wave = buildPeriodicClip(`${id}_planted_wave`, 1.4, 24, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const waveOsc = Math.sin(p * 2);
    const bodySway = Math.sin(p);
    setHip(bodySway * 0.005, Math.abs(bodySway) * 0.005, 0);
    setD('Hips', 0, -0.04 + bodySway * 0.03, 0);
    setD('Spine1', -0.02, 0.04, 0.04 + bodySway * 0.025);
    setD('Head', -0.04, 0.05, 0.07 + bodySway * 0.03);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('LeftArm', 0.03 + mikeLArmFixX, 0, idleArmOut + 0.04);
    setD('LeftForeArm', -0.18, 0, 0);
    setD('LeftUpLeg', 0, 0, 0.022);
    setD('RightUpLeg', 0, 0, -0.022 + miaRFootOut);
    // Right arm raised warmly out & up with friendly side-to-side wrist/forearm wave (stays clear of head/hair)
    setD('RightShoulder', 0, 0, -0.16);
    setD('RightArm', -0.32, 0.10, -1.92 + waveOsc * 0.14);
    setD('RightForeArm', -0.20, 0, -0.26 + waveOsc * 0.30);
    setD('RightHand', 0, 0, waveOsc * 0.16);
  });

  // 5. CHEER: Joyful symmetric raised-arms celebration bounce (planted feet, works cleanly on all 3 models!)
  result.cheer = buildPeriodicClip(`${id}_joyful_cheer`, 1.15, 24, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const pump = Math.sin(p * 2);
    const sway = Math.sin(p);
    const kneeBounce = Math.max(0, -pump) * 0.18;
    setHip(sway * 0.006, 0.012 + pump * 0.014, 0);
    setD('Hips', 0.02, sway * 0.04, -sway * 0.02);
    setD('Spine1', -0.07 - pump * 0.03, -sway * 0.03, sway * 0.03);
    setD('Head', -0.08 - pump * 0.04, sway * 0.06, sway * 0.04);
    setD('LeftUpLeg', -kneeBounce * 0.55, 0, 0.04);
    setD('LeftLeg', kneeBounce, 0, 0);
    setD('LeftFoot', -kneeBounce * 0.45, 0, 0);
    setD('RightUpLeg', -kneeBounce * 0.55, 0, -0.04 + miaRFootOut);
    setD('RightLeg', kneeBounce, 0, 0);
    setD('RightFoot', -kneeBounce * 0.45, 0, 0);
    setD('LeftShoulder', 0, 0, 0.16 + mikeLShoulderFix);
    setD('LeftArm', -0.28 + pump * 0.10, -0.10, 1.98 + pump * 0.16);
    setD('LeftForeArm', -0.26 + pump * 0.14, 0, 0.10);
    setD('RightShoulder', 0, 0, -0.16);
    setD('RightArm', -0.28 + pump * 0.10, 0.10, -1.98 - pump * 0.16);
    setD('RightForeArm', -0.26 + pump * 0.14, 0, -0.10);
  });

  // 6. KICK: Crisp 0.48s athletic soccer kick (planted left foot, fast right-leg follow-through & recovery)
  result.kick = buildPeriodicClip(
    `${id}_athletic_kick`,
    0.48,
    18,
    (t, setD, setHip) => {
      // Smooth windup (0..0.28) -> fast strike (0.28..0.62) -> balanced recovery (0.62..1.0)
      const windup = t < 0.30 ? Math.sin((t / 0.30) * Math.PI) : 0;
      const strike = t >= 0.22 && t <= 0.85 ? Math.sin(((t - 0.22) / 0.63) * Math.PI) : 0;
      const rLegSwing = windup * 0.46 - strike * 1.12;
      const rKnee = windup * 0.72 + strike * 0.14;
      setHip(0, 0.008 + strike * 0.008, 0);
      setD('Hips', -strike * 0.08, windup * 0.14 - strike * 0.20, strike * 0.06);
      setD('Spine1', -strike * 0.06, -windup * 0.12 + strike * 0.20, -strike * 0.05);
      setD('Head', strike * 0.06, 0, 0);
      setD('LeftUpLeg', strike * 0.06, 0, 0.04);
      setD('LeftLeg', 0.08 + strike * 0.08, 0, 0);
      setD('LeftFoot', -0.10 - strike * 0.06, 0, 0);
      setD('RightUpLeg', rLegSwing, 0, -0.05 + miaRFootOut);
      setD('RightLeg', rKnee, 0, 0);
      setD('RightFoot', strike * 0.22 - windup * 0.15, 0, 0);
      setD('LeftArm', -strike * 0.56 + windup * 0.22 + mikeLArmFixX, 0, idleArmOut + 0.22 * strike);
      setD('LeftForeArm', -0.22 - strike * 0.30, 0, 0);
      setD('RightArm', strike * 0.46 - windup * 0.24, 0, -idleArmOut - 0.16 * strike);
      setD('RightForeArm', -0.22 - strike * 0.24, 0, 0);
    },
    { periodic: false, clampGround: true }
  );

  // 7. SWING: Crisp 0.42s athletic tennis forehand swing (coil open -> explosive horizontal whip -> high follow-through)
  result.swing = buildPeriodicClip(
    `${id}_athletic_swing`,
    0.42,
    18,
    (t, setD, setHip) => {
      const coil = t < 0.28 ? Math.sin((t / 0.28) * Math.PI) : 0;
      const whip = t >= 0.18 && t <= 0.88 ? Math.sin(((t - 0.18) / 0.70) * Math.PI) : 0;
      const follow = THREE.MathUtils.smoothstep(t, 0.42, 0.92);
      const twist = -coil * 0.42 + whip * 0.48;
      setHip(0, -0.012 + whip * 0.016, 0);
      setD('Hips', 0.08, twist * 0.68, 0);
      setD('Spine1', 0.06, twist * 1.05, 0);
      setD('Head', -0.05, -twist * 0.9, 0);
      setD('LeftUpLeg', -0.16, 0, 0.08);
      setD('LeftLeg', 0.28, 0, 0);
      setD('LeftFoot', -0.12, 0, 0);
      setD('RightUpLeg', -0.14, 0, -0.08 + miaRFootOut);
      setD('RightLeg', 0.26, 0, 0);
      setD('RightFoot', -0.12, 0, 0);
      if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
      // Right arm opens cleanly to the right side during coil, then whips forward & up across the chest
      setD('RightShoulder', 0, -coil * 0.22 + whip * 0.26, -0.16);
      setD('RightArm', -0.45 + coil * 0.42 - whip * 0.92 - follow * 0.22, -coil * 0.44 + whip * 0.64, -0.34 - coil * 0.36 - whip * 0.24);
      setD('RightForeArm', -0.52 + coil * 0.16 - whip * 0.44, -0.14 + whip * 0.22, 0.08);
      setD('RightHand', 0.08 + whip * 0.12, 0, -0.06);
      setD('LeftArm', -0.38 + whip * 0.26 - coil * 0.18 + mikeLArmFixX, -0.16, idleArmOut + 0.18);
      setD('LeftForeArm', -0.58 - whip * 0.20, 0.12, 0);
    },
    { periodic: false, clampGround: true }
  );

  // 8. CROUCH: Grounded natural crouch (bent knees, flat planted shoes, balanced arms, subtle breathing)
  result.crouch = buildPeriodicClip(`${id}_grounded_crouch`, 2.4, 20, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const breath = Math.sin(p);
    setHip(0, -0.074 + breath * 0.004, 0);
    setD('Hips', 0.20, 0, 0);
    setD('Spine', 0.10, 0, 0);
    setD('Spine1', 0.10 + breath * 0.015, 0, 0);
    setD('Head', -0.28 - breath * 0.015, Math.sin(p * 0.5) * 0.04, 0);
    setD('LeftUpLeg', -0.84, 0, 0.075);
    setD('LeftLeg', 1.38, 0, 0);
    setD('LeftFoot', -0.52, 0, 0);
    setD('RightUpLeg', -0.84, 0, -0.075 + miaRFootOut);
    setD('RightLeg', 1.38, 0, 0);
    setD('RightFoot', -0.52, 0, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('LeftArm', -0.20 + mikeLArmFixX, 0, idleArmOut + 0.08);
    setD('LeftForeArm', -0.64, 0, 0);
    setD('RightArm', -0.20, 0, -idleArmOut - 0.08);
    setD('RightForeArm', -0.64, 0, 0);
  });

  // 9. JUMP: Athletic mid-air pose (knees lightly tucked, arms lifted for natural balance)
  result.jump = buildPeriodicClip(
    `${id}_athletic_jump`,
    1.2,
    16,
    (t, setD, setHip) => {
      const p = t * Math.PI * 2;
      const flutter = Math.sin(p) * 0.05;
      setHip(0, 0.025, 0);
      setD('Hips', 0.06, 0, 0);
      setD('Spine1', -0.06, 0, 0);
      setD('Head', 0.04, 0, 0);
      setD('LeftUpLeg', -0.52 + flutter, 0, 0.06);
      setD('LeftLeg', 0.84 + flutter, 0, 0);
      setD('LeftFoot', 0.26, 0, 0);
      setD('RightUpLeg', -0.34 - flutter, 0, -0.06 + miaRFootOut);
      setD('RightLeg', 0.64 - flutter, 0, 0);
      setD('RightFoot', 0.24, 0, 0);
      if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
      setD('LeftArm', -0.44 + flutter, 0, 0.62);
      setD('LeftForeArm', -0.62, 0, 0);
      setD('RightArm', -0.44 - flutter, 0, -0.62);
      setD('RightForeArm', -0.62, 0, 0);
    },
    { periodic: true, clampGround: false }
  );

  // 10. FISH_HOLD: Natural angler stance holding fishing rod steadily in right hand
  result.fish_hold = buildPeriodicClip(`${id}_fish_hold`, 3.0, 20, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const breath = Math.sin(p);
    const sway = Math.sin(p * 0.5);
    setHip(sway * 0.004, breath * 0.003, 0);
    setD('Hips', 0.02, -0.06 + sway * 0.02, 0);
    setD('Spine1', 0.03 + breath * 0.014, 0.04, 0);
    setD('Head', 0.05 + breath * 0.012, 0.02 + sway * 0.03, 0);
    setD('LeftUpLeg', -0.04, 0, 0.05);
    setD('LeftLeg', 0.08, 0, 0);
    setD('LeftFoot', -0.04, 0, 0);
    setD('RightUpLeg', 0.04, 0, -0.05 + miaRFootOut);
    setD('RightLeg', 0.06, 0, 0);
    setD('RightFoot', -0.06, 0, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    // Right arm lifted forward gripping the cork fishing rod handle squarely in front of the hip/chest
    setD('RightShoulder', 0, 0.08, -0.06);
    setD('RightArm', -0.58 + breath * 0.025, 0.14, -0.14);
    setD('RightForeArm', -0.66 - breath * 0.02, -0.14, 0.05);
    setD('RightHand', 0.10, 0, 0);
    // Left arm poised gently near the reel
    setD('LeftArm', -0.30 + mikeLArmFixX, -0.14, idleArmOut + 0.05);
    setD('LeftForeArm', -0.58 + breath * 0.02, 0.12, 0);
  });

  // 11. FISH_CAST: Crisp 0.52s overhead fishing pole whip cast -> forward hold
  result.fish_cast = buildPeriodicClip(
    `${id}_fish_cast`,
    0.52,
    18,
    (t, setD, setHip) => {
      // 0..0.34 draw rod up & back -> 0.34..0.76 whip forward -> 0.76..1.0 settle into hold
      const back = t < 0.38 ? Math.sin((t / 0.38) * Math.PI) : 0;
      const whip = t >= 0.28 ? Math.sin(Math.min(1, (t - 0.28) / 0.52) * Math.PI) : 0;
      const settle = THREE.MathUtils.smoothstep(t, 0.55, 1.0);
      setHip(0, 0.008 + back * 0.006, 0);
      setD('Hips', 0.02 + whip * 0.06, -back * 0.20 + whip * 0.14 - settle * 0.06, 0);
      setD('Spine1', -back * 0.10 + whip * 0.12 + settle * 0.03, -back * 0.18 + whip * 0.16, 0);
      setD('Head', back * 0.06 - whip * 0.04 + settle * 0.05, back * 0.10 - whip * 0.06, 0);
      setD('LeftUpLeg', -0.08, 0, 0.05);
      setD('LeftLeg', 0.14, 0, 0);
      setD('LeftFoot', -0.06, 0, 0);
      setD('RightUpLeg', 0.08, 0, -0.05 + miaRFootOut);
      setD('RightLeg', 0.12, 0, 0);
      setD('RightFoot', -0.10, 0, 0);
      if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
      setD('RightShoulder', 0, 0.10 - back * 0.12, -0.10 - back * 0.14);
      setD('RightArm', -0.58 - back * 1.48 - whip * 0.34, 0.14, -0.14 - back * 0.18);
      setD('RightForeArm', -0.66 - back * 0.32 + whip * 0.26, -0.14, 0.05);
      setD('RightHand', 0.10 + whip * 0.18, 0, 0);
      setD('LeftArm', -0.26 + back * 0.20 + mikeLArmFixX, -0.12, idleArmOut + 0.08);
      setD('LeftForeArm', -0.52, 0.10, 0);
    },
    { periodic: false, clampGround: true }
  );

  // 12. FISH_REEL: Dynamic rod-pulling & cranking animation when a fish bites or is being reeled in
  result.fish_reel = buildPeriodicClip(`${id}_fish_reel`, 0.72, 20, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const crank = Math.sin(p);
    const crankC = Math.cos(p);
    const tug = Math.sin(p * 2);
    setHip(0, 0.004, -0.006);
    setD('Hips', -0.04, -0.08, 0);
    setD('Spine1', -0.09 + tug * 0.025, 0.06, 0);
    setD('Head', 0.08, 0.04, 0);
    setD('LeftUpLeg', -0.12, 0, 0.06);
    setD('LeftLeg', 0.22, 0, 0);
    setD('LeftFoot', -0.10, 0, 0);
    setD('RightUpLeg', 0.06, 0, -0.06 + miaRFootOut);
    setD('RightLeg', 0.14, 0, 0);
    setD('RightFoot', -0.12, 0, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    setD('RightShoulder', 0, 0.10, -0.12);
    setD('RightArm', -1.06 + tug * 0.10, 0.12, -0.16);
    setD('RightForeArm', -0.58 - tug * 0.08, -0.12, 0.05);
    setD('RightHand', 0.14 + tug * 0.06, 0, 0);
    setD('LeftArm', -0.54 + crank * 0.10 + mikeLArmFixX, -0.22, idleArmOut - 0.02 + crankC * 0.06);
    setD('LeftForeArm', -0.82 + crankC * 0.22, 0.18, 0);
  });

  // 13. TENNIS_HOLD: Athletic tennis ready stance holding racket cleanly forward & clear of the body
  result.tennis_hold = buildPeriodicClip(`${id}_tennis_hold`, 1.8, 18, (t, setD, setHip) => {
    const p = t * Math.PI * 2;
    const bounce = Math.sin(p);
    const sway = Math.sin(p * 0.5);
    setHip(sway * 0.008, -0.026 + bounce * 0.007, 0);
    setD('Hips', 0.10, -0.04 + sway * 0.03, 0);
    setD('Spine1', 0.08 + bounce * 0.015, 0.04, 0);
    setD('Head', -0.10 + bounce * 0.01, sway * 0.03, 0);
    setD('LeftUpLeg', -0.20 + bounce * 0.02, 0, 0.08);
    setD('LeftLeg', 0.36 - bounce * 0.03, 0, 0);
    setD('LeftFoot', -0.15, 0, 0);
    setD('RightUpLeg', -0.18 + bounce * 0.02, 0, -0.08 + miaRFootOut);
    setD('RightLeg', 0.34 - bounce * 0.03, 0, 0);
    setD('RightFoot', -0.15, 0, 0);
    if (mikeLShoulderFix !== 0) setD('LeftShoulder', 0, 0, mikeLShoulderFix);
    // Right arm raised cleanly in front & slightly outward so the racket grip never clips legs or torso
    setD('RightShoulder', 0, 0.10, -0.12);
    setD('RightArm', -0.56 + bounce * 0.03, 0.10, -0.26);
    setD('RightForeArm', -0.68 - bounce * 0.025, -0.10, 0.08);
    setD('RightHand', 0.06, 0, -0.04);
    // Left arm balanced forward in athletic tennis ready stance
    setD('LeftArm', -0.44 + bounce * 0.025 + mikeLArmFixX, -0.16, idleArmOut + 0.14);
    setD('LeftForeArm', -0.66 + bounce * 0.02, 0.14, 0);
  });

  return result;
}

function loadRawGlbTemplate(id: BaseGlbModelId, attempt = 0): Promise<CachedGlbTemplate | null> {
  const cached = templateCache.get(id);
  if (cached) return Promise.resolve(cached);

  if (attempt === 0) {
    const existingPromise = rawTemplatePromises.get(id);
    if (existingPromise) return existingPromise;
  }

  const p = new Promise<CachedGlbTemplate | null>((resolve) => {
    const url = attempt === 0 ? MODEL_URLS[id] : `/models/${id}.glb`;
    sharedLoader.load(
      url,
      (gltf) => {
        try {
          const sceneRoot = gltf.scene || gltf.scenes[0];
          if (!sceneRoot) {
            rawTemplatePromises.delete(id);
            resolve(null);
            return;
          }

          sceneRoot.updateMatrixWorld(true);
          const rawBox = new THREE.Box3().setFromObject(sceneRoot);
          const rawSize = new THREE.Vector3();
          const rawCenter = new THREE.Vector3();
          rawBox.getSize(rawSize);
          rawBox.getCenter(rawCenter);
          const safeY = Math.max(rawSize.y, 1e-4);
          const baseScale = 1.0 / safeY;
          const baseOffset = new THREE.Vector3(
            -rawCenter.x * baseScale,
            -rawBox.min.y * baseScale,
            -rawCenter.z * baseScale
          );

          let firstMesh: THREE.Mesh | null = null;
          let firstDiffuseImg: CanvasImageSource | null = null;

          sceneRoot.traverse((obj) => {
            const m = obj as THREE.Mesh;
            if (!m.isMesh) return;
            if (!firstMesh) firstMesh = m;
            const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
            if (mat && mat.map && mat.map.image && !firstDiffuseImg) {
              firstDiffuseImg = mat.map.image as CanvasImageSource;
            }
          });

          let sourcePixels: Uint8ClampedArray | null = null;
          if (firstDiffuseImg) {
            try {
              const c = document.createElement('canvas');
              c.width = TEX_SIZE;
              c.height = TEX_SIZE;
              const ctx = c.getContext('2d');
              if (ctx) {
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(firstDiffuseImg, 0, 0, TEX_SIZE, TEX_SIZE);
                sourcePixels = ctx.getImageData(0, 0, TEX_SIZE, TEX_SIZE).data;
              }
            } catch {
              sourcePixels = null;
            }
          }

          let cleanMasks: CleanModelMasks | null = null;
          if (firstMesh && sourcePixels) {
            try {
              cleanMasks = buildCleanMasksFromMesh(firstMesh, sourcePixels, id);
            } catch (maskErr) {
              console.warn(`[EraVerse GLB] Mask build fallback for ${id}:`, maskErr);
              cleanMasks = null;
            }
          }
          const baseHairL = id === 'mia' ? 0.72 : id === 'mike' ? 0.22 : 0.16;

          const tpl: CachedGlbTemplate = {
            id,
            scene: sceneRoot,
            animations: gltf.animations || [],
            retargetedClips: {},
            sourcePixels,
            cleanMasks,
            baseScale,
            baseOffset,
            baseHairL,
            headCenterY: 0.822,
            headTopY: 0.985,
            faceFrontZ: id === 'mike' ? 0.128 : 0.122,
            chestY: 0.56,
            backZ: id === 'mike' ? -0.105 : -0.115
          };

          templateCache.set(id, tpl);
          resolve(tpl);
        } catch (parseErr) {
          console.warn(`[EraVerse GLB] Error initializing ${id} model:`, parseErr);
          rawTemplatePromises.delete(id);
          resolve(null);
        }
      },
      undefined,
      (err) => {
        console.warn(`[EraVerse GLB] Failed to load ${id} model (attempt ${attempt + 1}):`, err);
        rawTemplatePromises.delete(id);
        if (attempt === 0) {
          void loadRawGlbTemplate(id, 1).then(resolve);
        } else {
          resolve(null);
        }
      }
    );
  });

  if (attempt === 0) {
    rawTemplatePromises.set(id, p);
  }
  return p;
}

async function loadBaseGlbTemplate(id: BaseGlbModelId): Promise<CachedGlbTemplate | null> {
  const donorId: BaseGlbModelId | null = id === 'mike' ? 'annie' : id === 'annie' ? 'mike' : null;
  const [tpl, donor] = await Promise.all([
    loadRawGlbTemplate(id),
    donorId ? loadRawGlbTemplate(donorId) : Promise.resolve(null)
  ]);
  if (!tpl) return null;

  try {
    if (!tpl.retargetedClips.walk) {
      const natural = buildNaturalLocomotionClips(tpl.scene, tpl.animations, id, tpl.baseScale, tpl.baseOffset);
      Object.assign(tpl.retargetedClips, natural);
    }
    if (id === 'mike' && donor && !tpl.retargetedClips.dance) {
      const annieDance = pickClip(donor.animations, ['dance_03']);
      if (annieDance) {
        tpl.retargetedClips.dance = retargetClipWorldSpace(annieDance, donor.scene, tpl.scene, 'mike_natural_dance');
      }
    } else if (id === 'annie' && donor && !tpl.retargetedClips.sit) {
      const mikeSit = pickClip(donor.animations, ['sit']);
      if (mikeSit) {
        const fullRetargetSit = retargetClipWorldSpace(mikeSit, donor.scene, tpl.scene, 'annie_retargeted_sit_full');
        tpl.retargetedClips.sit = createPoseFromFrameZero(fullRetargetSit, 'annie_calm_sit');
      }
    }
  } catch (retargetErr) {
    console.warn(`[EraVerse GLB] Animation retarget fallback for ${id}:`, retargetErr);
  }

  return tpl;
}

export function preloadStudentGlbTemplates(): void {
  void loadBaseGlbTemplate('mia');
  void loadBaseGlbTemplate('mike');
  void loadBaseGlbTemplate('annie');
}

// Frame-budgeted queue so 80+ campus/interior characters spawn smoothly without freezing the main thread
const avatarBuildQueue: Array<() => void> = [];
let avatarQueueScheduled = false;

function pumpAvatarBuildQueue(): void {
  avatarQueueScheduled = false;
  const start = performance.now();
  let builtCount = 0;
  // Build up to 6 avatars per frame or ~10ms budget so campus stays silky smooth
  while (avatarBuildQueue.length > 0 && builtCount < 6 && performance.now() - start < 10) {
    const job = avatarBuildQueue.shift();
    if (job) job();
    builtCount++;
  }
  if (avatarBuildQueue.length > 0) {
    avatarQueueScheduled = true;
    requestAnimationFrame(pumpAvatarBuildQueue);
  }
}

function enqueueAvatarBuild(job: () => void, priority: 'high' | 'normal'): void {
  if (priority === 'high') {
    job();
    return;
  }
  avatarBuildQueue.push(job);
  if (!avatarQueueScheduled) {
    avatarQueueScheduled = true;
    requestAnimationFrame(pumpAvatarBuildQueue);
  }
}

// ============================================================================
// 5. SLEEK BONE-MOUNTED 3D ACCESSORIES
// ============================================================================
const sharedAccGeo = {
  lensRing: new THREE.TorusGeometry(0.032, 0.0042, 8, 20),
  lensGlass: new THREE.CircleGeometry(0.030, 16),
  rectFrame: new THREE.BoxGeometry(0.064, 0.038, 0.009),
  bridge: new THREE.BoxGeometry(0.022, 0.0055, 0.007),
  temple: new THREE.BoxGeometry(0.0055, 0.0055, 0.10),
  visor: new THREE.BoxGeometry(0.165, 0.040, 0.044),
  capDome: new THREE.SphereGeometry(0.122, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
  capBrim: new THREE.BoxGeometry(0.155, 0.011, 0.115),
  crownBand: new THREE.CylinderGeometry(0.070, 0.062, 0.048, 12, 1, false),
  crownSpike: new THREE.ConeGeometry(0.015, 0.042, 6),
  gradCapTop: new THREE.BoxGeometry(0.22, 0.012, 0.22),
  gradCapBase: new THREE.CylinderGeometry(0.082, 0.088, 0.048, 12),
  hpBand: new THREE.TorusGeometry(0.126, 0.011, 8, 20, Math.PI),
  hpCup: new THREE.CylinderGeometry(0.032, 0.032, 0.024, 12),
  bowWing: new THREE.SphereGeometry(0.036, 10, 8),
  bowKnot: new THREE.SphereGeometry(0.018, 10, 8),
  headband: new THREE.TorusGeometry(0.114, 0.010, 8, 20, Math.PI * 1.12),
  beanieDome: new THREE.SphereGeometry(0.126, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
  beaniePom: new THREE.SphereGeometry(0.028, 10, 8),
  beretDisc: new THREE.CylinderGeometry(0.132, 0.105, 0.045, 16),
  beretStem: new THREE.CylinderGeometry(0.008, 0.008, 0.024, 8),
  catEar: new THREE.ConeGeometry(0.030, 0.062, 6),
  halo: new THREE.TorusGeometry(0.095, 0.009, 8, 24),
  backpackBody: new THREE.CapsuleGeometry(0.072, 0.09, 6, 12),
  backpackPocket: new THREE.CapsuleGeometry(0.045, 0.04, 5, 10),
  packStrap: new THREE.BoxGeometry(0.020, 0.14, 0.014),
  packBuckle: new THREE.BoxGeometry(0.018, 0.014, 0.014),
  packTechBar: new THREE.BoxGeometry(0.11, 0.012, 0.012),
  packBottle: new THREE.CylinderGeometry(0.016, 0.016, 0.065, 10),
  scarfRing: new THREE.TorusGeometry(0.068, 0.019, 8, 18),
  scarfTail: new THREE.CapsuleGeometry(0.018, 0.09, 5, 8),
  medalRibbon: new THREE.BoxGeometry(0.018, 0.075, 0.006),
  medalDisc: new THREE.CylinderGeometry(0.022, 0.022, 0.007, 14),
  wingBlade: new THREE.CapsuleGeometry(0.026, 0.14, 5, 8)
};

function attachBoneAccessories(
  container: THREE.Group,
  clonedRoot: THREE.Object3D,
  tpl: CachedGlbTemplate,
  style: UniqueGlbCharacterStyle,
  targetHeight: number
): THREE.Material[] {
  const createdMats: THREE.Material[] = [];
  const makeMat = (color: string | number, opacity = 1, roughness = 0.68, metalness = 0.06) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      envMapIntensity: 0.25,
      transparent: opacity < 1,
      opacity
    });
    createdMats.push(mat);
    return mat;
  };

  let headBone: THREE.Object3D | null = null;
  let spineBone: THREE.Object3D | null = null;
  clonedRoot.traverse((obj) => {
    const n = obj.name.toLowerCase();
    if (!headBone && (n === 'mixamorighead' || n === 'mixamorig:head' || n.endsWith(':head') || n === 'head')) {
      headBone = obj;
    }
    if (
      !spineBone &&
      (n === 'mixamorigspine2' ||
        n === 'mixamorig:spine2' ||
        n.endsWith(':spine2') ||
        n === 'spine2' ||
        n === 'mixamorigspine1' ||
        n.endsWith(':spine1'))
    ) {
      spineBone = obj;
    }
  });

  container.updateMatrixWorld(true);
  const containerWorldQuat = new THREE.Quaternion();
  container.getWorldQuaternion(containerWorldQuat);

  const mountToBone = (bone: THREE.Object3D, accGroup: THREE.Group, normX: number, normY: number, normZ: number) => {
    const worldPt = new THREE.Vector3(normX * targetHeight, normY * targetHeight, normZ * targetHeight);
    container.localToWorld(worldPt);
    bone.worldToLocal(worldPt);

    const boneWorldScale = new THREE.Vector3();
    bone.getWorldScale(boneWorldScale);
    const invS = targetHeight / Math.max(boneWorldScale.y, 1e-4);

    const boneWorldQuat = new THREE.Quaternion();
    bone.getWorldQuaternion(boneWorldQuat);
    const alignQuat = boneWorldQuat.clone().invert().multiply(containerWorldQuat);

    accGroup.position.copy(worldPt);
    accGroup.quaternion.copy(alignQuat);
    accGroup.scale.setScalar(invS);
    bone.add(accGroup);
  };

  if (headBone) {
    if (style.eyewear !== 'none') {
      const eyeGroup = new THREE.Group();
      const frameColor =
        style.eyewear === 'aviator_shades'
          ? '#d97706'
          : style.eyewear === 'star_shades'
          ? '#ec4899'
          : style.eyewear === 'cyber_visor'
          ? style.accentHex
          : '#27272a';
      const frameMat = makeMat(frameColor, 1, 0.42, 0.38);
      const lensMat =
        style.eyewear === 'aviator_shades' || style.eyewear === 'sport_shades'
          ? makeMat('#0f172a', 0.82, 0.25, 0.2)
          : style.eyewear === 'star_shades'
          ? makeMat('#db2777', 0.72, 0.22, 0.25)
          : style.eyewear === 'cyber_visor'
          ? makeMat('#38bdf8', 0.65, 0.25, 0.2)
          : makeMat('#e0f2fe', 0.26, 0.2, 0.1);

      if (style.eyewear === 'cyber_visor') {
        eyeGroup.add(new THREE.Mesh(sharedAccGeo.visor, lensMat));
      } else if (style.eyewear === 'rect_glasses' || style.eyewear === 'sport_shades') {
        [-0.042, 0.042].forEach((lx) => {
          const frame = new THREE.Mesh(sharedAccGeo.rectFrame, frameMat);
          frame.position.set(lx, 0, 0);
          eyeGroup.add(frame);
          const lens = new THREE.Mesh(sharedAccGeo.rectFrame, lensMat);
          lens.scale.set(0.84, 0.76, 1.05);
          lens.position.set(lx, 0, 0.002);
          eyeGroup.add(lens);
        });
        eyeGroup.add(new THREE.Mesh(sharedAccGeo.bridge, frameMat));
      } else {
        [-0.042, 0.042].forEach((lx) => {
          const ring = new THREE.Mesh(sharedAccGeo.lensRing, frameMat);
          ring.position.set(lx, 0, 0);
          eyeGroup.add(ring);
          const lens = new THREE.Mesh(sharedAccGeo.lensGlass, lensMat);
          lens.position.set(lx, 0, 0.002);
          eyeGroup.add(lens);
        });
        eyeGroup.add(new THREE.Mesh(sharedAccGeo.bridge, frameMat));
      }
      [-0.076, 0.076].forEach((tx) => {
        const arm = new THREE.Mesh(sharedAccGeo.temple, frameMat);
        arm.position.set(tx, 0.004, -0.048);
        eyeGroup.add(arm);
      });

      mountToBone(headBone, eyeGroup, 0, tpl.headCenterY, tpl.faceFrontZ);
    }

    if (style.headwear !== 'none') {
      const hatGroup = new THREE.Group();
      const primaryMat = makeMat(style.bottomHex, 1, 0.78, 0.02);
      const accentMat = makeMat(style.accentHex, 1, 0.72, 0.05);
      const goldMat = makeMat('#eab308', 1, 0.35, 0.45);
      const darkMat = makeMat('#1e293b', 1, 0.72, 0.08);

      if (style.headwear === 'cap') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.capDome, primaryMat));
        const brim = new THREE.Mesh(sharedAccGeo.capBrim, accentMat);
        brim.position.set(0, 0.008, 0.088);
        brim.rotation.x = 0.12;
        hatGroup.add(brim);
        mountToBone(headBone, hatGroup, 0, tpl.headTopY - 0.068, -0.006);
      } else if (style.headwear === 'crown') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.crownBand, goldMat));
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          const sp = new THREE.Mesh(sharedAccGeo.crownSpike, goldMat);
          sp.position.set(Math.cos(ang) * 0.058, 0.040, Math.sin(ang) * 0.058);
          hatGroup.add(sp);
        }
        mountToBone(headBone, hatGroup, 0, tpl.headTopY + 0.012, 0);
      } else if (style.headwear === 'grad') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.gradCapBase, darkMat));
        const top = new THREE.Mesh(sharedAccGeo.gradCapTop, darkMat);
        top.position.y = 0.032;
        top.rotation.y = Math.PI / 4;
        hatGroup.add(top);
        const tassel = new THREE.Mesh(sharedAccGeo.medalRibbon, goldMat);
        tassel.position.set(0.10, -0.005, 0.025);
        hatGroup.add(tassel);
        mountToBone(headBone, hatGroup, 0, tpl.headTopY - 0.012, 0);
      } else if (style.headwear === 'headphones') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.hpBand, darkMat));
        [-0.124, 0.124].forEach((hx) => {
          const cup = new THREE.Mesh(sharedAccGeo.hpCup, accentMat);
          cup.rotation.z = Math.PI / 2;
          cup.position.set(hx, 0, 0);
          hatGroup.add(cup);
        });
        mountToBone(headBone, hatGroup, 0, tpl.headCenterY + 0.048, -0.008);
      } else if (style.headwear === 'bow') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.bowKnot, accentMat));
        [-1, 1].forEach((side) => {
          const wing = new THREE.Mesh(sharedAccGeo.bowWing, accentMat);
          wing.scale.set(1.25, 0.72, 0.55);
          wing.position.set(side * 0.036, 0.005, 0);
          wing.rotation.z = side * -0.22;
          hatGroup.add(wing);
        });
        mountToBone(headBone, hatGroup, 0.062, tpl.headTopY - 0.028, 0.035);
      } else if (style.headwear === 'headband') {
        const band = new THREE.Mesh(sharedAccGeo.headband, accentMat);
        band.rotation.x = -0.28;
        hatGroup.add(band);
        mountToBone(headBone, hatGroup, 0, tpl.headCenterY + 0.056, 0.014);
      } else if (style.headwear === 'beanie') {
        hatGroup.add(new THREE.Mesh(sharedAccGeo.beanieDome, primaryMat));
        const pom = new THREE.Mesh(sharedAccGeo.beaniePom, accentMat);
        pom.position.set(0, 0.126, -0.012);
        hatGroup.add(pom);
        mountToBone(headBone, hatGroup, 0, tpl.headTopY - 0.072, -0.01);
      } else if (style.headwear === 'cat_ears') {
        const earMat = makeMat(style.hairHex, 1, 0.78, 0.02);
        const innerMat = makeMat('#f9a8d4', 1, 0.82, 0);
        [-0.068, 0.068].forEach((ex) => {
          const ear = new THREE.Mesh(sharedAccGeo.catEar, earMat);
          ear.position.set(ex, 0.018, 0.01);
          ear.rotation.z = ex < 0 ? 0.26 : -0.26;
          hatGroup.add(ear);
          const inner = new THREE.Mesh(sharedAccGeo.catEar, innerMat);
          inner.scale.set(0.55, 0.6, 0.55);
          inner.position.set(ex, 0.016, 0.020);
          inner.rotation.z = ex < 0 ? 0.26 : -0.26;
          hatGroup.add(inner);
        });
        mountToBone(headBone, hatGroup, 0, tpl.headTopY - 0.022, 0.008);
      } else if (style.headwear === 'beret') {
        const beretMat = makeMat('#be185d', 1, 0.75, 0.04);
        const disc = new THREE.Mesh(sharedAccGeo.beretDisc, beretMat);
        disc.rotation.z = -0.22;
        disc.rotation.x = -0.10;
        hatGroup.add(disc);
        const stem = new THREE.Mesh(sharedAccGeo.beretStem, beretMat);
        stem.position.set(-0.01, 0.03, 0);
        stem.rotation.z = -0.22;
        hatGroup.add(stem);
        mountToBone(headBone, hatGroup, -0.015, tpl.headTopY + 0.002, -0.008);
      } else if (style.headwear === 'halo') {
        const ring = new THREE.Mesh(sharedAccGeo.halo, goldMat);
        ring.rotation.x = Math.PI / 2;
        hatGroup.add(ring);
        mountToBone(headBone, hatGroup, 0, tpl.headTopY + 0.065, 0);
      }
    }
  }

  if (spineBone && style.backGear !== 'none') {
    const gearGroup = new THREE.Group();
    const packMat = makeMat(style.bottomHex, 1, 0.80, 0.02);
    const accentMat = makeMat(style.accentHex, 1, 0.75, 0.04);
    const goldMat = makeMat('#eab308', 1, 0.35, 0.45);
    const wingMat = makeMat('#f8fafc', 0.94, 0.65, 0.05);

    if (
      style.backGear === 'backpack' ||
      style.backGear === 'daypack' ||
      style.backGear === 'explorer_pack' ||
      style.backGear === 'tech_pack'
    ) {
      const isDay = style.backGear === 'daypack';
      const isExp = style.backGear === 'explorer_pack';
      const isTech = style.backGear === 'tech_pack';

      const bodyColor = isDay ? '#d97706' : isExp ? '#0f766e' : isTech ? '#0f172a' : style.bottomHex;
      const pocketColor = isDay ? '#fef3c7' : isExp ? '#f59e0b' : isTech ? '#06b6d4' : style.accentHex;
      const trimColor = isTech ? '#38bdf8' : isExp ? '#78350f' : '#92400e';

      const customBodyMat = makeMat(bodyColor, 1, isTech ? 0.35 : 0.78, isTech ? 0.25 : 0.04);
      const customPocketMat = makeMat(pocketColor, 1, isTech ? 0.32 : 0.74, isTech ? 0.28 : 0.05);
      const trimMat = makeMat(trimColor, 1, 0.45, isTech ? 0.4 : 0.15);

      const body = new THREE.Mesh(sharedAccGeo.backpackBody, customBodyMat);
      body.scale.set(isTech ? 1.24 : 1.18, isExp ? 1.12 : 1.0, isTech ? 0.62 : 0.68);
      gearGroup.add(body);

      const pocket = new THREE.Mesh(sharedAccGeo.backpackPocket, customPocketMat);
      pocket.scale.set(1.15, 0.92, 0.62);
      pocket.position.set(0, -0.042, -0.048);
      gearGroup.add(pocket);

      // Shoulder straps wrapping cleanly over the collarbones
      [-0.068, 0.068].forEach((sx) => {
        const strap = new THREE.Mesh(sharedAccGeo.packStrap, trimMat);
        strap.position.set(sx, 0.015, 0.048);
        gearGroup.add(strap);
      });

      if (isExp) {
        // Explorer twin buckles & side water bottle
        [-0.036, 0.036].forEach((bx) => {
          const buckle = new THREE.Mesh(sharedAccGeo.packBuckle, goldMat);
          buckle.position.set(bx, 0.01, -0.058);
          gearGroup.add(buckle);
        });
        const bottle = new THREE.Mesh(sharedAccGeo.packBottle, makeMat('#38bdf8', 0.92, 0.25, 0.1));
        bottle.position.set(0.095, -0.02, -0.01);
        gearGroup.add(bottle);
      } else if (isTech) {
        // Scholar Tech Pack glowing cyan strip
        const ledMat = new THREE.MeshStandardMaterial({
          color: '#38bdf8',
          emissive: '#06b6d4',
          emissiveIntensity: 0.95,
          roughness: 0.2,
          metalness: 0.3
        });
        createdMats.push(ledMat);
        const bar = new THREE.Mesh(sharedAccGeo.packTechBar, ledMat);
        bar.position.set(0, 0.042, -0.052);
        gearGroup.add(bar);
      }

      mountToBone(spineBone, gearGroup, 0, tpl.chestY - 0.015, tpl.backZ - 0.025);
    } else if (style.backGear === 'scarf') {
      const ring = new THREE.Mesh(sharedAccGeo.scarfRing, accentMat);
      ring.rotation.x = Math.PI / 2;
      gearGroup.add(ring);
      const tail = new THREE.Mesh(sharedAccGeo.scarfTail, accentMat);
      tail.position.set(0.036, -0.068, 0.052);
      tail.rotation.z = -0.14;
      gearGroup.add(tail);
      mountToBone(spineBone, gearGroup, 0, 0.672, 0.01);
    } else if (style.backGear === 'medal') {
      const rib = new THREE.Mesh(sharedAccGeo.medalRibbon, accentMat);
      rib.position.set(0, 0.036, 0);
      gearGroup.add(rib);
      const disc = new THREE.Mesh(sharedAccGeo.medalDisc, goldMat);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(0, -0.006, 0.004);
      gearGroup.add(disc);
      mountToBone(spineBone, gearGroup, 0, tpl.chestY + 0.035, 0.088);
    } else if (style.backGear === 'wings') {
      [-1, 1].forEach((side) => {
        for (let f = 0; f < 3; f++) {
          const feather = new THREE.Mesh(sharedAccGeo.wingBlade, wingMat);
          feather.position.set(side * (0.095 + f * 0.018), 0.045 - f * 0.048, -0.02);
          feather.rotation.z = side * (1.28 - f * 0.22);
          feather.rotation.y = side * -0.26;
          gearGroup.add(feather);
        }
      });
      mountToBone(spineBone, gearGroup, 0, tpl.chestY + 0.02, tpl.backZ);
    }
  }

  return createdMats;
}

// ============================================================================
// 6. NATURAL ANIMATION CONTROLLER (ZERO STRETCHING, UPRIGHT WALK, CLEAN SIT)
// ============================================================================
const _breathEuler = new THREE.Euler();
const _breathQuat = new THREE.Quaternion();

export function createCustomizedGlbAvatar(
  opts: GlbAvatarInputOpts,
  config?: {
    targetHeight?: number;
    initialState?: GlbAnimState;
    priority?: 'high' | 'normal';
    onReady?: () => void;
  }
): GlbAvatarController {
  const style = resolveUniqueGlbCharacterStyle(opts);
  const container = new THREE.Group();
  const baseTargetHeight = config?.targetHeight ?? 3.24;
  const priority = config?.priority ?? 'normal';

  let loaded = false;
  let disposed = false;
  let mixer: THREE.AnimationMixer | null = null;
  let activeState: GlbAnimState = config?.initialState ?? 'idle';
  let activeAction: THREE.AnimationAction | null = null;
  const actions: Partial<Record<GlbAnimState, THREE.AnimationAction>> = {};
  const ownedMaterials: THREE.Material[] = [];

  let breathTime = (hashString(style.key) % 100) * 0.06;
  let rightHandBone: THREE.Object3D | null = null;
  let breathBones: {
    spine1: THREE.Object3D | null;
    head: THREE.Object3D | null;
  } | null = null;

  const playState = (nextState: GlbAnimState, forceRestart = false, moveSpeed?: number) => {
    const computeTimeScale = (state: GlbAnimState, speed?: number) => {
      if (state === 'walk') {
        // Sync stride cadence cleanly to ground travel speed so feet never slide or skate!
        const ref = speed !== undefined && speed > 0.2 ? speed / 5.2 : 1.0;
        return THREE.MathUtils.clamp(ref, 0.68, 1.48);
      }
      if (state === 'run') {
        const ref = speed !== undefined && speed > 1.0 ? speed / 12.2 : 1.0;
        return THREE.MathUtils.clamp(ref, 0.85, 1.38);
      }
      if (state === 'kick' || state === 'save' || state === 'fish_cast') return 1.05;
      if (state === 'fish_reel') return 1.15;
      if (state === 'swing') return 1.12;
      if (
        state === 'wave' ||
        state === 'cheer' ||
        state === 'crouch' ||
        state === 'jump' ||
        state === 'fish_hold' ||
        state === 'tennis_hold'
      ) {
        return 1.0;
      }
      return 0.95;
    };

    if (!mixer) {
      activeState = nextState;
      return;
    }
    const nextAction = actions[nextState] || actions.idle;
    if (!nextAction) {
      activeState = nextState;
      return;
    }
    if (activeAction === nextAction && !forceRestart && activeState === nextState) {
      // Smoothly adapt walk/run cadence even while staying in the same state
      if (nextState === 'walk' || nextState === 'run') {
        const targetScale = computeTimeScale(nextState, moveSpeed);
        nextAction.timeScale += (targetScale - nextAction.timeScale) * 0.25;
      }
      return;
    }

    const isOneShot =
      nextState === 'kick' || nextState === 'swing' || nextState === 'save' || nextState === 'fish_cast';
    nextAction.enabled = true;
    nextAction.reset();

    if (isOneShot) {
      nextAction.setLoop(THREE.LoopOnce, 1);
      nextAction.clampWhenFinished = true;
      nextAction.timeScale = computeTimeScale(nextState, moveSpeed);
      nextAction.setEffectiveWeight(1.0);
    } else {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
      nextAction.timeScale = computeTimeScale(nextState, moveSpeed);
      nextAction.setEffectiveWeight(1.0);
    }

    const fadeDur = isOneShot ? 0.08 : 0.22;
    if (activeAction && activeAction !== nextAction) {
      nextAction.play();
      activeAction.crossFadeTo(nextAction, fadeDur, false);
    } else {
      nextAction.fadeIn(fadeDur).play();
    }

    activeAction = nextAction;
    activeState = nextState;
  };

  void loadBaseGlbTemplate(style.baseModel).then((tpl) => {
    if (disposed || !tpl) return;

    enqueueAvatarBuild(() => {
      if (disposed) return;

      const cloned = SkeletonUtils.clone(tpl.scene);
      const finalHeight = baseTargetHeight * style.heightScale;

      cloned.scale.set(
        tpl.baseScale * finalHeight * style.widthScale,
        tpl.baseScale * finalHeight,
        tpl.baseScale * finalHeight * style.widthScale
      );
      cloned.position.set(
        tpl.baseOffset.x * finalHeight * style.widthScale,
        tpl.baseOffset.y * finalHeight,
        tpl.baseOffset.z * finalHeight * style.widthScale
      );

      let customTex: THREE.CanvasTexture | null = null;
      try {
        customTex = getOrCreateRecoloredTexture(tpl, style);
      } catch (texErr) {
        console.warn(`[EraVerse GLB] Recolor texture fallback for ${style.baseModel}:`, texErr);
        customTex = null;
      }

      cloned.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
          mesh.frustumCulled = false;
        }

        const origMat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
        const diffuseMap = customTex || origMat?.map || null;
        if (diffuseMap) {
          diffuseMap.colorSpace = THREE.SRGBColorSpace;
          diffuseMap.flipY = false;
        }

        const studioMat = new THREE.MeshStandardMaterial({
          map: diffuseMap,
          color: 0xf4f1ed,
          roughness: 0.90,
          metalness: 0.0,
          envMapIntensity: 0.20
        });
        ownedMaterials.push(studioMat);
        mesh.material = studioMat;
      });

      container.add(cloned);

      const accMats = attachBoneAccessories(container, cloned, tpl, style, finalHeight);
      ownedMaterials.push(...accMats);

      let spine1: THREE.Object3D | null = null;
      let head: THREE.Object3D | null = null;
      let rHand: THREE.Object3D | null = null;
      cloned.traverse((obj) => {
        const n = obj.name.toLowerCase();
        if (!spine1 && (n === 'mixamorigspine1' || n.endsWith(':spine1') || n === 'spine1')) spine1 = obj;
        if (!head && (n === 'mixamorighead' || n.endsWith(':head') || n === 'head')) head = obj;
        if (!rHand && (n === 'mixamorigrighthand' || n.endsWith(':righthand') || n === 'righthand')) rHand = obj;
      });
      breathBones = { spine1, head };
      rightHandBone = rHand;

      const clips = tpl.animations;
      if (clips.length > 0) {
        mixer = new THREE.AnimationMixer(cloned);
        const naturalIdle = tpl.retargetedClips.idle ? mixer.clipAction(tpl.retargetedClips.idle) : null;
        const naturalWalk = tpl.retargetedClips.walk ? mixer.clipAction(tpl.retargetedClips.walk) : null;
        const naturalRun = tpl.retargetedClips.run ? mixer.clipAction(tpl.retargetedClips.run) : null;
        const naturalWave = tpl.retargetedClips.wave ? mixer.clipAction(tpl.retargetedClips.wave) : null;
        const naturalCheer = tpl.retargetedClips.cheer ? mixer.clipAction(tpl.retargetedClips.cheer) : null;
        const naturalKick = tpl.retargetedClips.kick ? mixer.clipAction(tpl.retargetedClips.kick) : null;
        const naturalSwing = tpl.retargetedClips.swing ? mixer.clipAction(tpl.retargetedClips.swing) : null;
        const naturalCrouch = tpl.retargetedClips.crouch ? mixer.clipAction(tpl.retargetedClips.crouch) : null;
        const naturalJump = tpl.retargetedClips.jump ? mixer.clipAction(tpl.retargetedClips.jump) : null;
        const naturalFishHold = tpl.retargetedClips.fish_hold ? mixer.clipAction(tpl.retargetedClips.fish_hold) : null;
        const naturalFishCast = tpl.retargetedClips.fish_cast ? mixer.clipAction(tpl.retargetedClips.fish_cast) : null;
        const naturalFishReel = tpl.retargetedClips.fish_reel ? mixer.clipAction(tpl.retargetedClips.fish_reel) : null;
        const naturalTennisHold = tpl.retargetedClips.tennis_hold
          ? mixer.clipAction(tpl.retargetedClips.tennis_hold)
          : null;

        if (style.baseModel === 'mia') {
          const agreeClip = pickClip(clips, ['agree'])!;
          const sitClip = pickClip(clips, ['sit', 'agree'])!;
          actions.idle = naturalIdle || mixer.clipAction(createPoseFromFrameZero(agreeClip, 'mia_calm_idle'));
          actions.walk = naturalWalk || mixer.clipAction(pickClip(clips, ['walk'])!);
          actions.run = naturalRun || mixer.clipAction(pickClip(clips, ['run', 'walk'])!);
          actions.sit = mixer.clipAction(createPoseFromFrameZero(sitClip, 'mia_calm_sit'));
          actions.wave = naturalWave || mixer.clipAction(pickClip(clips, ['greet', 'heart_pose'])!);
          actions.dance = mixer.clipAction(pickClip(clips, ['dance_03', 'dance_01'])!);
          actions.cheer = naturalCheer || mixer.clipAction(pickClip(clips, ['heart_pose', 'dance_03'])!);
          actions.kick = naturalKick || mixer.clipAction(pickClip(clips, ['box_02', 'box_03'])!);
          actions.swing = naturalSwing || actions.kick;
          actions.crouch = naturalCrouch || actions.idle;
          actions.jump = naturalJump || actions.idle;
          actions.fish_hold = naturalFishHold || actions.idle;
          actions.fish_cast = naturalFishCast || actions.fish_hold;
          actions.fish_reel = naturalFishReel || actions.fish_hold;
          actions.tennis_hold = naturalTennisHold || actions.idle;
          actions.save = mixer.clipAction(pickClip(clips, ['box_03', 'agree'])!);
        } else if (style.baseModel === 'mike') {
          const calmBaseClip = pickClip(clips, ['afraid', 'clap'])!;
          const sitClip = pickClip(clips, ['sit'])!;
          const clapClip = pickClip(clips, ['clap'])!;

          actions.idle = naturalIdle || mixer.clipAction(createPoseFromFrameZero(calmBaseClip, 'mike_calm_idle'));
          actions.walk = naturalWalk || mixer.clipAction(pickClip(clips, ['run'])!);
          actions.run = naturalRun || mixer.clipAction(pickClip(clips, ['run'])!);
          actions.sit = mixer.clipAction(createPoseFromFrameZero(sitClip, 'mike_calm_sit'));
          actions.wave = naturalWave || mixer.clipAction(clapClip);
          actions.dance = mixer.clipAction(tpl.retargetedClips.dance || clapClip);
          actions.cheer = naturalCheer || mixer.clipAction(clapClip);
          actions.kick = naturalKick || mixer.clipAction(pickClip(clips, ['front_kick_01', 'front_kick_02'])!);
          actions.swing = naturalSwing || actions.kick;
          actions.crouch = naturalCrouch || actions.idle;
          actions.jump = naturalJump || actions.idle;
          actions.fish_hold = naturalFishHold || actions.idle;
          actions.fish_cast = naturalFishCast || actions.fish_hold;
          actions.fish_reel = naturalFishReel || actions.fish_hold;
          actions.tennis_hold = naturalTennisHold || actions.idle;
          actions.save = mixer.clipAction(pickClip(clips, ['football_save', 'front_kick_02'])!);
        } else {
          const calmBaseClip = pickClip(clips, ['fold_arms', 'greet'])!;
          const annieFallbackIdle = mixer.clipAction(createPoseFromFrameZero(calmBaseClip, 'annie_calm_idle'));

          actions.idle = naturalIdle || annieFallbackIdle;
          actions.walk = naturalWalk || mixer.clipAction(pickClip(clips, ['walk'])!);
          actions.run = naturalRun || mixer.clipAction(pickClip(clips, ['run', 'walk'])!);
          actions.sit = tpl.retargetedClips.sit ? mixer.clipAction(tpl.retargetedClips.sit) : actions.idle;
          actions.wave = naturalWave || mixer.clipAction(pickClip(clips, ['greet', 'walk'])!);
          actions.dance = mixer.clipAction(pickClip(clips, ['dance_03', 'greet'])!);
          actions.cheer = naturalCheer || mixer.clipAction(pickClip(clips, ['laugh', 'greet'])!);
          actions.kick = naturalKick || mixer.clipAction(pickClip(clips, ['front_kick_02', 'greet'])!);
          actions.swing = naturalSwing || actions.kick;
          actions.crouch = naturalCrouch || actions.idle;
          actions.jump = naturalJump || actions.idle;
          actions.fish_hold = naturalFishHold || actions.idle;
          actions.fish_cast = naturalFishCast || actions.fish_hold;
          actions.fish_reel = naturalFishReel || actions.fish_hold;
          actions.tennis_hold = naturalTennisHold || actions.idle;
          actions.save = mixer.clipAction(pickClip(clips, ['football_save', 'greet'])!);
        }

        playState(activeState, true);
        const phaseSeed = (hashString(style.key) % 100) * 0.035;
        mixer.update(phaseSeed);
      }

      loaded = true;
      config?.onReady?.();
    }, priority);
  });

  return {
    style,
    container,
    isLoaded: () => loaded,
    setAnimState: playState,
    getRightHandBone: () => rightHandBone,
    update: (dt: number) => {
      const clampedDt = Math.min(dt, 0.10);
      breathTime += clampedDt;
      if (mixer) {
        mixer.update(clampedDt);
      }

      // Subtle living breathing & head look-around on static seated poses (idle already has full-body breathing!)
      if (mixer && activeAction && activeState === 'sit' && breathBones) {
        if (breathBones.spine1) {
          _breathEuler.set(Math.sin(breathTime * 1.85) * 0.018, 0, Math.sin(breathTime * 0.85) * 0.009);
          _breathQuat.setFromEuler(_breathEuler);
          breathBones.spine1.quaternion.multiply(_breathQuat);
        }
        if (breathBones.head) {
          _breathEuler.set(
            Math.sin(breathTime * 1.15) * 0.016,
            Math.sin(breathTime * 0.62) * 0.075,
            Math.cos(breathTime * 0.88) * 0.015
          );
          _breathQuat.setFromEuler(_breathEuler);
          breathBones.head.quaternion.multiply(_breathQuat);
        }
      }
    },
    dispose: () => {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        mixer = null;
      }
      for (let i = 0; i < ownedMaterials.length; i++) {
        ownedMaterials[i].dispose();
      }
      ownedMaterials.length = 0;
      container.clear();
    }
  };
}
