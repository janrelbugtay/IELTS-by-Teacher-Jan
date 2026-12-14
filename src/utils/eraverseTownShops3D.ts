import * as THREE from 'three';
import { BookshopInteriorHandle, BookshopVocabItem } from './eraverseBookshop3D';

export interface EraTownShopStaffConfig {
  name: string;
  roleTitle: string;
  gender: 'boy' | 'girl';
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  hairStyle: 'short' | 'bun' | 'ponytail' | 'parted' | 'curly';
  clothingType: 'classic' | 'hoodie' | 'suit' | 'skirt_outfit' | 'sport_tracksuit';
  hatType: 'none' | 'crown' | 'grad_cap' | 'baseball_cap';
  accessoryType: 'none' | 'glasses' | 'sunglasses' | 'headphones';
  beltType: 'none' | 'gold_belt' | 'champion_belt' | 'utility_belt';
}

export interface EraTownShopConfig {
  buildingId: string;
  shopName: string;
  shortSign: string;
  emoji: string;
  tagline: string;
  activityTitle: string;
  primaryColorHex: string;
  primaryColor: number;
  secondaryColorHex: string;
  secondaryColor: number;
  awningStripeA: string;
  awningStripeB: string;
  rooftopType:
    | 'supermarket_cart'
    | 'toy_teddy'
    | 'gift_box'
    | 'bakery_croissant'
    | 'cafe_cup'
    | 'clothing_hanger'
    | 'pet_paw'
    | 'flower_blossom'
    | 'ice_cream_cone'
    | 'restaurant_cloche'
    | 'pharmacy_cross'
    | 'post_envelope'
    | 'cinema_clapper'
    | 'bank_coin';
  staff: EraTownShopStaffConfig;
  items: BookshopVocabItem[];
}

// ============================================================================
// 20 PLACEMENT SLOTS INSIDE ANY ERA TOWN SHOP (4 TABLES + 16 OPEN SHELF BAYS)
// ============================================================================
const SHOP_SLOT_COORDS: Array<{
  x: number;
  y: number;
  z: number;
  rotY: number;
  onShelf: boolean;
  locationHint: string;
}> = [
  // 4 Center Display Tables (y = 0.93)
  { x: -6.2, y: 0.93, z: -3.6, rotY: 0, onShelf: false, locationHint: 'Front-Left Center Display Table' },
  { x: 6.2, y: 0.93, z: -3.6, rotY: 0, onShelf: false, locationHint: 'Front-Right Center Display Table' },
  { x: -6.2, y: 0.93, z: 3.6, rotY: 0, onShelf: false, locationHint: 'South-Left Center Display Table' },
  { x: 6.2, y: 0.93, z: 3.6, rotY: 0, onShelf: false, locationHint: 'South-Right Center Display Table' },

  // Back-Left Wall Shelf (4 items: 2 Lower Tier y=0.96, 2 Upper Tier y=1.96)
  { x: -11.6, y: 0.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Left Shelf (Lower Tier, Left)' },
  { x: -7.6, y: 0.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Left Shelf (Lower Tier, Right)' },
  { x: -11.6, y: 1.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Left Shelf (Upper Tier, Left)' },
  { x: -7.6, y: 1.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Left Shelf (Upper Tier, Right)' },

  // Back-Right Wall Shelf (4 items: 2 Lower Tier y=0.96, 2 Upper Tier y=1.96)
  { x: 7.6, y: 0.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Right Shelf (Lower Tier, Left)' },
  { x: 11.6, y: 0.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Right Shelf (Lower Tier, Right)' },
  { x: 7.6, y: 1.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Right Shelf (Upper Tier, Left)' },
  { x: 11.6, y: 1.96, z: -12.68, rotY: 0, onShelf: true, locationHint: 'Back-Right Shelf (Upper Tier, Right)' },

  // West Wall Shelves (4 items: x = -14.58)
  { x: -14.58, y: 0.96, z: -7.4, rotY: Math.PI / 2, onShelf: true, locationHint: 'West-North Shelf (Lower Tier)' },
  { x: -14.58, y: 1.96, z: -3.4, rotY: Math.PI / 2, onShelf: true, locationHint: 'West-North Shelf (Upper Tier)' },
  { x: -14.58, y: 0.96, z: 2.4, rotY: Math.PI / 2, onShelf: true, locationHint: 'West-South Shelf (Lower Tier)' },
  { x: -14.58, y: 1.96, z: 6.4, rotY: Math.PI / 2, onShelf: true, locationHint: 'West-South Shelf (Upper Tier)' },

  // East Wall Shelves (4 items: x = +14.58)
  { x: 14.58, y: 0.96, z: -7.4, rotY: -Math.PI / 2, onShelf: true, locationHint: 'East-North Shelf (Lower Tier)' },
  { x: 14.58, y: 1.96, z: -3.4, rotY: -Math.PI / 2, onShelf: true, locationHint: 'East-North Shelf (Upper Tier)' },
  { x: 14.58, y: 0.96, z: 2.4, rotY: -Math.PI / 2, onShelf: true, locationHint: 'East-South Shelf (Lower Tier)' },
  { x: 14.58, y: 1.96, z: 6.4, rotY: -Math.PI / 2, onShelf: true, locationHint: 'East-South Shelf (Upper Tier)' }
];

interface RawShopVocabSpec {
  id: string;
  word: string;
  phonetic: string;
  category: string;
  definition: string;
  example: string;
  accentHex: string;
  accentColor: number;
}

const VENUE_FURNITURE_HINT_LABELS: Record<
  string,
  {
    centerFurniture: string;
    backLeftFixture: string;
    backRightFixture: string;
    sideWallFixture: string;
  }
> = {
  town_cafe: {
    centerFurniture: 'Bistro Café Table',
    backLeftFixture: 'Espresso Bar & Menu Counter',
    backRightFixture: 'Glass Pastry Display Case',
    sideWallFixture: 'Café Pastry & Brew Counter'
  },
  town_bakery: {
    centerFurniture: 'Marble Pastry Tasting Table',
    backLeftFixture: 'Artisan Bread Glass Showcase',
    backRightFixture: 'Patisserie & Cake Showcase',
    sideWallFixture: 'Bakery Glass Display Case'
  },
  town_restaurant: {
    centerFurniture: 'Fine-Dining Table',
    backLeftFixture: "Chef's Kitchen Pass Counter",
    backRightFixture: 'Gourmet Buffet Station',
    sideWallFixture: 'Dining Service Credenza'
  },
  town_ice_cream_shop: {
    centerFurniture: 'Parlor Umbrella Table',
    backLeftFixture: 'Gelato Dipper Freezer Case',
    backRightFixture: 'Sundae & Waffle Cone Bar',
    sideWallFixture: 'Ice Cream Parlor Counter'
  },
  town_supermarket: {
    centerFurniture: 'Fresh Produce Island Table',
    backLeftFixture: 'Refrigerated Dairy Cooler',
    backRightFixture: 'Fresh Market Grocery Cooler',
    sideWallFixture: 'Supermarket Grocery Aisle'
  },
  town_clothing_store: {
    centerFurniture: 'Boutique Apparel Island',
    backLeftFixture: 'Chrome Garment Hanging Rack',
    backRightFixture: 'Designer Wardrobe Alcove',
    sideWallFixture: 'Boutique Fashion Rack'
  },
  town_toy_shop: {
    centerFurniture: 'Play-Table Activity Stage',
    backLeftFixture: 'Rainbow Toy Stage Bay',
    backRightFixture: 'Plush & Game Display Bay',
    sideWallFixture: 'Colorful Toy Showcase'
  },
  town_gift_shop: {
    centerFurniture: 'Velvet Gift Pedestal Island',
    backLeftFixture: 'Glass Curio Gift Showcase',
    backRightFixture: 'Ribbon & Keepsake Boutique',
    sideWallFixture: 'Gift Curio Display Case'
  },
  town_pet_shop: {
    centerFurniture: 'Cozy Pet Playpen Island',
    backLeftFixture: 'Coral Aquarium Habitat Bay',
    backRightFixture: 'Pet Care & Terrarium Bay',
    sideWallFixture: 'Pet Habitat Display Counter'
  },
  town_flower_shop: {
    centerFurniture: 'Cedar Floral Potting Table',
    backLeftFixture: 'Botanical Greenhouse Trellis',
    backRightFixture: 'Orchid & Bouquet Planter Stand',
    sideWallFixture: 'Garden Trellis Planter Bay'
  },
  town_pharmacy: {
    centerFurniture: 'Health Consultation Island',
    backLeftFixture: 'Prescription Rx Glass Cabinet',
    backRightFixture: 'First Aid & Wellness Cabinet',
    sideWallFixture: 'Clinical Apothecary Counter'
  },
  town_post_office: {
    centerFurniture: 'Public Mail Writing Desk',
    backLeftFixture: 'Brass P.O. Box Sorting Counter',
    backRightFixture: 'Airmail & Parcel Dispatch Bay',
    sideWallFixture: 'Postal Service Counter'
  },
  town_cinema: {
    centerFurniture: 'VIP Velvet Seat Console Table',
    backLeftFixture: 'Popcorn & Concession Counter',
    backRightFixture: 'Premiere Movie Poster Bay',
    sideWallFixture: 'Cinema Auditorium Lounge Bay'
  },
  town_bank: {
    centerFurniture: 'Marble Banking Service Desk',
    backLeftFixture: 'Brass Teller Window Counter',
    backRightFixture: 'Foreign Exchange & Vault Bay',
    sideWallFixture: 'Executive Banking Counter'
  }
};

function getVenueSlotLocationHint(buildingId: string, slotIdx: number, fallbackHint: string): string {
  const labels = VENUE_FURNITURE_HINT_LABELS[buildingId];
  if (!labels) return fallbackHint;
  const idx = slotIdx % SHOP_SLOT_COORDS.length;
  if (idx === 0) return `Front-Left ${labels.centerFurniture}`;
  if (idx === 1) return `Front-Right ${labels.centerFurniture}`;
  if (idx === 2) return `South-Left ${labels.centerFurniture}`;
  if (idx === 3) return `South-Right ${labels.centerFurniture}`;
  if (idx >= 4 && idx <= 7) {
    const tier = idx < 6 ? 'Lower Counter' : 'Upper Display';
    const side = idx % 2 === 0 ? 'Left' : 'Right';
    return `${labels.backLeftFixture} (${tier}, ${side})`;
  }
  if (idx >= 8 && idx <= 11) {
    const tier = idx < 10 ? 'Lower Counter' : 'Upper Display';
    const side = idx % 2 === 0 ? 'Left' : 'Right';
    return `${labels.backRightFixture} (${tier}, ${side})`;
  }
  if (idx >= 12 && idx <= 15) {
    const pos = idx < 14 ? 'West-North' : 'West-South';
    const tier = idx % 2 === 0 ? 'Lower Counter' : 'Upper Display';
    return `${pos} ${labels.sideWallFixture} (${tier})`;
  }
  const pos = idx < 18 ? 'East-North' : 'East-South';
  const tier = idx % 2 === 0 ? 'Lower Counter' : 'Upper Display';
  return `${pos} ${labels.sideWallFixture} (${tier})`;
}

function buildShopItems(buildingId: string, specs: RawShopVocabSpec[]): BookshopVocabItem[] {
  return specs.map((sp, idx) => {
    const slot = SHOP_SLOT_COORDS[idx % SHOP_SLOT_COORDS.length];
    return {
      id: `${buildingId}__${sp.id}`,
      number: idx + 1,
      word: sp.word,
      phonetic: sp.phonetic,
      partOfSpeech: 'Noun',
      category: sp.category,
      definition: sp.definition,
      example: sp.example,
      locationHint: getVenueSlotLocationHint(buildingId, idx, slot.locationHint),
      x: slot.x,
      y: slot.y,
      z: slot.z,
      rotY: slot.rotY,
      onShelf: slot.onShelf,
      accentHex: sp.accentHex,
      accentColor: sp.accentColor
    };
  });
}

// ============================================================================
// MASTER CATALOG FOR ALL 14 NEW ERA TOWN SHOPS (20 3D VOCAB ITEMS EACH = 280+)
// ============================================================================
export const ERA_TOWN_SHOPS_BY_ID: Record<string, EraTownShopConfig> = {
  town_supermarket: {
    buildingId: 'town_supermarket',
    shopName: 'ERA Supermarket',
    shortSign: 'ERA SUPERMARKET',
    emoji: '🛒',
    tagline: 'Fresh Fruit, Vegetables, Dairy, Drinks & Daily Groceries',
    activityTitle: 'Supermarket Shopping & Food Vocabulary Hunt',
    primaryColorHex: '#16A34A',
    primaryColor: 0x16a34a,
    secondaryColorHex: '#FACC15',
    secondaryColor: 0xfacc15,
    awningStripeA: '#15803d',
    awningStripeB: '#fef9c3',
    rooftopType: 'supermarket_cart',
    staff: {
      name: 'Mr. Oliver • Supermarket Manager',
      roleTitle: 'SUPERMARKET STAFF',
      gender: 'boy',
      shirtColor: '#16a34a',
      hairColor: '#451a03',
      skinColor: '#fde68a',
      hairStyle: 'parted',
      clothingType: 'suit',
      hatType: 'none',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_supermarket', [
      { id: 'shopping_basket', word: 'shopping basket', phonetic: '/ˈʃɒpɪŋ ˈbæskɪt/', category: 'Supermarket', definition: 'A handheld basket with handles used to carry groceries.', example: 'Put the fresh apples in your shopping basket.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'watermelon', word: 'watermelon', phonetic: '/ˈwɔːtərmɛlən/', category: 'Fruit', definition: 'A large round green fruit with sweet red flesh and black seeds.', example: 'We sliced a cold watermelon for the picnic.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'milk_carton', word: 'milk carton', phonetic: '/mɪlk ˈkɑːrtən/', category: 'Dairy', definition: 'A rectangular container of fresh dairy milk.', example: 'She poured milk from the milk carton into her cereal.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'cash_register', word: 'cash register', phonetic: '/kæʃ ˈrɛdʒɪstər/', category: 'Checkout', definition: 'A checkout machine used to calculate prices and hold money.', example: 'Pay for your groceries at the cash register.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'apple', word: 'red apple', phonetic: '/rɛd ˈæpəl/', category: 'Fruit', definition: 'A crisp round red fruit that grows on orchard trees.', example: 'An apple a day keeps the doctor away.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'bananas', word: 'banana bunch', phonetic: '/bəˈnænə bʌntʃ/', category: 'Fruit', definition: 'Curved yellow tropical fruits growing together in a bunch.', example: 'Monkeys love eating sweet yellow bananas.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'orange_juice', word: 'orange juice', phonetic: '/ˈɒrɪndʒ dʒuːs/', category: 'Drinks', definition: 'A bottle of vitamin-rich juice squeezed from fresh oranges.', example: 'I drink a glass of orange juice every morning.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'cheese_wheel', word: 'cheese wedge', phonetic: '/tʃiːz wɛdʒ/', category: 'Dairy', definition: 'A golden wedge of aged dairy cheese with holes.', example: 'Add a slice of cheese to your sandwich.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'broccoli', word: 'broccoli', phonetic: '/ˈbrɒkəli/', category: 'Vegetables', definition: 'A healthy green vegetable shaped like a tiny tree.', example: 'Steamed broccoli is rich in vitamins.', accentHex: '#15803d', accentColor: 0x15803d },
      { id: 'carrot', word: 'carrot', phonetic: '/ˈkærət/', category: 'Vegetables', definition: 'A crunchy orange root vegetable with green leafy tops.', example: 'Rabbits love munching on fresh carrots.', accentHex: '#ea580c', accentColor: 0xea580c },
      { id: 'tomato', word: 'tomato', phonetic: '/təˈmeɪtoʊ/', category: 'Vegetables', definition: 'A shiny red juicy fruit used in salads and pasta sauce.', example: 'Slice the ripe tomato for our salad.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'cereal_box', word: 'cereal box', phonetic: '/ˈsɪəriəl bɒks/', category: 'Breakfast', definition: 'A colorful box of crunchy breakfast grains and flakes.', example: 'Read the back of the cereal box at breakfast.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'honey_jar', word: 'honey jar', phonetic: '/ˈhʌni dʒɑːr/', category: 'Pantry', definition: 'A glass jar filled with sweet golden honey made by bees.', example: 'Stir a spoon of honey into your warm tea.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'strawberry_jam', word: 'jam jar', phonetic: '/dʒæm dʒɑːr/', category: 'Pantry', definition: 'A jar of sweet red fruit preserve for spreading on toast.', example: 'She spread strawberry jam on warm bread.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'egg_carton', word: 'egg carton', phonetic: '/ɛɡ ˈkɑːrtən/', category: 'Dairy', definition: 'A protective box holding a dozen fresh farm eggs.', example: 'Check the egg carton to make sure none are cracked.', accentHex: '#a8a29e', accentColor: 0xa8a29e },
      { id: 'potato_chips', word: 'potato chips', phonetic: '/pəˈteɪtoʊ tʃɪps/', category: 'Snacks', definition: 'A bright foil bag of crispy salted potato snacks.', example: 'We shared a bag of potato chips at the party.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'chocolate_bar', word: 'chocolate bar', phonetic: '/ˈtʃɒklət bɑːr/', category: 'Sweets', definition: 'A sweet cocoa treat wrapped in golden foil.', example: 'He broke off a square of the chocolate bar.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'yogurt_cup', word: 'yogurt cup', phonetic: '/ˈjoʊɡərt kʌp/', category: 'Dairy', definition: 'A chilled cup of creamy fruit yogurt.', example: 'Pack a strawberry yogurt cup in your lunchbox.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'pineapple', word: 'pineapple', phonetic: '/ˈpaɪnæpəl/', category: 'Fruit', definition: 'A tropical yellow fruit with a spiky green crown.', example: 'Fresh pineapple tastes sweet and tangy.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'frozen_peas', word: 'frozen food box', phonetic: '/ˈfroʊzən fuːd/', category: 'Frozen', definition: 'An icy blue package of frozen vegetables kept in the freezer.', example: 'Keep the frozen food box in the freezer.', accentHex: '#38bdf8', accentColor: 0x38bdf8 }
    ])
  },

  town_toy_shop: {
    buildingId: 'town_toy_shop',
    shopName: 'ERA Toy Shop',
    shortSign: 'ERA TOY SHOP',
    emoji: '🧸',
    tagline: 'Teddy Bears, Building Blocks, Toy Cars, Robots & Board Games',
    activityTitle: 'Toy Shop Discovery & Play Vocabulary Hunt',
    primaryColorHex: '#E11D48',
    primaryColor: 0xe11d48,
    secondaryColorHex: '#38BDF8',
    secondaryColor: 0x38bdf8,
    awningStripeA: '#e11d48',
    awningStripeB: '#fef08a',
    rooftopType: 'toy_teddy',
    staff: {
      name: 'Mr. Toby • Toymaker Staff',
      roleTitle: 'TOY SHOP STAFF',
      gender: 'boy',
      shirtColor: '#e11d48',
      hairColor: '#92400e',
      skinColor: '#fde68a',
      hairStyle: 'curly',
      clothingType: 'hoodie',
      hatType: 'baseball_cap',
      accessoryType: 'glasses',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_toy_shop', [
      { id: 'teddy_bear', word: 'teddy bear', phonetic: '/ˈtɛdi bɛər/', category: 'Plush Toys', definition: 'A soft cuddly brown stuffed bear with a red ribbon bow.', example: 'The little girl hugged her fluffy teddy bear.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'toy_train', word: 'toy train', phonetic: '/tɔɪ treɪn/', category: 'Vehicles', definition: 'A colorful wooden locomotive engine that rolls on tracks.', example: 'Choo-choo! The toy train chugged around the room.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'toy_robot', word: 'toy robot', phonetic: '/tɔɪ ˈroʊbɒt/', category: 'Action Toys', definition: 'A metallic robot figure with glowing eyes and an antenna.', example: 'Press the button to make the toy robot walk.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'rocking_horse', word: 'rocking horse', phonetic: '/ˈrɒkɪŋ hɔːrs/', category: 'Classic Toys', definition: 'A wooden horse mounted on curved rockers for children.', example: 'He rode the painted wooden rocking horse.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'building_blocks', word: 'building blocks', phonetic: '/ˈbɪldɪŋ blɒks/', category: 'Construction', definition: 'Colorful interlocking plastic bricks for building towers.', example: 'We built a tall castle with building blocks.', accentHex: '#2563eb', accentColor: 0x2563eb },
      { id: 'toy_race_car', word: 'toy car', phonetic: '/tɔɪ kɑːr/', category: 'Vehicles', definition: 'A miniature red racing car with spinning wheels.', example: 'Zoom the red toy car across the floor!', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'doll', word: 'princess doll', phonetic: '/dɒl/', category: 'Dolls', definition: 'A toy figure dressed in a colorful gown and crown.', example: 'She brushed the hair on her favorite doll.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'rubiks_cube', word: 'puzzle cube', phonetic: '/ˈpʌzəl kjuːb/', category: 'Puzzles', definition: 'A 3D twisting color cube puzzle with six bright faces.', example: 'Can you solve all six sides of the puzzle cube?', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'board_game', word: 'board game', phonetic: '/bɔːrd ɡeɪm/', category: 'Games', definition: 'A tabletop game box with dice, tokens, and a printed path.', example: 'Our family plays a board game every Friday night.', accentHex: '#7c3aed', accentColor: 0x7c3aed },
      { id: 'jigsaw_puzzle', word: 'jigsaw puzzle', phonetic: '/ˈdʒɪɡsɔː ˈpʌzəl/', category: 'Puzzles', definition: 'Interlocking cardboard pieces that fit together to form a picture.', example: 'We finished a hundred-piece jigsaw puzzle.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'toy_drum', word: 'toy drum', phonetic: '/tɔɪ drʌm/', category: 'Music Toys', definition: 'A bright marching drum played with two wooden drumsticks.', example: 'Beat a steady rhythm on the toy drum.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'xylophone', word: 'xylophone', phonetic: '/ˈzaɪləfoʊn/', category: 'Music Toys', definition: 'A musical toy with rainbow metal bars struck with mallets.', example: 'Tap the rainbow bars of the xylophone.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'toy_airplane', word: 'toy airplane', phonetic: '/tɔɪ ˈɛərpleɪn/', category: 'Vehicles', definition: 'A miniature propeller airplane with wings and tail fins.', example: 'Fly the blue toy airplane high in the air.', accentHex: '#0ea5e9', accentColor: 0x0ea5e9 },
      { id: 'spinning_top', word: 'spinning top', phonetic: '/ˈspɪnɪŋ tɒp/', category: 'Classic Toys', definition: 'A cone-shaped toy designed to spin rapidly on its tip.', example: 'Twist the handle to launch the spinning top.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'yo_yo', word: 'yo-yo', phonetic: '/ˈjoʊjoʊ/', category: 'Classic Toys', definition: 'A round spool on a string that spins up and down.', example: 'He learned a cool new trick with his yo-yo.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'kite', word: 'colorful kite', phonetic: '/kaɪt/', category: 'Outdoor Toys', definition: 'A diamond-shaped frame with ribbons that flies in the wind.', example: 'We flew a colorful kite on the windy beach.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'toy_dinosaur', word: 'toy dinosaur', phonetic: '/tɔɪ ˈdaɪnəsɔːr/', category: 'Action Toys', definition: 'A green sculpted T-Rex dinosaur model with a long tail.', example: 'Roar! The green toy dinosaur guards the shelf.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'toy_rocket', word: 'space rocket', phonetic: '/speɪs ˈrɒkɪt/', category: 'Space Toys', definition: 'A red-and-white spaceship toy ready to blast off to the moon.', example: 'Three, two, one — blast off the space rocket!', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'plush_bunny', word: 'stuffed bunny', phonetic: '/stʌft ˈbʌni/', category: 'Plush Toys', definition: 'A soft pink plush rabbit with long floppy ears.', example: 'The stuffed bunny has long soft ears.', accentHex: '#f472b6', accentColor: 0xf472b6 },
      { id: 'marble_jar', word: 'glass marbles', phonetic: '/ɡlæs ˈmɑːrbəlz/', category: 'Classic Toys', definition: 'A clear jar filled with colorful swirling glass spheres.', example: 'Roll the shiny glass marbles into the circle.', accentHex: '#38bdf8', accentColor: 0x38bdf8 }
    ])
  },

  town_gift_shop: {
    buildingId: 'town_gift_shop',
    shopName: 'ERA Gift Shop',
    shortSign: 'ERA GIFT SHOP',
    emoji: '🎁',
    tagline: 'Gift Boxes, Ribbons, Greeting Cards, Balloons & Souvenirs',
    activityTitle: 'Celebrations, Presents & Gift Shop Vocabulary Hunt',
    primaryColorHex: '#9333EA',
    primaryColor: 0x9333ea,
    secondaryColorHex: '#F472B6',
    secondaryColor: 0xf472b6,
    awningStripeA: '#7e22ce',
    awningStripeB: '#fce7f3',
    rooftopType: 'gift_box',
    staff: {
      name: 'Ms. Sophie • Gift Wrapper',
      roleTitle: 'GIFT SHOP STAFF',
      gender: 'girl',
      shirtColor: '#9333ea',
      hairColor: '#78350f',
      skinColor: '#fde68a',
      hairStyle: 'ponytail',
      clothingType: 'skirt_outfit',
      hatType: 'none',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_gift_shop', [
      { id: 'gift_box', word: 'gift box', phonetic: '/ɡɪft bɒks/', category: 'Presents', definition: 'A wrapped present box tied with a shiny satin bow.', example: 'She untied the ribbon on the birthday gift box.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'balloon_bunch', word: 'party balloons', phonetic: '/ˈpɑːrti bəˈluːnz/', category: 'Celebration', definition: 'Colorful floating helium balloons tied with strings.', example: 'Tie the party balloons to the birthday chair.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'snow_globe', word: 'snow globe', phonetic: '/snoʊ ɡloʊb/', category: 'Souvenirs', definition: 'A glass dome containing a miniature scene and swirling white flakes.', example: 'Shake the snow globe to watch the snowflakes fall.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'music_box', word: 'music box', phonetic: '/ˈmjuːzɪk bɒks/', category: 'Keepsakes', definition: 'A carved wooden box that plays a sweet melody when opened.', example: 'Wind the key on the music box to hear a song.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'greeting_card', word: 'greeting card', phonetic: '/ˈɡriːtɪŋ kɑːrd/', category: 'Cards', definition: 'A folded illustrated card for writing birthday or holiday wishes.', example: 'Write a kind message inside the greeting card.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'ribbon_spool', word: 'ribbon spool', phonetic: '/ˈrɪbən spuːl/', category: 'Wrapping', definition: 'A roll of silky satin ribbon for tying bows on presents.', example: 'Cut a piece of gold ribbon from the ribbon spool.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'party_hat', word: 'party hat', phonetic: '/ˈpɑːrti hæt/', category: 'Celebration', definition: 'A cone-shaped polka-dot hat with a pom-pom on top.', example: 'Everyone wore a colorful party hat at the celebration.', accentHex: '#8b5cf6', accentColor: 0x8b5cf6 },
      { id: 'wrapping_paper', word: 'wrapping paper', phonetic: '/ˈræpɪŋ ˈpeɪpər/', category: 'Wrapping', definition: 'Rolls of patterned paper used to wrap surprise gifts.', example: 'Choose shiny star wrapping paper for the present.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'gift_bag', word: 'gift bag', phonetic: '/ɡɪft bæɡ/', category: 'Presents', definition: 'A decorative paper shopping bag with rope handles and tissue paper.', example: 'Place the souvenir inside the colorful gift bag.', accentHex: '#a855f7', accentColor: 0xa855f7 },
      { id: 'scented_candle', word: 'scented candle', phonetic: '/ˈsɛntɪd ˈkændəl/', category: 'Home Gifts', definition: 'A fragrant wax candle in a glass jar that smells like vanilla.', example: 'Light the lavender scented candle to relax.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'photo_frame', word: 'photo frame', phonetic: '/ˈfoʊtoʊ freɪm/', category: 'Keepsakes', definition: 'A golden decorative border for displaying a favorite photograph.', example: 'Put our family picture inside the photo frame.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'souvenir_mug', word: 'souvenir mug', phonetic: '/ˌsuːvəˈnɪər mʌɡ/', category: 'Souvenirs', definition: 'A ceramic cup printed with an ERA Town heart logo.', example: 'I bought a souvenir mug to remember our trip.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'keychain', word: 'keychain', phonetic: '/ˈkiːtʃeɪn/', category: 'Souvenirs', definition: 'A metal ring with a cute charm for holding keys together.', example: 'Clip the star keychain onto your school backpack.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'birthday_banner', word: 'birthday banner', phonetic: '/ˈbɜːrθdeɪ ˈbænər/', category: 'Decorations', definition: 'A string of colorful triangle bunting flags for a party.', example: 'Hang the birthday banner across the living room.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'trophy_cup', word: 'best friend trophy', phonetic: '/ˈtroʊfi/', category: 'Awards', definition: 'A shiny golden award cup engraved for a special friend.', example: 'She gave her sister a Best Friend trophy.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'heart_pillow', word: 'heart cushion', phonetic: '/hɑːrt ˈkʊʃən/', category: 'Plush Gifts', definition: 'A soft red velvet pillow shaped like a heart.', example: 'The red heart cushion looks cozy on the sofa.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'crystal_star', word: 'crystal ornament', phonetic: '/ˈkrɪstəl ˈɔːrnəmənt/', category: 'Keepsakes', definition: 'A sparkling faceted glass star that catches the light.', example: 'The crystal ornament sparkles in the sunshine.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'party_popper', word: 'confetti popper', phonetic: '/kənˈfɛti ˈpɒpər/', category: 'Celebration', definition: 'A party tube that showers colorful paper confetti.', example: 'Pop the confetti popper at midnight!', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'charm_bracelet', word: 'charm bracelet', phonetic: '/tʃɑːrm ˈbreɪslɪt/', category: 'Jewelry', definition: 'A wrist chain decorated with tiny golden trinket charms.', example: 'Her charm bracelet has a little heart and star.', accentHex: '#fbbf24', accentColor: 0xfbbf24 },
      { id: 'teddy_bouquet', word: 'rose gift box', phonetic: '/roʊz ɡɪft bɒks/', category: 'Presents', definition: 'A luxury round hatbox filled with silk roses and ribbon.', example: 'He surprised his mom with a pink rose gift box.', accentHex: '#ec4899', accentColor: 0xec4899 }
    ])
  },

  town_bakery: {
    buildingId: 'town_bakery',
    shopName: 'ERA Bakery',
    shortSign: 'ERA BAKERY',
    emoji: '🥐',
    tagline: 'Freshly Baked Bread, Croissants, Cakes, Donuts & Pastries',
    activityTitle: 'Artisan Bakery & Pastry Vocabulary Hunt',
    primaryColorHex: '#D97706',
    primaryColor: 0xd97706,
    secondaryColorHex: '#FEF3C7',
    secondaryColor: 0xfef3c7,
    awningStripeA: '#b45309',
    awningStripeB: '#fffbeb',
    rooftopType: 'bakery_croissant',
    staff: {
      name: 'Chef Pierre • Master Baker',
      roleTitle: 'BAKERY STAFF',
      gender: 'boy',
      shirtColor: '#f8fafc',
      hairColor: '#451a03',
      skinColor: '#fde68a',
      hairStyle: 'short',
      clothingType: 'classic',
      hatType: 'crown',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_bakery', [
      { id: 'birthday_cake', word: 'birthday cake', phonetic: '/ˈbɜːrθdeɪ keɪk/', category: 'Cakes', definition: 'A two-tier frosted celebration cake topped with strawberries and candles.', example: 'Make a wish and blow out the candles on the birthday cake!', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'croissant', word: 'croissant', phonetic: '/krwɑːˈsɒ̃/', category: 'Pastries', definition: 'A flaky golden crescent-shaped French buttery pastry.', example: 'I love a warm croissant with butter for breakfast.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'glazed_donut', word: 'pink donut', phonetic: '/pɪŋk ˈdoʊnʌt/', category: 'Sweets', definition: 'A ring-shaped fried dough treat topped with pink icing and sprinkles.', example: 'She chose a pink donut with rainbow sprinkles.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'baguette', word: 'French baguette', phonetic: '/bæˈɡɛt/', category: 'Bread', definition: 'A long loaf of crusty golden French bread.', example: 'The baker pulled a warm French baguette from the oven.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'cupcake', word: 'cupcake', phonetic: '/ˈkʌpkeɪk/', category: 'Cakes', definition: 'A small individual cake baked in a paper cup and topped with swirl frosting.', example: 'Each student decorated a vanilla cupcake.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'bread_loaf', word: 'bread loaf', phonetic: '/brɛd loʊf/', category: 'Bread', definition: 'A soft baked loaf of whole-wheat sandwich bread.', example: 'Slice the fresh bread loaf to make toast.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'chocolate_cookie', word: 'chocolate chip cookie', phonetic: '/ˈkʊki/', category: 'Cookies', definition: 'A round baked biscuit dotted with sweet chocolate chips.', example: 'Dip your chocolate chip cookie in a glass of milk.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'pretzel', word: 'baked pretzel', phonetic: '/ˈprɛtsəl/', category: 'Bread', definition: 'A golden brown bread knot sprinkled with coarse salt.', example: 'The warm baked pretzel is crispy on the outside.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'apple_pie', word: 'apple pie', phonetic: '/ˈæpəl paɪ/', category: 'Pies', definition: 'A round pastry tart filled with cinnamon apples and a lattice crust.', example: 'Grandma baked a homemade apple pie.', accentHex: '#ea580c', accentColor: 0xea580c },
      { id: 'blueberry_muffin', word: 'blueberry muffin', phonetic: '/ˈmʌfɪn/', category: 'Pastries', definition: 'A domed sweet breakfast bread bursting with blueberries.', example: 'He ordered a blueberry muffin at the bakery.', accentHex: '#6366f1', accentColor: 0x6366f1 },
      { id: 'cinnamon_roll', word: 'cinnamon roll', phonetic: '/ˈsɪnəmən roʊl/', category: 'Pastries', definition: 'A spiraled sweet pastry drizzled with white sugar icing.', example: 'The bakery smells like warm cinnamon rolls.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'macarons', word: 'macaron box', phonetic: '/ˌmækəˈrɒn/', category: 'Sweets', definition: 'Delicate pastel French almond meringue sandwich cookies.', example: 'The gift box holds pink, mint, and lemon macarons.', accentHex: '#f472b6', accentColor: 0xf472b6 },
      { id: 'bagel', word: 'sesame bagel', phonetic: '/ˈbeɪɡəl/', category: 'Bread', definition: 'A chewy ring-shaped bread roll topped with sesame seeds.', example: 'Spread cream cheese on a toasted sesame bagel.', accentHex: '#ca8a04', accentColor: 0xca8a04 },
      { id: 'eclair', word: 'chocolate eclair', phonetic: '/eɪˈklɛər/', category: 'Pastries', definition: 'An oblong French pastry filled with cream and topped with chocolate.', example: 'The chocolate eclair is filled with vanilla cream.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'cheesecake', word: 'cheesecake slice', phonetic: '/ˈtʃiːzkeɪk/', category: 'Cakes', definition: 'A creamy slice of dessert cake on a biscuit crust with berry sauce.', example: 'We shared a strawberry cheesecake slice.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'fruit_tart', word: 'fruit tart', phonetic: '/fruːt tɑːrt/', category: 'Pastries', definition: 'A crisp pastry shell filled with custard and fresh colorful berries.', example: 'The fruit tart is topped with kiwi and strawberries.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'rolling_pin', word: 'rolling pin', phonetic: '/ˈroʊlɪŋ pɪn/', category: 'Baking Tools', definition: 'A wooden cylinder with handles used by bakers to flatten dough.', example: 'Roll out the pie crust with a wooden rolling pin.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'flour_sack', word: 'flour sack', phonetic: '/ˈflaʊər sæk/', category: 'Ingredients', definition: 'A cloth bag of fine white wheat flour for baking bread.', example: 'Measure two cups of flour from the flour sack.', accentHex: '#e7e5e4', accentColor: 0xd6d3d1 },
      { id: 'waffle', word: 'belgian waffle', phonetic: '/ˈwɒfəl/', category: 'Pastries', definition: 'A crisp golden grid-patterned cake topped with syrup and berries.', example: 'Pour maple syrup over the warm waffle.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'gingerbread', word: 'gingerbread man', phonetic: '/ˈdʒɪndʒərbrɛd/', category: 'Cookies', definition: 'A spiced cookie cut into the shape of a smiling little person.', example: 'Decorate the gingerbread man with icing buttons.', accentHex: '#92400e', accentColor: 0x92400e }
    ])
  },

  north_cafe: {
    buildingId: 'north_cafe',
    shopName: 'ERA Café',
    shortSign: 'ERA CAFE',
    emoji: '☕',
    tagline: 'Specialty Coffee, Tea, Smoothies, Cakes & Cozy Study Tables',
    activityTitle: 'Café Ordering, Drinks & Barista Vocabulary Hunt',
    primaryColorHex: '#B45309',
    primaryColor: 0xb45309,
    secondaryColorHex: '#FDE68A',
    secondaryColor: 0xfde68a,
    awningStripeA: '#78350f',
    awningStripeB: '#fef3c7',
    rooftopType: 'cafe_cup',
    staff: {
      name: 'Barista Liam • Café Staff',
      roleTitle: 'ERA CAFÉ STAFF',
      gender: 'boy',
      shirtColor: '#78350f',
      hairColor: '#1e293b',
      skinColor: '#fde68a',
      hairStyle: 'parted',
      clothingType: 'classic',
      hatType: 'none',
      accessoryType: 'glasses',
      beltType: 'gold_belt'
    },
    items: buildShopItems('north_cafe', [
      { id: 'espresso_machine', word: 'espresso machine', phonetic: '/ɛˈsprɛsoʊ məˈʃiːn/', category: 'Barista Gear', definition: 'A gleaming chrome coffee maker that brews rich espresso with steam.', example: 'The barista brewed fresh coffee on the espresso machine.', accentHex: '#64748b', accentColor: 0x64748b },
      { id: 'latte_cup', word: 'cappuccino cup', phonetic: '/ˌkæpʊˈtʃiːnoʊ/', category: 'Hot Drinks', definition: 'A porcelain cup of espresso topped with steamed milk foam art.', example: 'May I order a warm cappuccino cup, please?', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'teapot', word: 'ceramic teapot', phonetic: '/ˈtiːpɒt/', category: 'Tea', definition: 'A round pot with a spout and handle for steeping hot tea leaves.', example: 'Pour the hot jasmine tea from the ceramic teapot.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'cake_stand', word: 'cake stand', phonetic: '/keɪk stænd/', category: 'Desserts', definition: 'A tiered glass display stand holding café pastries and cake slices.', example: 'Choose a sweet pastry from the glass cake stand.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'iced_coffee', word: 'iced coffee', phonetic: '/aɪst ˈkɒfi/', category: 'Cold Drinks', definition: 'Chilled coffee served in a tall cup with ice cubes and a straw.', example: 'On a sunny afternoon, she ordered an iced coffee.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'matcha_latte', word: 'matcha latte', phonetic: '/ˈmætʃə ˈlɑːteɪ/', category: 'Drinks', definition: 'A vibrant green tea drink blended with creamy steamed milk.', example: 'The green matcha latte is both healthy and delicious.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'hot_chocolate', word: 'hot chocolate', phonetic: '/hɒt ˈtʃɒklət/', category: 'Hot Drinks', definition: 'A cozy mug of warm cocoa topped with whipped cream and marshmallows.', example: 'We drank hot chocolate with marshmallows.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'berry_smoothie', word: 'berry smoothie', phonetic: '/ˈbɛri ˈsmuːði/', category: 'Cold Drinks', definition: 'A blended fruit drink made from strawberries, bananas, and yogurt.', example: 'Order a fresh pink berry smoothie after class.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'menu_board', word: 'café menu', phonetic: '/ˈmɛnjuː/', category: 'Ordering', definition: 'A tabletop menu card listing all drinks, cakes, and prices.', example: 'Look at the café menu before you order your drink.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'coffee_grinder', word: 'coffee grinder', phonetic: '/ˈkɒfi ˈɡraɪndər/', category: 'Barista Gear', definition: 'A wooden and brass mill that grinds roasted coffee beans.', example: 'Freshly ground beans from the coffee grinder smell amazing.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'milk_pitcher', word: 'milk pitcher', phonetic: '/mɪlk ˈpɪtʃər/', category: 'Barista Gear', definition: 'A stainless steel jug used for frothing steamed milk.', example: 'The barista poured foam from the steel milk pitcher.', accentHex: '#94a3b8', accentColor: 0x94a3b8 },
      { id: 'club_sandwich', word: 'club sandwich', phonetic: '/klʌb ˈsænwɪtʃ/', category: 'Lunch', definition: 'A toasted triangle sandwich stacked with lettuce, tomato, and cheese.', example: 'I will have a club sandwich for lunch, please.', accentHex: '#ca8a04', accentColor: 0xca8a04 },
      { id: 'tiramisu', word: 'tiramisu cake', phonetic: '/ˌtɪrəmɪˈsuː/', category: 'Desserts', definition: 'An Italian coffee-flavored layered dessert dusted with cocoa.', example: 'We shared a spoon of tiramisu cake with our coffee.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'lemonade_pitcher', word: 'lemonade glass', phonetic: '/ˌlɛməˈneɪd/', category: 'Cold Drinks', definition: 'A refreshing glass of sweet lemon juice garnished with a lemon slice.', example: 'Cold lemonade is refreshing on a warm day.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'cookie_jar', word: 'cookie jar', phonetic: '/ˈkʊki dʒɑːr/', category: 'Sweets', definition: 'A clear glass counter jar filled with crunchy café biscuits.', example: 'Pick a biscuit from the glass cookie jar.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'sugar_bowl', word: 'sugar bowl', phonetic: '/ˈʃʊɡər boʊl/', category: 'Tableware', definition: 'A small porcelain bowl with a spoon holding white sugar cubes.', example: 'Add one spoon from the sugar bowl to your tea.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'napkin_holder', word: 'napkin holder', phonetic: '/ˈnæpkɪn ˈhoʊldər/', category: 'Tableware', definition: 'A neat tabletop stand holding folded paper napkins.', example: 'Take a clean tissue from the napkin holder.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'coffee_beans', word: 'coffee bean bag', phonetic: '/ˈkɒfi biːn bæɡ/', category: 'Coffee', definition: 'A burlap sack filled with aromatic roasted Arabica coffee beans.', example: 'This coffee bean bag comes from Colombia.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'serving_tray', word: 'serving tray', phonetic: '/ˈsɜːrvɪŋ treɪ/', category: 'Service', definition: 'A round tray used by waiters to carry cups and plates to tables.', example: 'Carry your drinks carefully on the serving tray.', accentHex: '#475569', accentColor: 0x475569 },
      { id: 'takeaway_cup', word: 'takeaway cup', phonetic: '/ˈteɪkəweɪ kʌp/', category: 'To-Go', definition: 'A paper coffee cup with a lid and cardboard sleeve for walking.', example: 'Grab a takeaway cup on your way to class.', accentHex: '#0284c7', accentColor: 0x0284c7 }
    ])
  },

  reading: {
    buildingId: 'reading',
    shopName: 'ERA SHOP',
    shortSign: 'ERA SHOP',
    emoji: '🛍️',
    tagline: 'Accessories, Bags, Bikes, Pets & Uniform Style',
    activityTitle: 'ERA SHOP Gear & Accessories Vocabulary Hunt',
    primaryColorHex: '#DB2777',
    primaryColor: 0xdb2777,
    secondaryColorHex: '#FCE7F3',
    secondaryColor: 0xfce7f3,
    awningStripeA: '#be185d',
    awningStripeB: '#fdf2f8',
    rooftopType: 'clothing_hanger',
    staff: {
      name: 'Candy • ERA SHOP Host',
      roleTitle: 'ERA SHOP MANAGER',
      gender: 'girl',
      shirtColor: '#db2777',
      hairColor: '#1e293b',
      skinColor: '#fde68a',
      hairStyle: 'ponytail',
      clothingType: 'skirt_outfit',
      hatType: 'none',
      accessoryType: 'none',
      beltType: 'none'
    },
    items: buildShopItems('reading', [
      { id: 'handbag', word: 'school bag', phonetic: '/skuːl bæɡ/', category: 'Bags', definition: 'A durable bag with straps for carrying books, gear, and campus supplies.', example: 'She bought a new school bag at ERA SHOP.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'sunglasses', word: 'sunglasses', phonetic: '/ˈsʌnɡlæsɪz/', category: 'Accessories', definition: 'Dark-tinted eyewear that protects your eyes from bright sunlight.', example: 'He tried on cool sunglasses inside ERA SHOP.', accentHex: '#8b5cf6', accentColor: 0x8b5cf6 },
      { id: 'baseball_cap', word: 'baseball cap', phonetic: '/ˈbeɪsbɔːl kæp/', category: 'Headgear', definition: 'A sporty cap with a curved front visor to block sunlight.', example: 'Put on your baseball cap for the outdoor game.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'sneakers', word: 'sneakers', phonetic: '/ˈsniːkərz/', category: 'Footwear', definition: 'Comfortable rubber-soled athletic shoes with laces for running.', example: 'Tie your sneakers before playing sports.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'travel_suitcase', word: 'travel pack', phonetic: '/ˈtrævəl pæk/', category: 'Bags', definition: 'A sturdy travel pack with a handle for carrying extra gear.', example: 'Pack your supplies neatly in the travel pack.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'sun_hat', word: 'sun hat', phonetic: '/sʌn hæt/', category: 'Headgear', definition: 'A wide-brimmed woven straw hat that shades your face from the sun.', example: 'Wear a straw sun hat at the beach.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'wool_scarf', word: 'wool scarf', phonetic: '/wʊl skɑːrf/', category: 'Accessories', definition: 'A soft striped fabric wrap worn around the neck for warmth.', example: 'Wrap a warm wool scarf around your neck.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'winter_jacket', word: 'jacket', phonetic: '/ˈdʒækɪt/', category: 'Outerwear', definition: 'A stylish warm coat with sleeves and buttons worn outdoors.', example: 'Zip up your warm jacket before going outside.', accentHex: '#2563eb', accentColor: 0x2563eb },
      { id: 'party_dress', word: 'summer dress', phonetic: '/drɛs/', category: 'Apparel', definition: 'A colorful one-piece garment with a bodice and flowing skirt.', example: 'She wore a pink summer dress to the garden party.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 't_shirt', word: 'T-shirt', phonetic: '/ˈtiːʃɜːrt/', category: 'Tops', definition: 'A casual short-sleeved cotton shirt shaped like the letter T.', example: 'He wore a bright blue cotton T-shirt.', accentHex: '#0ea5e9', accentColor: 0x0ea5e9 },
      { id: 'sweater', word: 'knitted sweater', phonetic: '/ˈswɛtər/', category: 'Tops', definition: 'A warm wool pullover jumper with long sleeves for cool weather.', example: 'My grandmother knitted a cozy red sweater.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'blue_jeans', word: 'blue jeans', phonetic: '/bluː dʒiːnz/', category: 'Pants', definition: 'Durable denim trousers with pockets and belt loops.', example: 'Blue jeans are comfortable for everyday wear.', accentHex: '#1d4ed8', accentColor: 0x1d4ed8 },
      { id: 'leather_boots', word: 'rain boots', phonetic: '/reɪn buːts/', category: 'Footwear', definition: 'Tall waterproof boots worn to keep feet dry in puddles.', example: 'Wear yellow rain boots on a rainy day.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'leather_belt', word: 'leather belt', phonetic: '/ˈlɛðər bɛlt/', category: 'Accessories', definition: 'A band of leather with a golden metal buckle worn around the waist.', example: 'Fasten the golden buckle on your leather belt.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'bow_tie', word: 'silk necktie', phonetic: '/ˈnɛktaɪ/', category: 'Formal', definition: 'A formal ribbon of silk worn neatly under a shirt collar.', example: 'He wore a smart suit and a red silk necktie.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'winter_gloves', word: 'mittens', phonetic: '/ˈmɪtənz/', category: 'Accessories', definition: 'Warm knitted hand coverings for cold snowy weather.', example: 'Keep your hands warm with a pair of mittens.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'pleated_skirt', word: 'pleated skirt', phonetic: '/skɜːrt/', category: 'Apparel', definition: 'A folded garment that hangs from the waist.', example: 'Her school uniform has a neat pleated skirt.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'hoodie', word: 'hoodie', phonetic: '/ˈhʊdi/', category: 'Outerwear', definition: 'A cozy sweatshirt with a hood and front pocket.', example: 'Pull on a comfortable purple hoodie.', accentHex: '#7c3aed', accentColor: 0x7c3aed },
      { id: 'pearl_necklace', word: 'necklace', phonetic: '/ˈnɛkləs/', category: 'Jewelry', definition: 'A string of shiny pearls or gems worn around the neck on a velvet stand.', example: 'The pearl necklace sparkles under the shop lights.', accentHex: '#f472b6', accentColor: 0xf472b6 },
      { id: 'striped_socks', word: 'striped socks', phonetic: '/strɑɪpt sɒks/', category: 'Footwear', definition: 'A pair of colorful knitted socks worn inside shoes.', example: 'Put on clean striped socks before your shoes.', accentHex: '#14b8a6', accentColor: 0x14b8a6 }
    ])
  },

  town_pet_shop: {
    buildingId: 'town_pet_shop',
    shopName: 'ERA Pet Shop',
    shortSign: 'ERA PET SHOP',
    emoji: '🐾',
    tagline: 'Cute Pets, Aquariums, Pet Food, Collars, Toys & Animal Care',
    activityTitle: 'Cute Animals & Pet Care Vocabulary Hunt',
    primaryColorHex: '#0D9488',
    primaryColor: 0x0d9488,
    secondaryColorHex: '#99F6E4',
    secondaryColor: 0x99f6e4,
    awningStripeA: '#0f766e',
    awningStripeB: '#ccfbf1',
    rooftopType: 'pet_paw',
    staff: {
      name: 'Dr. Maya • Pet Care Specialist',
      roleTitle: 'PET SHOP STAFF',
      gender: 'girl',
      shirtColor: '#0d9488',
      hairColor: '#451a03',
      skinColor: '#fde68a',
      hairStyle: 'ponytail',
      clothingType: 'classic',
      hatType: 'none',
      accessoryType: 'none',
      beltType: 'utility_belt'
    },
    items: buildShopItems('town_pet_shop', [
      { id: 'puppy', word: 'golden puppy', phonetic: '/ˈpʌpi/', category: 'Pets', definition: 'A friendly young dog with floppy ears and a wagging tail.', example: 'The golden puppy wagged its tail happily.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'kitten', word: 'cute kitten', phonetic: '/ˈkɪtən/', category: 'Pets', definition: 'A playful young cat with whiskers and soft fur.', example: 'The cute kitten purred while playing with yarn.', accentHex: '#fb923c', accentColor: 0xfb923c },
      { id: 'fishbowl', word: 'goldfish bowl', phonetic: '/ˈɡoʊldfɪʃ boʊl/', category: 'Aquatic Pets', definition: 'A clear glass aquarium bowl with a swimming orange goldfish.', example: 'Feed a pinch of flakes into the goldfish bowl.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'parrot_perch', word: 'colorful parrot', phonetic: '/ˈpærət/', category: 'Birds', definition: 'A bright tropical bird with red, blue, and yellow feathers.', example: 'The colorful parrot can say hello in English!', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'hamster_wheel', word: 'pet hamster', phonetic: '/ˈhæmstər/', category: 'Small Pets', definition: 'A tiny chubby rodent with round cheeks that loves running on a wheel.', example: 'Our pet hamster runs fast on its exercise wheel.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'white_rabbit', word: 'bunny rabbit', phonetic: '/ˈbʌni ˈræbɪt/', category: 'Small Pets', definition: 'A gentle white pet rabbit with long upright ears and a pink nose.', example: 'Give the bunny rabbit a fresh crunchy carrot.', accentHex: '#f472b6', accentColor: 0xf472b6 },
      { id: 'turtle_tank', word: 'green turtle', phonetic: '/ˈtɜːrtəl/', category: 'Reptiles', definition: 'A slow-moving reptile with a hard patterned shell on its back.', example: 'The green turtle rested on a rock in its terrarium.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'pet_food_bag', word: 'pet food bag', phonetic: '/pɛt fuːd bæɡ/', category: 'Nutrition', definition: 'A nutritious sack of crunchy kibble biscuits for dogs and cats.', example: 'Scoop one cup of kibble from the pet food bag.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'food_bowl', word: 'pet food bowl', phonetic: '/pɛt fuːd boʊl/', category: 'Accessories', definition: 'A non-slip round dish for serving pet food and fresh water.', example: 'Fill the blue pet food bowl with clean water.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'chew_bone', word: 'dog bone toy', phonetic: '/dɒɡ boʊn tɔɪ/', category: 'Pet Toys', definition: 'A bone-shaped chew toy that keeps a puppy’s teeth healthy.', example: 'The dog carried its favorite dog bone toy.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'cat_tree', word: 'scratching post', phonetic: '/ˈskrætʃɪŋ poʊst/', category: 'Pet Furniture', definition: 'A rope-wrapped tower with platforms where cats climb and scratch.', example: 'The cat climbed to the top of the scratching post.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'pet_carrier', word: 'pet carrier', phonetic: '/pɛt ˈkæriər/', category: 'Travel', definition: 'A ventilated portable travel box with a handle for carrying pets safely.', example: 'Use a cozy pet carrier when visiting the vet.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'pet_collar', word: 'pet collar', phonetic: '/pɛt ˈkɒlər/', category: 'Accessories', definition: 'A soft strap with a jingling bell and ID tag worn around a pet’s neck.', example: 'The red pet collar has a tiny golden bell.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'bird_cage', word: 'birdhouse', phonetic: '/ˈbɜːrdhaʊs/', category: 'Birds', definition: 'A cozy little wooden house with a perch for songbirds.', example: 'Hang the wooden birdhouse in a shady tree.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'pet_bed', word: 'cozy pet bed', phonetic: '/pɛt bɛd/', category: 'Pet Furniture', definition: 'A soft cushioned round basket where dogs and cats nap.', example: 'The puppy curled up asleep in its cozy pet bed.', accentHex: '#8b5cf6', accentColor: 0x8b5cf6 },
      { id: 'grooming_brush', word: 'grooming brush', phonetic: '/ˈɡruːmɪŋ brʌʃ/', category: 'Pet Care', definition: 'A gentle bristle brush used to comb a pet’s fur.', example: 'Brush the dog’s coat with a grooming brush.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'pet_shampoo', word: 'pet shampoo', phonetic: '/pɛt ʃæmˈpuː/', category: 'Pet Care', definition: 'A bottle of gentle soap for giving pets a clean bath.', example: 'Wash muddy paws with warm water and pet shampoo.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'yarn_ball', word: 'yarn ball toy', phonetic: '/jɑːrn bɔːl/', category: 'Pet Toys', definition: 'A round ball of colorful wool string that kittens love to chase.', example: 'The kitten batted the pink yarn ball toy.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'dog_leash', word: 'walking leash', phonetic: '/ˈwɔːkɪŋ liːʃ/', category: 'Accessories', definition: 'A strong strap with a handle and clip for walking a dog in the park.', example: 'Clip on the walking leash before going to the park.', accentHex: '#14b8a6', accentColor: 0x14b8a6 },
      { id: 'treat_jar', word: 'pet treat jar', phonetic: '/pɛt triːt dʒɑːr/', category: 'Nutrition', definition: 'A glass jar filled with bone-shaped reward biscuits for good pets.', example: 'Give the puppy a biscuit from the pet treat jar.', accentHex: '#f59e0b', accentColor: 0xf59e0b }
    ])
  },

  town_flower_shop: {
    buildingId: 'town_flower_shop',
    shopName: 'ERA Flower Shop',
    shortSign: 'ERA FLOWER SHOP',
    emoji: '🌸',
    tagline: 'Red Roses, Sunflowers, Tulips, Bouquets, Bonsais & Garden Pots',
    activityTitle: 'Botanical Garden & Flower Arrangement Vocabulary Hunt',
    primaryColorHex: '#EC4899',
    primaryColor: 0xec4899,
    secondaryColorHex: '#86EFAC',
    secondaryColor: 0x86efac,
    awningStripeA: '#db2777',
    awningStripeB: '#dcfce7',
    rooftopType: 'flower_blossom',
    staff: {
      name: 'Ms. Lily • Master Florist',
      roleTitle: 'FLOWER SHOP STAFF',
      gender: 'girl',
      shirtColor: '#16a34a',
      hairColor: '#92400e',
      skinColor: '#fde68a',
      hairStyle: 'curly',
      clothingType: 'skirt_outfit',
      hatType: 'none',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_flower_shop', [
      { id: 'rose_bouquet', word: 'rose bouquet', phonetic: '/roʊz buˈkeɪ/', category: 'Bouquets', definition: 'A wrapped bunch of fragrant red roses tied with a ribbon.', example: 'He bought a fresh red rose bouquet for his mother.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'sunflower_pot', word: 'sunflower', phonetic: '/ˈsʌnflaʊər/', category: 'Flowers', definition: 'A tall bright yellow blossom with a dark seed center that faces the sun.', example: 'The golden sunflower grew tall in the garden.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'bonsai_tree', word: 'bonsai tree', phonetic: '/ˈbɒnsaɪ triː/', category: 'Plants', definition: 'A miniature sculpted pine tree grown artfully in a shallow ceramic tray.', example: 'Trim the leaves of the ancient bonsai tree carefully.', accentHex: '#15803d', accentColor: 0x15803d },
      { id: 'orchid_pot', word: 'purple orchid', phonetic: '/ˈɔːrkɪd/', category: 'Flowers', definition: 'An elegant tropical plant with graceful arching purple blooms.', example: 'Place the purple orchid near a bright window.', accentHex: '#a855f7', accentColor: 0xa855f7 },
      { id: 'tulip_vase', word: 'pink tulips', phonetic: '/ˈtjuːlɪps/', category: 'Flowers', definition: 'Cup-shaped spring flowers blooming in a ceramic vase.', example: 'Colorful pink tulips bloom every spring.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'cactus_pot', word: 'desert cactus', phonetic: '/ˈkæktəs/', category: 'Succulents', definition: 'A round green desert plant with tiny spines and a pink blossom on top.', example: 'A desert cactus needs very little water.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'daisy_basket', word: 'white daisies', phonetic: '/ˈdeɪziz/', category: 'Flowers', definition: 'Cheerful flowers with white petals and sunny yellow centers in a basket.', example: 'The basket is full of fresh white daisies.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'lavender_pot', word: 'lavender bunch', phonetic: '/ˈlævəndər/', category: 'Herbs & Blooms', definition: 'Fragrant purple flower stems famous for their calming scent.', example: 'Dried lavender bunch makes the room smell lovely.', accentHex: '#8b5cf6', accentColor: 0x8b5cf6 },
      { id: 'terracotta_pot', word: 'flower pot', phonetic: '/ˈflaʊər pɒt/', category: 'Garden Gear', definition: 'A reddish-brown clay container filled with rich soil for planting.', example: 'Plant the seeds inside a clay flower pot.', accentHex: '#ea580c', accentColor: 0xea580c },
      { id: 'watering_can', word: 'watering can', phonetic: '/ˈwɔːtərɪŋ kæn/', category: 'Garden Gear', definition: 'A metal container with a long spout used to shower plants with water.', example: 'Use the green watering can to water the flowers.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'garden_trowel', word: 'garden trowel', phonetic: '/ˈɡɑːrdən ˈtraʊəl/', category: 'Garden Tools', definition: 'A small handheld shovel used for digging soil and planting bulbs.', example: 'Dig a small hole with your garden trowel.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'seed_packets', word: 'seed packets', phonetic: '/siːd ˈpækɪts/', category: 'Planting', definition: 'Colorful envelopes containing flower and vegetable seeds ready to sow.', example: 'We planted sunflower seeds from the seed packets.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'glass_vase', word: 'crystal vase', phonetic: '/veɪs/', category: 'Containers', definition: 'A tall clear glass vessel filled with water to hold cut flowers.', example: 'Fill the crystal vase with fresh water.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'flower_crown', word: 'flower wreath', phonetic: '/ˈflaʊər riːθ/', category: 'Arrangements', definition: 'A woven ring of leaves and colorful blossoms to hang on a door.', example: 'Hang a spring flower wreath on the front door.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'terrarium', word: 'glass terrarium', phonetic: '/təˈrɛəriəm/', category: 'Plants', definition: 'A miniature indoor garden of moss and succulents inside a glass globe.', example: 'The tiny fern grows inside a glass terrarium.', accentHex: '#14b8a6', accentColor: 0x14b8a6 },
      { id: 'pruning_shears', word: 'garden shears', phonetic: '/ˈɡɑːrdən ʃɪərz/', category: 'Garden Tools', definition: 'Strong florist scissors used to trim flower stems and leaves.', example: 'Trim the rose stems with garden shears.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'lily_vase', word: 'white lilies', phonetic: '/ˈlɪliz/', category: 'Flowers', definition: 'Large trumpet-shaped white blossoms with sweet fragrance.', example: 'The white lilies opened their petals today.', accentHex: '#f8fafc', accentColor: 0x38bdf8 },
      { id: 'fern_basket', word: 'hanging fern', phonetic: '/fɜːrn/', category: 'Plants', definition: 'A lush green leafy plant with feathery fronds.', example: 'Mist the green hanging fern with water.', accentHex: '#22c55e', accentColor: 0x22c55e },
      { id: 'mister_bottle', word: 'plant mister', phonetic: '/plænt ˈmɪstər/', category: 'Garden Gear', definition: 'A brass spray bottle that mists gentle water droplets onto leaves.', example: 'Spray the orchid leaves with a plant mister.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'fertilizer_bag', word: 'garden soil bag', phonetic: '/ˈɡɑːrdən sɔɪl/', category: 'Planting', definition: 'A bag of nutrient-rich potting soil that helps flowers grow strong.', example: 'Add fresh compost from the garden soil bag.', accentHex: '#78350f', accentColor: 0x78350f }
    ])
  },

  town_ice_cream: {
    buildingId: 'town_ice_cream',
    shopName: 'ERA Ice Cream Shop',
    shortSign: 'ERA ICE CREAM',
    emoji: '🍦',
    tagline: 'Scoops, Waffle Cones, Sundaes, Popsicles, Milkshakes & Toppings',
    activityTitle: 'Create-Your-Own Ice Cream & Sweet Flavors Vocabulary Hunt',
    primaryColorHex: '#06B6D4',
    primaryColor: 0x06b6d4,
    secondaryColorHex: '#F472B6',
    secondaryColor: 0xf472b6,
    awningStripeA: '#0891b2',
    awningStripeB: '#fbcfe8',
    rooftopType: 'ice_cream_cone',
    staff: {
      name: 'Ms. Sunny • Ice Cream Scooper',
      roleTitle: 'ICE CREAM STAFF',
      gender: 'girl',
      shirtColor: '#f472b6',
      hairColor: '#f59e0b',
      skinColor: '#fde68a',
      hairStyle: 'ponytail',
      clothingType: 'skirt_outfit',
      hatType: 'baseball_cap',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_ice_cream', [
      { id: 'triple_cone', word: 'ice cream cone', phonetic: '/aɪs kriːm koʊn/', category: 'Cones', definition: 'A crispy waffle cone stacked with strawberry, vanilla, and mint scoops.', example: 'Lick your ice cream cone before it melts in the sun!', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'banana_split', word: 'banana split', phonetic: '/bəˈnænə splɪt/', category: 'Sundaes', definition: 'A boat dish with sliced banana, three ice cream scoops, syrup, and a cherry.', example: 'We shared a giant banana split dessert.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'milkshake', word: 'strawberry milkshake', phonetic: '/ˈmɪlkʃeɪk/', category: 'Drinks', definition: 'A tall frosted glass of blended ice cream and milk topped with whipped cream.', example: 'Sip the thick strawberry milkshake through a straw.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'sundae_cup', word: 'fudge sundae', phonetic: '/ˈsʌndeɪ/', category: 'Sundaes', definition: 'A glass sundae bowl of vanilla ice cream topped with hot chocolate fudge.', example: 'Top the fudge sundae with a bright red cherry.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'popsicle', word: 'fruit popsicle', phonetic: '/ˈpɒpsɪkəl/', category: 'Frozen Treats', definition: 'A frozen rainbow fruit juice pop on a wooden stick.', example: 'A cold fruit popsicle tastes great in summer.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'waffle_cones', word: 'waffle cone stack', phonetic: '/ˈwɒfəl koʊn/', category: 'Cones', definition: 'Crunchy golden baked cones ready to hold scoops of ice cream.', example: 'Would you like your scoop in a cup or a waffle cone?', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'vanilla_tub', word: 'vanilla scoop', phonetic: '/vəˈnɪlə/', category: 'Flavors', definition: 'Creamy classic white ice cream flavored with sweet vanilla beans.', example: 'One scoop of classic vanilla, please!', accentHex: '#fef08a', accentColor: 0xfacc15 },
      { id: 'chocolate_tub', word: 'chocolate scoop', phonetic: '/ˈtʃɒklət/', category: 'Flavors', definition: 'Rich brown cocoa ice cream loved by chocolate fans.', example: 'He ordered a double chocolate scoop.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'mint_tub', word: 'mint chip scoop', phonetic: '/mɪnt tʃɪp/', category: 'Flavors', definition: 'Cool green peppermint ice cream dotted with dark chocolate chips.', example: 'Mint chip scoop is cool and refreshing.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'sprinkles_jar', word: 'rainbow sprinkles', phonetic: '/ˈsprɪŋkəlz/', category: 'Toppings', definition: 'A glass shaker jar filled with tiny colorful candy strands.', example: 'Add rainbow sprinkles on top of my ice cream!', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'cherry_bowl', word: 'sweet cherries', phonetic: '/ˈtʃɛriz/', category: 'Toppings', definition: 'A bowl of shiny red maraschino cherries with stems for topping sundaes.', example: 'Every sundae needs a sweet cherry on top.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'choco_syrup', word: 'chocolate syrup', phonetic: '/ˈsɪrəp/', category: 'Toppings', definition: 'A squeeze bottle of sweet liquid chocolate sauce for drizzling.', example: 'Drizzle chocolate syrup over the vanilla scoop.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'caramel_sauce', word: 'caramel sauce', phonetic: '/ˈkærəmɛl sɔːs/', category: 'Toppings', definition: 'Golden buttery toffee sauce for pouring over ice cream.', example: 'Warm caramel sauce tastes delicious on ice cream.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'ice_cream_scoop', word: 'metal scooper', phonetic: '/ˈskuːpər/', category: 'Tools', definition: 'A round metal spoon tool used to roll neat spheres of ice cream.', example: 'Dip the metal scooper in warm water first.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'ice_cream_sandwich', word: 'ice cream sandwich', phonetic: '/aɪs kriːm ˈsænwɪtʃ/', category: 'Frozen Treats', definition: 'Creamy vanilla ice cream pressed between two chocolate wafers.', example: 'Unwrap a cold ice cream sandwich.', accentHex: '#a855f7', accentColor: 0xa855f7 },
      { id: 'gelato_cup', word: 'blueberry gelato', phonetic: '/dʒəˈlɑːtoʊ/', category: 'Flavors', definition: 'Smooth Italian-style berry ice cream served in a colorful cup.', example: 'Try a spoonful of fruity blueberry gelato.', accentHex: '#6366f1', accentColor: 0x6366f1 },
      { id: 'whipped_cream', word: 'whipped cream can', phonetic: '/wɪpt kriːm/', category: 'Toppings', definition: 'A dispenser that swirls fluffy white cream onto milkshakes.', example: 'Add a swirl of fluffy whipped cream.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'wafer_rolls', word: 'wafer rolls', phonetic: '/ˈweɪfər roʊlz/', category: 'Toppings', definition: 'Crispy rolled cookie sticks tucked into ice cream sundaes.', example: 'Tuck two crispy wafer rolls into the sundae.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'mango_sorbet', word: 'mango sorbet', phonetic: '/ˈmæŋɡoʊ sɔːrˈbeɪ/', category: 'Flavors', definition: 'A bright orange dairy-free frozen treat made from sweet mangoes.', example: 'Tropical mango sorbet is bursting with fruit flavor.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'ice_cream_cake', word: 'ice cream cake', phonetic: '/aɪs kriːm keɪk/', category: 'Cakes', definition: 'A frozen party cake made with layers of ice cream and frosting.', example: 'Keep the birthday ice cream cake in the freezer!', accentHex: '#ec4899', accentColor: 0xec4899 }
    ])
  },

  town_restaurant: {
    buildingId: 'town_restaurant',
    shopName: 'ERA Restaurant',
    shortSign: 'ERA RESTAURANT',
    emoji: '🍽️',
    tagline: 'Fine Dining, Pizza, Pasta, Burgers, Soup, Salad & Chef Specials',
    activityTitle: 'Restaurant Dining & Food Ordering Vocabulary Hunt',
    primaryColorHex: '#DC2626',
    primaryColor: 0xdc2626,
    secondaryColorHex: '#FDE047',
    secondaryColor: 0xfde047,
    awningStripeA: '#b91c1c',
    awningStripeB: '#fef9c3',
    rooftopType: 'restaurant_cloche',
    staff: {
      name: 'Chef Marco • Head Chef',
      roleTitle: 'RESTAURANT STAFF',
      gender: 'boy',
      shirtColor: '#dc2626',
      hairColor: '#1e293b',
      skinColor: '#fde68a',
      hairStyle: 'short',
      clothingType: 'suit',
      hatType: 'crown',
      accessoryType: 'none',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_restaurant', [
      { id: 'pizza_platter', word: 'pepperoni pizza', phonetic: '/ˈpiːtsə/', category: 'Main Dishes', definition: 'A round baked flatbread topped with tomato sauce, melted cheese, and basil.', example: 'We ordered a hot pepperoni pizza to share.', accentHex: '#ea580c', accentColor: 0xea580c },
      { id: 'spaghetti_plate', word: 'spaghetti pasta', phonetic: '/spəˈɡɛti/', category: 'Main Dishes', definition: 'A plate of Italian pasta noodles topped with tomato sauce and meatballs.', example: 'Twirl the spaghetti pasta on your fork.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'burger_meal', word: 'cheeseburger', phonetic: '/ˈtʃiːzbɜːrɡər/', category: 'Main Dishes', definition: 'A grilled patty with melted cheese, lettuce, and tomato in a sesame bun.', example: 'He ordered a juicy cheeseburger and fries.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'silver_cloche', word: 'serving platter', phonetic: '/ˈsɜːrvɪŋ ˈplætər/', category: 'Dining', definition: 'A polished silver dome cover that keeps the chef’s special meal warm.', example: 'The waiter lifted the silver serving platter.', accentHex: '#94a3b8', accentColor: 0x94a3b8 },
      { id: 'soup_tureen', word: 'hot soup bowl', phonetic: '/suːp boʊl/', category: 'Starters', definition: 'A ceramic bowl of steaming vegetable soup served with a ladle.', example: 'Start your dinner with a warm soup bowl.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'garden_salad', word: 'garden salad', phonetic: '/ˈɡɑːrdən ˈsæləd/', category: 'Starters', definition: 'A bowl of crisp green lettuce, tomatoes, and cucumbers.', example: 'Toss the fresh garden salad with olive oil.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'sushi_platter', word: 'sushi platter', phonetic: '/ˈsuːʃi/', category: 'Main Dishes', definition: 'A wooden board of Japanese rice rolls with salmon and avocado.', example: 'Pick up the sushi roll with chopsticks.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'steak_dinner', word: 'grilled steak', phonetic: '/ɡrɪld steɪk/', category: 'Main Dishes', definition: 'A sizzling dinner plate of roast meat with potatoes and vegetables.', example: 'Cut the tender grilled steak with a dinner knife.', accentHex: '#92400e', accentColor: 0x92400e },
      { id: 'french_fries', word: 'French fries', phonetic: '/frɛntʃ fraɪz/', category: 'Sides', definition: 'Golden crispy fried potato sticks served in a red carton.', example: 'Dip the crispy French fries in tomato ketchup.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'taco_plate', word: 'crispy tacos', phonetic: '/ˈtɑːkoʊz/', category: 'Main Dishes', definition: 'Folded corn tortillas filled with seasoned meat, cheese, and salsa.', example: 'We ate delicious crispy tacos for dinner.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'roast_chicken', word: 'roast chicken', phonetic: '/roʊst ˈtʃɪkɪn/', category: 'Main Dishes', definition: 'A golden oven-roasted chicken dish garnished with herbs.', example: 'The roast chicken dinner smells wonderful.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'fried_rice', word: 'fried rice bowl', phonetic: '/fraɪd raɪs/', category: 'Main Dishes', definition: 'A bowl of savory stir-fried rice mixed with peas, carrots, and egg.', example: 'Order a steaming fried rice bowl.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'menu_book', word: 'dinner menu', phonetic: '/ˈdɪnər ˈmɛnjuː/', category: 'Ordering', definition: 'A leather-bound booklet listing appetizers, main courses, and desserts.', example: 'May we see the dinner menu, please?', accentHex: '#991b1b', accentColor: 0x991b1b },
      { id: 'cutlery_set', word: 'fork and knife', phonetic: '/fɔːrk ænd naɪf/', category: 'Tableware', definition: 'Polished silver dining utensils placed beside a dinner plate.', example: 'Set the table with a clean fork and knife.', accentHex: '#64748b', accentColor: 0x64748b },
      { id: 'salt_pepper', word: 'salt and pepper', phonetic: '/sɔːlt ænd ˈpɛpər/', category: 'Seasoning', definition: 'A pair of tabletop shakers for seasoning your meal.', example: 'Could you pass the salt and pepper, please?', accentHex: '#475569', accentColor: 0x475569 },
      { id: 'water_pitcher', word: 'water carafe', phonetic: '/ˈwɔːtər kəˈræf/', category: 'Drinks', definition: 'A clear glass pitcher of chilled water with lemon slices.', example: 'The waiter poured water from the water carafe.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'candle_centerpiece', word: 'table candle', phonetic: '/ˈteɪbəl ˈkændəl/', category: 'Ambience', definition: 'A glowing candlestick holder in the center of a dining table.', example: 'A warm table candle makes dinner feel cozy.', accentHex: '#fbbf24', accentColor: 0xfbbf24 },
      { id: 'ketchup_bottle', word: 'sauce bottles', phonetic: '/sɔːs ˈbɒtəlz/', category: 'Condiments', definition: 'Red tomato ketchup and yellow mustard bottles for burgers and fries.', example: 'Squeeze tomato sauce from the sauce bottles.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'chef_hat', word: 'chef hat', phonetic: '/ʃɛf hæt/', category: 'Kitchen', definition: 'A tall pleated white hat worn by professional restaurant chefs.', example: 'Chef Marco wears a tall white chef hat.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'pudding_dessert', word: 'caramel pudding', phonetic: '/ˈpʊdɪŋ/', category: 'Dessert', definition: 'A sweet creamy custard dessert topped with golden caramel glaze.', example: 'We finished our meal with sweet caramel pudding.', accentHex: '#d97706', accentColor: 0xd97706 }
    ])
  },

  town_pharmacy: {
    buildingId: 'town_pharmacy',
    shopName: 'ERA Pharmacy',
    shortSign: 'ERA PHARMACY',
    emoji: '💊',
    tagline: 'Health Products, Vitamins, First Aid, Thermometers & Daily Care',
    activityTitle: 'Health, Wellness & Pharmacy Vocabulary Hunt',
    primaryColorHex: '#059669',
    primaryColor: 0x059669,
    secondaryColorHex: '#E0F2FE',
    secondaryColor: 0xe0f2fe,
    awningStripeA: '#047857',
    awningStripeB: '#f0fdf4',
    rooftopType: 'pharmacy_cross',
    staff: {
      name: 'Dr. Hannah • Pharmacist',
      roleTitle: 'PHARMACY STAFF',
      gender: 'girl',
      shirtColor: '#059669',
      hairColor: '#1e293b',
      skinColor: '#fde68a',
      hairStyle: 'bun',
      clothingType: 'suit',
      hatType: 'none',
      accessoryType: 'glasses',
      beltType: 'none'
    },
    items: buildShopItems('town_pharmacy', [
      { id: 'first_aid_box', word: 'first aid kit', phonetic: '/fɜːrst eɪd kɪt/', category: 'Emergency Care', definition: 'A white medical box marked with a red cross holding bandages and antiseptic.', example: 'Always keep a first aid kit at home and school.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'vitamin_bottle', word: 'vitamin bottle', phonetic: '/ˈvaɪtəmɪn ˈbɒtəl/', category: 'Supplements', definition: 'An orange jar of daily Vitamin C tablets to keep your immune system strong.', example: 'Take one chewable tablet from the vitamin bottle.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'stethoscope', word: 'stethoscope', phonetic: '/ˈstɛθəskoʊp/', category: 'Medical Tools', definition: 'A medical instrument used by doctors to listen to your heartbeat.', example: 'The doctor listened to my chest with a stethoscope.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'thermometer', word: 'thermometer', phonetic: '/θərˈmɒmɪtər/', category: 'Medical Tools', definition: 'A digital medical device used to check body temperature for a fever.', example: 'Use a thermometer to check if you have a fever.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'bandage_box', word: 'adhesive bandages', phonetic: '/ˈbændɪdʒɪz/', category: 'First Aid', definition: 'Sterile sticky strips used to cover and protect a small cut or scrape.', example: 'Put a clean adhesive bandage on your scraped knee.', accentHex: '#f43f5e', accentColor: 0xf43f5e },
      { id: 'cough_syrup', word: 'cough syrup', phonetic: '/kɒf ˈsɪrəp/', category: 'Medicine', definition: 'A bottle of soothing liquid medicine taken with a spoon for a sore throat.', example: 'A spoonful of cough syrup soothe her sore throat.', accentHex: '#9333ea', accentColor: 0x9333ea },
      { id: 'hand_sanitizer', word: 'hand sanitizer', phonetic: '/hænd ˈsænɪtaɪzər/', category: 'Hygiene', definition: 'A pump bottle of cleansing gel that washes germs off your hands.', example: 'Clean your hands with hand sanitizer before eating.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'face_masks', word: 'medical mask box', phonetic: '/ˈmɛdɪkəl mæsk/', category: 'Protection', definition: 'A box of light blue breathable masks worn to stop germs from spreading.', example: 'Wear a clean medical mask when you have a cold.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'toothbrush_set', word: 'toothbrush and paste', phonetic: '/ˈtuːθbrʌʃ/', category: 'Dental Care', definition: 'A bristle brush and mint toothpaste tube for keeping teeth clean.', example: 'Brush your teeth with a toothbrush twice a day.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'sunscreen_lotion', word: 'sunscreen bottle', phonetic: '/ˈsʌnskriːn/', category: 'Skin Care', definition: 'A yellow bottle of SPF lotion that protects skin from sunburn.', example: 'Apply sunscreen bottle lotion before going to the beach.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'eye_drops', word: 'eye drops', phonetic: '/aɪ drɒps/', category: 'Eye Care', definition: 'A small dropper bottle of soothing sterile liquid for dry eyes.', example: 'Use gentle eye drops if your eyes feel tired.', accentHex: '#0ea5e9', accentColor: 0x0ea5e9 },
      { id: 'cotton_roll', word: 'bandage roll', phonetic: '/ˈbændɪdʒ roʊl/', category: 'First Aid', definition: 'A roll of soft white gauze cloth for wrapping a sprained wrist.', example: 'Wrap the sprained ankle with a soft bandage roll.', accentHex: '#14b8a6', accentColor: 0x14b8a6 },
      { id: 'herbal_tea', word: 'chamomile tea box', phonetic: '/ˈkæməmaɪl tiː/', category: 'Wellness', definition: 'A box of soothing herbal tea bags that help you relax and rest.', example: 'Warm chamomile tea is comforting when you feel sick.', accentHex: '#84cc16', accentColor: 0x84cc16 },
      { id: 'ice_pack', word: 'cooling ice pack', phonetic: '/aɪs pæk/', category: 'First Aid', definition: 'A reusable blue gel pouch placed on bumps or bruises to reduce swelling.', example: 'Hold a cooling ice pack on the sore knee.', accentHex: '#2563eb', accentColor: 0x2563eb },
      { id: 'reading_glasses', word: 'reading glasses', phonetic: '/ˈriːdɪŋ ˈɡlæsɪz/', category: 'Vision Care', definition: 'Magnifying spectacles on a stand that help people read small print.', example: 'Grandpa picked up new reading glasses at the pharmacy.', accentHex: '#6366f1', accentColor: 0x6366f1 },
      { id: 'hand_cream', word: 'moisturizing lotion', phonetic: '/ˈloʊʃən/', category: 'Skin Care', definition: 'A soothing cream bottle that keeps dry skin soft and healthy.', example: 'Rub moisturizing lotion on your hands in winter.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'digital_scale', word: 'health scale', phonetic: '/hɛlθ skeɪl/', category: 'Wellness', definition: 'A flat platform scale used to measure body weight accurately.', example: 'Step onto the health scale to check your weight.', accentHex: '#64748b', accentColor: 0x64748b },
      { id: 'throat_lozenges', word: 'honey lozenges', phonetic: '/ˈlɒzɪndʒɪz/', category: 'Medicine', definition: 'A pack of honey-lemon drops that soothe a scratchy throat.', example: 'Take a honey lozenge to soothe your cough.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'baby_powder', word: 'gentle soap bar', phonetic: '/soʊp bɑːr/', category: 'Hygiene', definition: 'A mild antibacterial soap bar for washing hands cleanly.', example: 'Wash your hands for twenty seconds with a gentle soap bar.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'water_bottle', word: 'electrolyte drink', phonetic: '/ɪˈlɛktrəlaɪt drɪŋk/', category: 'Hydration', definition: 'A mineral hydration bottle that restores energy and fluids.', example: 'Drink plenty of water or an electrolyte drink.', accentHex: '#0284c7', accentColor: 0x0284c7 }
    ])
  },

  town_post_office: {
    buildingId: 'town_post_office',
    shopName: 'ERA Post Office',
    shortSign: 'ERA POST OFFICE',
    emoji: '📮',
    tagline: 'Letters, Envelopes, Postage Stamps, Parcels & Worldwide Mail',
    activityTitle: 'Mail, Letters & Post Office Vocabulary Hunt',
    primaryColorHex: '#2563EB',
    primaryColor: 0x2563eb,
    secondaryColorHex: '#EF4444',
    secondaryColor: 0xef4444,
    awningStripeA: '#1d4ed8',
    awningStripeB: '#fee2e2',
    rooftopType: 'post_envelope',
    staff: {
      name: 'Postmaster Arthur • Mail Staff',
      roleTitle: 'POST OFFICE STAFF',
      gender: 'boy',
      shirtColor: '#2563eb',
      hairColor: '#475569',
      skinColor: '#fde68a',
      hairStyle: 'parted',
      clothingType: 'suit',
      hatType: 'baseball_cap',
      accessoryType: 'glasses',
      beltType: 'utility_belt'
    },
    items: buildShopItems('town_post_office', [
      { id: 'red_mailbox', word: 'post mailbox', phonetic: '/ˈmeɪlbɒks/', category: 'Mail Service', definition: 'A classic red pillar postbox with a slot for dropping off letters.', example: 'Drop your stamped letter into the red post mailbox.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'parcel_box', word: 'cardboard parcel', phonetic: '/ˈpɑːrsəl/', category: 'Packages', definition: 'A brown shipping box sealed with tape and an address label.', example: 'The postman delivered a heavy cardboard parcel.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'parcel_scale', word: 'postal scale', phonetic: '/ˈpoʊstəl skeɪl/', category: 'Equipment', definition: 'A counter weighing machine that measures parcel weight for postage.', example: 'Weigh the box on the postal scale to check the shipping cost.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'airmail_letters', word: 'airmail envelope', phonetic: '/ˈɛərmeɪl ˈɛnvəloʊp/', category: 'Letters', definition: 'A white paper envelope bordered with red and blue stripes for international mail.', example: 'Put the letter inside an airmail envelope.', accentHex: '#2563eb', accentColor: 0x2563eb },
      { id: 'stamp_book', word: 'postage stamps', phonetic: '/ˈpoʊstɪdʒ stæmps/', category: 'Postage', definition: 'Small adhesive printed stickers placed on the corner of an envelope.', example: 'Stick two colorful postage stamps on the envelope.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'postcards', word: 'picture postcard', phonetic: '/ˈpoʊstkɑːrd/', category: 'Cards', definition: 'A card with a scenic photograph on one side for mailing without an envelope.', example: 'I sent my teacher a picture postcard from ERA Town.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'rubber_stamp', word: 'postmark stamp', phonetic: '/ˈpoʊstmɑːrk stæmp/', category: 'Equipment', definition: 'A wooden hand stamp and ink pad used to mark the date and city on mail.', example: 'The clerk pressed the date with a postmark stamp.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'mail_bag', word: 'canvas mailbag', phonetic: '/ˈmeɪlbæɡ/', category: 'Delivery', definition: 'A sturdy shoulder satchel used by mail carriers to carry letters.', example: 'The carrier slung a full canvas mailbag over his shoulder.', accentHex: '#1d4ed8', accentColor: 0x1d4ed8 },
      { id: 'packing_tape', word: 'packing tape dispenser', phonetic: '/ˈpækɪŋ teɪp/', category: 'Packaging', definition: 'A handheld roller of strong adhesive tape for sealing cardboard boxes.', example: 'Seal the flaps of the box with packing tape.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'wax_seal', word: 'red wax seal', phonetic: '/wæks siːl/', category: 'Letters', definition: 'A traditional brass stamp and red sealing wax used on special letters.', example: 'The invitation was closed with a red wax seal.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'mailing_tube', word: 'poster tube', phonetic: '/ˈpoʊstər tjuːb/', category: 'Packages', definition: 'A cylindrical cardboard tube for mailing rolled maps and posters safely.', example: 'Roll the map and slide it into a poster tube.', accentHex: '#b45309', accentColor: 0xb45309 },
      { id: 'fragile_box', word: 'fragile package', phonetic: '/ˈfrædʒaɪl ˈpækɪdʒ/', category: 'Packages', definition: 'A padded shipping box marked with a red FRAGILE sticker for delicate gifts.', example: 'Handle the fragile package with extra care!', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'letter_opener', word: 'letter opener', phonetic: '/ˈlɛtər ˈoʊpənər/', category: 'Desk Tools', definition: 'A smooth brass blade tool used to slit open sealed paper envelopes.', example: 'Slide the brass letter opener along the top fold.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'sorting_tray', word: 'mail sorting tray', phonetic: '/meɪl ˈsɔːrtɪŋ treɪ/', category: 'Equipment', definition: 'A compartment tray where letters are organized by street and zip code.', example: 'Organize the morning letters in the mail sorting tray.', accentHex: '#3b82f6', accentColor: 0x3b82f6 },
      { id: 'address_labels', word: 'shipping labels', phonetic: '/ˈʃɪpɪŋ ˈleɪbəlz/', category: 'Packaging', definition: 'Printed sticker tags where you write the receiver’s name and address.', example: 'Write the street address clearly on the shipping labels.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'bubble_wrap', word: 'bubble wrap roll', phonetic: '/ˈbʌbəl ræp/', category: 'Packaging', definition: 'Clear plastic sheeting filled with air cushions to protect breakable items.', example: 'Wrap the glass vase in a bubble wrap roll.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'fountain_pen', word: 'fountain pen', phonetic: '/ˈfaʊntɪn pɛn/', category: 'Writing', definition: 'An ink pen and bottle used for writing neat letters and addresses.', example: 'Sign your letter with a blue fountain pen.', accentHex: '#6366f1', accentColor: 0x6366f1 },
      { id: 'barcode_scanner', word: 'tracking scanner', phonetic: '/ˈtrækɪŋ ˈskænər/', category: 'Equipment', definition: 'A handheld laser reader that scans package barcodes for delivery tracking.', example: 'Scan the parcel barcode with the tracking scanner.', accentHex: '#475569', accentColor: 0x475569 },
      { id: 'twine_spool', word: 'parcel string', phonetic: '/ˈpɑːrsəl strɪŋ/', category: 'Packaging', definition: 'A spool of strong cord used to tie bundles of letters and boxes.', example: 'Tie the bundle of letters with parcel string.', accentHex: '#ca8a04', accentColor: 0xca8a04 },
      { id: 'express_van', word: 'delivery van model', phonetic: '/dɪˈlɪvəri væn/', category: 'Delivery', definition: 'A miniature red and blue mail truck that transports parcels across town.', example: 'The postal delivery van carries mail every morning.', accentHex: '#ef4444', accentColor: 0xef4444 }
    ])
  },

  town_cinema: {
    buildingId: 'town_cinema',
    shopName: 'ERA Cinema',
    shortSign: 'ERA CINEMA',
    emoji: '🎬',
    tagline: 'Movie Posters, Ticket Counter, Popcorn, 3D Glasses & Big Screen',
    activityTitle: 'Movies, Cinema Tickets & Film Vocabulary Hunt',
    primaryColorHex: '#7C3AED',
    primaryColor: 0x7c3aed,
    secondaryColorHex: '#FACC15',
    secondaryColor: 0xfacc15,
    awningStripeA: '#5b21b6',
    awningStripeB: '#fef08a',
    rooftopType: 'cinema_clapper',
    staff: {
      name: 'Director Max • Cinema Host',
      roleTitle: 'CINEMA STAFF',
      gender: 'boy',
      shirtColor: '#7c3aed',
      hairColor: '#1e293b',
      skinColor: '#fde68a',
      hairStyle: 'short',
      clothingType: 'suit',
      hatType: 'none',
      accessoryType: 'glasses',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_cinema', [
      { id: 'popcorn_bucket', word: 'popcorn bucket', phonetic: '/ˈpɒpkɔːrn ˈbʌkɪt/', category: 'Concessions', definition: 'A red-and-white striped tub overflowing with warm buttered popcorn.', example: 'We bought a large popcorn bucket before the movie started.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'clapperboard', word: 'clapperboard', phonetic: '/ˈklæpərbɔːrd/', category: 'Filmmaking', definition: 'A black-and-white hinged slate snapped at the start of filming a movie scene.', example: 'Lights, camera, action — snap the clapperboard!', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'film_projector', word: 'movie projector', phonetic: '/prəˈdʒɛktər/', category: 'Equipment', definition: 'A dual-reel optical machine that beams motion pictures onto the big screen.', example: 'The movie projector shone a bright beam onto the screen.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'oscar_trophy', word: 'cinema award statue', phonetic: '/əˈwɔːrd ˈstætʃuː/', category: 'Awards', definition: 'A gleaming golden statue awarded for the best movie of the year.', example: 'The film won a golden cinema award statue!', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'cinema_tickets', word: 'movie tickets', phonetic: '/ˈmuːvi ˈtɪkɪts/', category: 'Box Office', definition: 'Two printed admission stubs showing your auditorium row and seat number.', example: 'Show your movie tickets to the cinema usher.', accentHex: '#facc15', accentColor: 0xfacc15 },
      { id: 'glasses_3d', word: '3D glasses', phonetic: '/θriː diː ˈɡlæsɪz/', category: 'Viewing', definition: 'Special red-and-cyan lens glasses that make movies pop out in 3D.', example: 'Put on your 3D glasses for the space adventure film.', accentHex: '#06b6d4', accentColor: 0x06b6d4 },
      { id: 'film_reel', word: 'film reel', phonetic: '/fɪlm riːl/', category: 'Filmmaking', definition: 'A round silver metal spool holding a long strip of cinema film.', example: 'Load the silver film reel onto the projector.', accentHex: '#94a3b8', accentColor: 0x94a3b8 },
      { id: 'soda_cup', word: 'cinema soda cup', phonetic: '/ˈsoʊdə kʌp/', category: 'Concessions', definition: 'A tall fountain drink cup with a lid and striped straw.', example: 'Place your cinema soda cup in the armrest holder.', accentHex: '#e11d48', accentColor: 0xe11d48 },
      { id: 'megaphone', word: 'director megaphone', phonetic: '/ˈmɛɡəfoʊn/', category: 'Filmmaking', definition: 'A cone-shaped horn used by a film director to give instructions on set.', example: 'The director spoke through his megaphone.', accentHex: '#f97316', accentColor: 0xf97316 },
      { id: 'movie_camera', word: 'cinema camera', phonetic: '/ˈsɪnəmə ˈkæmərə/', category: 'Filmmaking', definition: 'A professional video camera on a tripod for recording movies.', example: 'The cameraman focused the lens of the cinema camera.', accentHex: '#6366f1', accentColor: 0x6366f1 },
      { id: 'nacho_tray', word: 'nachos and cheese', phonetic: '/ˈnɑːtʃoʊz/', category: 'Concessions', definition: 'A snack tray of crunchy tortilla chips served with warm cheese dip.', example: 'Would you like popcorn or nachos and cheese?', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'hot_dog', word: 'cinema hot dog', phonetic: '/hɒt dɒɡ/', category: 'Concessions', definition: 'A warm sausage in a soft bun topped with mustard at the snack bar.', example: 'He bought a cinema hot dog at the snack counter.', accentHex: '#ea580c', accentColor: 0xea580c },
      { id: 'candy_box', word: 'movie candy box', phonetic: '/ˈkændi bɒks/', category: 'Concessions', definition: 'A colorful theater box of chewy fruit gummies and chocolate drops.', example: 'Pick your favorite treat from the movie candy box.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'velvet_chair', word: 'cinema seat model', phonetic: '/ˈsɪnəmə siːt/', category: 'Auditorium', definition: 'A plush red velvet folding theater chair with a cup holder.', example: 'Find row C and sit in your red cinema seat.', accentHex: '#dc2626', accentColor: 0xdc2626 },
      { id: 'spotlight_lamp', word: 'stage spotlight', phonetic: '/ˈspɒtlaɪt/', category: 'Lighting', definition: 'A bright studio lamp with shutters that illuminates movie stars.', example: 'Aim the stage spotlight at the red carpet.', accentHex: '#fbbf24', accentColor: 0xfbbf24 },
      { id: 'walkie_talkie', word: 'film crew radio', phonetic: '/ˈreɪdioʊ/', category: 'Filmmaking', definition: 'A two-way handheld radio used by cinema staff to coordinate shows.', example: 'The usher called the projection room on the film crew radio.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'star_plaque', word: 'walk of fame star', phonetic: '/stɑːr plæk/', category: 'Hollywood', definition: 'A golden five-pointed star plaque honoring a famous movie actor.', example: 'Take a photo beside the golden walk of fame star.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'script_book', word: 'movie script', phonetic: '/ˈmuːvi skrɪpt/', category: 'Filmmaking', definition: 'A bound screenplay book containing all the actors’ lines and scenes.', example: 'The actors practiced reading the movie script.', accentHex: '#8b5cf6', accentColor: 0x8b5cf6 },
      { id: 'boom_mic', word: 'studio microphone', phonetic: '/ˈmaɪkrəfoʊn/', category: 'Audio', definition: 'A high-definition microphone on a stand used to record clear movie sound.', example: 'Speak clearly into the studio microphone.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'vip_stanchion', word: 'red carpet rope', phonetic: '/rɛd ˈkɑːrpɪt roʊp/', category: 'Premiere', definition: 'Golden posts connected by a velvet rope along the movie premiere entrance.', example: 'Guests walked past the golden red carpet rope.', accentHex: '#ef4444', accentColor: 0xef4444 }
    ])
  },

  town_bank: {
    buildingId: 'town_bank',
    shopName: 'ERA Bank',
    shortSign: 'ERA BANK',
    emoji: '🏦',
    tagline: 'ATM Machines, Teller Counter, Savings Piggy Banks, Coins & Vault',
    activityTitle: 'Money, Numbers, Savings & Banking Vocabulary Hunt',
    primaryColorHex: '#1E3A8A',
    primaryColor: 0x1e3a8a,
    secondaryColorHex: '#F59E0B',
    secondaryColor: 0xf59e0b,
    awningStripeA: '#1e3a8a',
    awningStripeB: '#fef3c7',
    rooftopType: 'bank_coin',
    staff: {
      name: 'Ms. Victoria • Head Banker',
      roleTitle: 'ERA BANK STAFF',
      gender: 'girl',
      shirtColor: '#1e3a8a',
      hairColor: '#78350f',
      skinColor: '#fde68a',
      hairStyle: 'bun',
      clothingType: 'suit',
      hatType: 'none',
      accessoryType: 'glasses',
      beltType: 'gold_belt'
    },
    items: buildShopItems('town_bank', [
      { id: 'piggy_bank', word: 'piggy bank', phonetic: '/ˈpɪɡi bæŋk/', category: 'Savings', definition: 'A cute pink ceramic pig with a coin slot on its back for saving money.', example: 'Drop your spare coins into the pink piggy bank.', accentHex: '#ec4899', accentColor: 0xec4899 },
      { id: 'gold_bars', word: 'gold bars', phonetic: '/ɡoʊld bɑːrz/', category: 'Vault Treasure', definition: 'Stacked bricks of pure gleaming gold stored safely inside the bank vault.', example: 'The shiny gold bars are locked inside the vault.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'vault_wheel', word: 'bank safe', phonetic: '/bæŋk seɪf/', category: 'Security', definition: 'A heavy steel lockbox with a spinning combination wheel for protecting valuables.', example: 'Turn the dial to unlock the steel bank safe.', accentHex: '#64748b', accentColor: 0x64748b },
      { id: 'atm_model', word: 'ATM machine', phonetic: '/eɪ tiː ɛm/', category: 'Banking', definition: 'An Automated Teller Machine with a screen and card slot for withdrawing cash.', example: 'Insert your bank card into the ATM machine.', accentHex: '#0284c7', accentColor: 0x0284c7 },
      { id: 'dollar_bills', word: 'banknotes', phonetic: '/ˈbæŋknoʊts/', category: 'Currency', definition: 'A neat bundle of printed green paper money tied with a paper band.', example: 'The teller counted a stack of crisp green banknotes.', accentHex: '#16a34a', accentColor: 0x16a34a },
      { id: 'coin_stack', word: 'gold coins', phonetic: '/ɡoʊld kɔɪnz/', category: 'Currency', definition: 'Tall shiny stacks of round metal coins used for paying and saving.', example: 'Count how many gold coins are in the stack.', accentHex: '#f59e0b', accentColor: 0xf59e0b },
      { id: 'credit_card', word: 'debit card', phonetic: '/ˈdɛbɪt kɑːrd/', category: 'Payments', definition: 'A plastic bank card with a smart gold chip used to pay at shops.', example: 'Tap your debit card on the reader to pay.', accentHex: '#2563eb', accentColor: 0x2563eb },
      { id: 'calculator', word: 'bank calculator', phonetic: '/ˈkælkjʊleɪtər/', category: 'Math & Finance', definition: 'An electronic keypad device used by bankers to add and multiply numbers.', example: 'Check the total interest on the bank calculator.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'savings_book', word: 'savings passbook', phonetic: '/ˈseɪvɪŋz ˈpæsbʊk/', category: 'Accounts', definition: 'A pocket booklet recording all the money deposited into your bank account.', example: 'She opened a student account and received a savings passbook.', accentHex: '#1d4ed8', accentColor: 0x1d4ed8 },
      { id: 'money_bag', word: 'canvas money bag', phonetic: '/ˈmʌni bæɡ/', category: 'Currency', definition: 'A tied cloth sack printed with a dollar sign for transporting coins.', example: 'The armored truck delivered a canvas money bag.', accentHex: '#ca8a04', accentColor: 0xca8a04 },
      { id: 'diamond_gem', word: 'diamond jewel', phonetic: '/ˈdaɪəmənd/', category: 'Valuables', definition: 'A sparkling faceted blue gemstone kept in the bank’s safety deposit box.', example: 'The precious diamond jewel sparkles under glass.', accentHex: '#38bdf8', accentColor: 0x38bdf8 },
      { id: 'checkbook', word: 'checkbook', phonetic: '/ˈtʃɛkbʊk/', category: 'Payments', definition: 'A folder of printed bank checks signed to pay an exact amount of money.', example: 'Write the amount in words and numbers in the checkbook.', accentHex: '#0d9488', accentColor: 0x0d9488 },
      { id: 'balance_scale', word: 'gold balance scale', phonetic: '/ˈbæləns skeɪl/', category: 'Finance', definition: 'A brass two-pan weighing scale symbolizing fair trade and value.', example: 'Weigh the coins on the brass gold balance scale.', accentHex: '#d97706', accentColor: 0xd97706 },
      { id: 'security_key', word: 'vault key', phonetic: '/vɔːlt kiː/', category: 'Security', definition: 'A large ornate golden key used to unlock a private safety deposit box.', example: 'Only the bank manager holds the golden vault key.', accentHex: '#eab308', accentColor: 0xeab308 },
      { id: 'wallet', word: 'leather wallet', phonetic: '/ˈwɒlɪt/', category: 'Personal Finance', definition: 'A folding pocket case for carrying cash bills and bank cards safely.', example: 'Put your change back inside your leather wallet.', accentHex: '#78350f', accentColor: 0x78350f },
      { id: 'coin_jar', word: 'savings jar', phonetic: '/ˈseɪvɪŋz dʒɑːr/', category: 'Savings', definition: 'A clear glass jar filled with coins saved for a future goal.', example: 'Our class filled a savings jar for the trip.', accentHex: '#10b981', accentColor: 0x10b981 },
      { id: 'teller_bell', word: 'service bell', phonetic: '/ˈsɜːrvɪs bɛl/', category: 'Counter', definition: 'A polished brass counter bell you tap to call the bank teller.', example: 'Ring the brass service bell at the counter.', accentHex: '#fbbf24', accentColor: 0xfbbf24 },
      { id: 'approved_stamp', word: 'approval stamp', phonetic: '/əˈpruːvəl stæmp/', category: 'Documents', definition: 'An official bank stamp used to mark financial forms as approved.', example: 'The banker stamped the loan form with an approval stamp.', accentHex: '#ef4444', accentColor: 0xef4444 },
      { id: 'briefcase', word: 'banker briefcase', phonetic: '/ˈbriːfkeɪs/', category: 'Business', definition: 'A rectangular lockable leather case for carrying important documents.', example: 'She carried the contracts in her banker briefcase.', accentHex: '#475569', accentColor: 0x475569 },
      { id: 'growth_chart', word: 'savings chart', phonetic: '/ˈseɪvɪŋz tʃɑːrt/', category: 'Finance', definition: 'A 3D bar graph model showing how savings grow higher over time.', example: 'The green bars on the savings chart show your money growing!', accentHex: '#22c55e', accentColor: 0x22c55e }
    ])
  }
};

export function isEraTownShopBuilding(buildingId: string): boolean {
  return buildingId === 'north_bookshop' || Boolean(ERA_TOWN_SHOPS_BY_ID[buildingId]);
}

export function getEraTownShopConfig(buildingId: string): EraTownShopConfig | null {
  return ERA_TOWN_SHOPS_BY_ID[buildingId] || null;
}

export function pickTenTownShopVocabWords(buildingId: string): BookshopVocabItem[] {
  const cfg = ERA_TOWN_SHOPS_BY_ID[buildingId];
  if (!cfg) return [];
  const pool = [...cfg.items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 10);
}

// ============================================================================
// PROCEDURAL STRIPED AWNING & CHALKBOARD TEXTURES FOR EACH ERA TOWN SHOP
// ============================================================================
const awningTexCache = new Map<string, THREE.CanvasTexture>();

function createShopStripedAwningTexture(stripeA: string, stripeB: string): THREE.CanvasTexture {
  const key = `${stripeA}|${stripeB}`;
  const cached = awningTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(i * sw, 0, sw, c.height);
  }
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, c.height - 12, c.width, 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  awningTexCache.set(key, tex);
  return tex;
}

function createShopAFrameChalkTexture(cfg: EraTownShopConfig): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#78350f';
  ctx.fillRect(0, 0, 384, 512);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(18, 18, 348, 476);

  ctx.strokeStyle = cfg.primaryColorHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 328, 456);

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.shortSign, 192, 74);

  ctx.fillStyle = '#34d399';
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  if (cfg.buildingId === 'reading') {
    ctx.fillText('BAGS · SHADES · BIKES · PETS', 192, 126);
  } else {
    ctx.fillText(`${cfg.emoji} 20+ 3D OBJECTS!`, 192, 126);
  }

  const lines =
    cfg.buildingId === 'reading'
      ? [
          '1. Step Inside ERA SHOP',
          '2. Try On 3D Gear Live',
          '3. Unlock Bags & Shades',
          '4. Ride Bikes & Adopt Pets',
          '5. Boost XP & Speed!'
        ]
      : [
          '1. Step Inside the Shop',
          `2. Meet ${cfg.staff.name.split('•')[0].trim()}`,
          '3. See the Target Picture',
          '4. Click 10 3D Objects',
          '5. Earn +$150 & XP!'
        ];
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 23px "Plus Jakarta Sans", system-ui, sans-serif';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 192, 208 + idx * 50);
  });

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(cfg.buildingId === 'reading' ? '★ OFFICIAL ERA SHOP ★' : '★ ERA TOWN • COME IN! ★', 192, 466);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 3D SCULPTOR FOR ALL 280+ ERA TOWN SHOP OBJECTS (DISTINCTIVE 3D GEOMETRIES)
// ============================================================================
export function sculptTownShopObject3D(fullVocabId: string, accentColorHex: number): THREE.Group {
  const g = new THREE.Group();
  const rawId = fullVocabId.includes('__') ? fullVocabId.split('__')[1] : fullVocabId;

  const primaryMat = new THREE.MeshStandardMaterial({ color: accentColorHex, roughness: 0.35, metalness: 0.15 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.48 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.38 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.2,
    transparent: true,
    opacity: 0.55
  });

  // 1. FRUITS, VEGETABLES & ROUND PRODUCE
  if (
    rawId.includes('apple') ||
    rawId.includes('watermelon') ||
    rawId.includes('tomato') ||
    rawId.includes('pineapple') ||
    rawId.includes('cherry')
  ) {
    const r = rawId.includes('watermelon') ? 0.33 : 0.26;
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), primaryMat);
    sphere.position.y = r + 0.02;
    if (rawId.includes('watermelon') || rawId.includes('pineapple')) {
      sphere.scale.set(1.2, 0.95, 0.95);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.16, 8), greenMat);
    stem.position.y = r * 2 + 0.04;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 6), greenMat);
    leaf.position.set(0.08, r * 2 + 0.04, 0);
    leaf.rotation.z = -0.7;
    g.add(sphere, stem, leaf);
    return g;
  }

  if (rawId.includes('banana')) {
    [-0.1, 0, 0.1].forEach((bx, idx) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 16, Math.PI * 0.75), primaryMat);
      arc.position.set(bx, 0.24, (idx - 1) * 0.05);
      arc.rotation.z = 0.35;
      g.add(arc);
    });
    return g;
  }

  if (rawId.includes('broccoli') || rawId.includes('bonsai') || rawId.includes('fern')) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.24, 14), woodMat);
    pot.position.y = 0.12;
    g.add(pot);
    [
      [0, 0.42, 0, 0.22],
      [-0.14, 0.36, 0.08, 0.16],
      [0.14, 0.36, -0.06, 0.16]
    ].forEach(([fx, fy, fz, fr]) => {
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(fr, 1), greenMat);
      crown.position.set(fx, fy, fz);
      g.add(crown);
    });
    return g;
  }

  if (rawId.includes('carrot')) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 14), primaryMat);
    cone.rotation.x = Math.PI;
    cone.rotation.z = 0.45;
    cone.position.set(0, 0.28, 0);
    const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 8), greenMat);
    leaves.position.set(-0.12, 0.54, 0);
    g.add(cone, leaves);
    return g;
  }

  // 2. TEDDY BEARS, PETS, PUPPY, KITTEN, BUNNY, HAMSTER, DINOSAUR, PARROT, TURTLE
  if (
    rawId.includes('teddy') ||
    rawId.includes('bunny') ||
    rawId.includes('puppy') ||
    rawId.includes('kitten') ||
    rawId.includes('hamster') ||
    rawId.includes('rabbit') ||
    rawId.includes('dinosaur') ||
    rawId.includes('parrot') ||
    rawId.includes('turtle')
  ) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 14), primaryMat);
    body.position.y = 0.23;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), primaryMat);
    head.position.set(0, 0.52, 0.05);
    const earH = rawId.includes('bunny') || rawId.includes('rabbit') ? 0.24 : 0.08;
    [-0.12, 0.12].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), primaryMat);
      ear.scale.y = earH / 0.065;
      ear.position.set(ex, 0.68 + earH * 0.3, 0.04);
      g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), darkMat);
      eye.position.set(ex * 0.55, 0.55, 0.21);
      g.add(eye);
    });
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.06), redMat);
    bow.position.set(0, 0.38, 0.2);
    g.add(body, head, bow);
    return g;
  }

  // 3. CAKES, CUPCAKES, MUFFINS, PIES, TARTS, DONUTS, CROISSANTS, BREAD
  if (
    rawId.includes('cake') ||
    rawId.includes('cupcake') ||
    rawId.includes('muffin') ||
    rawId.includes('pie') ||
    rawId.includes('tart') ||
    rawId.includes('tiramisu') ||
    rawId.includes('pudding')
  ) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.24, 20), creamMat);
    base.position.y = 0.12;
    const frosting = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 20), primaryMat);
    frosting.position.y = 0.28;
    const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.18, 18), pinkMat);
    topTier.position.y = 0.42;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), whiteMat);
    candle.position.y = 0.56;
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    );
    flame.position.y = 0.67;
    g.add(base, frosting, topTier, candle, flame);
    return g;
  }

  if (rawId.includes('donut') || rawId.includes('bagel') || rawId.includes('pretzel') || rawId.includes('wreath')) {
    const dough = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.095, 14, 24), woodMat);
    dough.rotation.x = Math.PI / 2;
    dough.position.y = 0.11;
    const icing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.088, 12, 24), primaryMat);
    icing.rotation.x = Math.PI / 2;
    icing.position.y = 0.14;
    g.add(dough, icing);
    return g;
  }

  if (rawId.includes('croissant') || rawId.includes('baguette') || rawId.includes('bread') || rawId.includes('eclair') || rawId.includes('roll') || rawId.includes('hot_dog')) {
    const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 8, 16), primaryMat);
    loaf.rotation.z = Math.PI / 2;
    loaf.position.y = 0.16;
    for (let i = -1; i <= 1; i++) {
      const score = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.26), creamMat);
      score.position.set(i * 0.14, 0.29, 0);
      score.rotation.y = 0.35;
      g.add(score);
    }
    g.add(loaf);
    return g;
  }

  // 4. ICE CREAM CONES, SUNDAES, MILKSHAKES, POPSICLES, DRINKS & CUPS
  if (rawId.includes('cone') || rawId.includes('scoop') || rawId.includes('gelato') || rawId.includes('sorbet')) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.44, 16), woodMat);
    cone.rotation.x = Math.PI;
    cone.position.y = 0.22;
    const scoop1 = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), primaryMat);
    scoop1.position.y = 0.48;
    const scoop2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), pinkMat);
    scoop2.position.y = 0.69;
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), redMat);
    cherry.position.y = 0.85;
    g.add(cone, scoop1, scoop2, cherry);
    return g;
  }

  if (
    rawId.includes('cup') ||
    rawId.includes('latte') ||
    rawId.includes('coffee') ||
    rawId.includes('chocolate') ||
    rawId.includes('smoothie') ||
    rawId.includes('milkshake') ||
    rawId.includes('soda') ||
    rawId.includes('mug') ||
    rawId.includes('lemonade') ||
    rawId.includes('pitcher') ||
    rawId.includes('teapot')
  ) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.42, 18), primaryMat);
    cup.position.y = 0.21;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 16), primaryMat);
    handle.position.set(0.2, 0.22, 0);
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), creamMat);
    foam.scale.y = 0.45;
    foam.position.y = 0.42;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), redMat);
    straw.position.set(-0.06, 0.52, 0);
    straw.rotation.z = 0.24;
    g.add(cup, handle, foam, straw);
    return g;
  }

  // 5. FLOWERS, BOUQUETS, VASES, POTS & CACTUS
  if (
    rawId.includes('rose') ||
    rawId.includes('flower') ||
    rawId.includes('tulip') ||
    rawId.includes('orchid') ||
    rawId.includes('daisy') ||
    rawId.includes('lily') ||
    rawId.includes('lavender') ||
    rawId.includes('vase') ||
    rawId.includes('pot') ||
    rawId.includes('cactus') ||
    rawId.includes('terrarium')
  ) {
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 16), woodMat);
    vase.position.y = 0.17;
    g.add(vase);
    [-0.1, 0, 0.1].forEach((fx, idx) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), greenMat);
      stem.position.set(fx, 0.42, (idx - 1) * 0.05);
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 1), idx === 1 ? primaryMat : pinkMat);
      bloom.position.set(fx, 0.59, (idx - 1) * 0.05);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), goldMat);
      center.position.set(fx, 0.64, (idx - 1) * 0.05);
      g.add(stem, bloom, center);
    });
    return g;
  }

  // 6. GIFT BOXES, PARCELS, PACKAGES, BAGS, SUITCASES & FIRST AID KITS
  if (
    rawId.includes('gift') ||
    rawId.includes('box') ||
    rawId.includes('parcel') ||
    rawId.includes('package') ||
    rawId.includes('first_aid') ||
    rawId.includes('briefcase') ||
    rawId.includes('suitcase') ||
    rawId.includes('carrier') ||
    rawId.includes('handbag') ||
    rawId.includes('mail_bag')
  ) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.38), primaryMat);
    box.position.y = 0.21;
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.08), goldMat);
    rib1.position.y = 0.21;
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.4), goldMat);
    rib2.position.y = 0.21;
    const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 14), goldMat);
    bowL.position.set(-0.07, 0.46, 0);
    const bowR = bowL.clone();
    bowR.position.x = 0.07;
    g.add(box, rib1, rib2, bowL, bowR);
    return g;
  }

  // 7. CLOTHES, JACKETS, DRESSES, SHIRTS, SWEATERS, SKIRTS, HATS & SHOES
  if (
    rawId.includes('jacket') ||
    rawId.includes('dress') ||
    rawId.includes('shirt') ||
    rawId.includes('sweater') ||
    rawId.includes('hoodie') ||
    rawId.includes('skirt') ||
    rawId.includes('jeans')
  ) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.14, 0.68, 12), chromeMat);
    stand.position.y = 0.34;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.2), primaryMat);
    torso.position.y = 0.48;
    [-0.27, 0.27].forEach((sx) => {
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.16), primaryMat);
      sleeve.position.set(sx, 0.5, 0);
      sleeve.rotation.z = sx > 0 ? -0.25 : 0.25;
      g.add(sleeve);
    });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 14), whiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.73;
    g.add(stand, torso, collar);
    return g;
  }

  if (rawId.includes('hat') || rawId.includes('cap') || rawId.includes('crown')) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), primaryMat);
    brim.position.y = 0.12;
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.22, 18), primaryMat);
    dome.position.y = 0.24;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 18), goldMat);
    band.position.y = 0.16;
    g.add(brim, dome, band);
    return g;
  }

  if (rawId.includes('sneakers') || rawId.includes('boots') || rawId.includes('socks')) {
    [-0.15, 0.15].forEach((sx) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.38), whiteMat);
      sole.position.set(sx, 0.03, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.26), primaryMat);
      upper.position.set(sx, 0.14, -0.04);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), primaryMat);
      toe.position.set(sx, 0.1, 0.1);
      g.add(sole, upper, toe);
    });
    return g;
  }

  // 8. RESTAURANT DISHES (PIZZA, PASTA, BURGER, SUSHI, STEAK, SALAD, SOUP, TACOS)
  if (
    rawId.includes('pizza') ||
    rawId.includes('spaghetti') ||
    rawId.includes('burger') ||
    rawId.includes('sushi') ||
    rawId.includes('steak') ||
    rawId.includes('salad') ||
    rawId.includes('soup') ||
    rawId.includes('taco') ||
    rawId.includes('chicken') ||
    rawId.includes('rice') ||
    rawId.includes('platter') ||
    rawId.includes('nacho')
  ) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.06, 22), whiteMat);
    plate.position.y = 0.03;
    const foodMound = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.16, 18), primaryMat);
    foodMound.position.y = 0.14;
    const garnish = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), greenMat);
    garnish.position.set(0, 0.24, 0);
    g.add(plate, foodMound, garnish);
    return g;
  }

  // 9. BANKING, COINS, PIGGY BANK, GOLD BARS, VAULT, ATM, CALCULATOR
  if (rawId.includes('piggy_bank')) {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), pinkMat);
    body.scale.set(1.25, 0.95, 0.95);
    body.position.y = 0.26;
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 12), pinkMat);
    snout.rotation.z = Math.PI / 2;
    snout.position.set(0.29, 0.25, 0);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16), goldMat);
    coin.position.set(0, 0.5, 0);
    g.add(body, snout, coin);
    return g;
  }

  if (rawId.includes('gold') || rawId.includes('coin') || rawId.includes('banknotes')) {
    [-0.14, 0.14].forEach((gx) => {
      for (let k = 0; k < 3; k++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.36), primaryMat);
        bar.position.set(gx, 0.05 + k * 0.095, 0);
        g.add(bar);
      }
    });
    return g;
  }

  // 10. CINEMA POPCORN, CLAPPERBOARD, PROJECTOR, TROPHY, CAMERA
  if (rawId.includes('popcorn')) {
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 16), redMat);
    tub.position.y = 0.21;
    const kernels = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), goldMat);
    kernels.position.y = 0.46;
    g.add(tub, kernels);
    return g;
  }

  if (rawId.includes('trophy') || rawId.includes('statue') || rawId.includes('star')) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.12, 14), darkMat);
    base.position.y = 0.06;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.36, 12), goldMat);
    stem.position.y = 0.28;
    const cup = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), goldMat);
    cup.position.y = 0.54;
    g.add(base, stem, cup);
    return g;
  }

  // 11. JARS, BOTTLES, VITAMINS, SYRUPS, HONEY, JAM, MILK CARTON, MAILBOX
  if (
    rawId.includes('jar') ||
    rawId.includes('bottle') ||
    rawId.includes('syrup') ||
    rawId.includes('carton') ||
    rawId.includes('sanitizer') ||
    rawId.includes('shampoo') ||
    rawId.includes('lotion') ||
    rawId.includes('mailbox')
  ) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.44, 18), primaryMat);
    cyl.position.y = 0.22;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16), goldMat);
    cap.position.y = 0.49;
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.196, 0.2, 18), whiteMat);
    label.position.y = 0.22;
    g.add(cyl, cap, label);
    return g;
  }

  // DEFAULT SCULPTED PEDESTAL DISPLAY ITEM (MULTI-PART COMPOSITE)
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.36), primaryMat);
  baseBox.position.y = 0.17;
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.4), goldMat);
  topTrim.position.y = 0.36;
  const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), glassMat);
  emblem.position.y = 0.5;
  g.add(baseBox, topTrim, emblem);
  return g;
}

// ============================================================================
// 2D PICTURE CARD DATA-URL GENERATOR FOR ANY ERA TOWN SHOP ITEM
// (USED IN THE SIMPLE PICTURE-FIRST TOP HUD & 10-WORD MODAL)
// ============================================================================
const townShopPictureCache = new Map<string, string>();

export function getTownShopVocabPictureDataUrl(item: BookshopVocabItem): string {
  const cached = townShopPictureCache.get(item.id);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d')!;

  // Warm cream card background with bold rounded border in item accent color
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.roundRect(6, 6, 228, 228, 28);
  ctx.fill();

  ctx.strokeStyle = item.accentHex || '#f59e0b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(6, 6, 228, 228, 28);
  ctx.stroke();

  // Soft pastel circular backdrop behind illustration
  ctx.fillStyle = `${item.accentHex}22`;
  ctx.beginPath();
  ctx.arc(120, 112, 74, 0, Math.PI * 2);
  ctx.fill();

  const rawId = item.id.includes('__') ? item.id.split('__')[1] : item.id;
  ctx.save();
  ctx.translate(120, 104);

  // Draw crisp, recognizable, multi-layered 2D vector illustration for EVERY shop item
  if (rawId.includes('cinnamon') || rawId.includes('roll') && !rawId.includes('gauze')) {
    // Warm golden cinnamon roll with dark cinnamon spiral and white icing glaze
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(0, 6, 52, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cinnamon spiral
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5.5; a += 0.2) {
      const r = 4 + a * 2.3;
      const x = Math.cos(a) * r;
      const y = 2 + Math.sin(a) * (r * 0.72);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // White cream cheese glaze drizzle
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-28, -10);
    ctx.quadraticCurveTo(0, -24, 28, -8);
    ctx.quadraticCurveTo(4, 2, -24, 10);
    ctx.quadraticCurveTo(6, 18, 26, 14);
    ctx.stroke();
  } else if (rawId.includes('croissant')) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 12, 46, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(0, 26, 24, Math.PI * 1.9, Math.PI * 1.1, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 4;
    [-22, 0, 22].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, -14, 14, 0.3, Math.PI - 0.3);
      ctx.stroke();
    });
  } else if (rawId.includes('baguette') || rawId.includes('sourdough') || rawId.includes('loaf') || rawId.includes('bread')) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-52, -22, 104, 48, 22);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 5;
    [-26, -6, 14, 32].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx - 8, -12);
      ctx.lineTo(sx + 8, 12);
      ctx.stroke();
    });
  } else if (rawId.includes('cookie') || rawId.includes('gingerbread') || rawId.includes('macaron') || rawId.includes('eclair') || rawId.includes('wafer')) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    [
      [-18, -14],
      [14, -18],
      [0, 4],
      [-20, 18],
      [18, 16],
      [-4, -26]
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (rawId.includes('waffle') || rawId.includes('pancake') || rawId.includes('pie') || rawId.includes('tart')) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 2, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 4;
    [-24, -8, 8, 24].forEach((g) => {
      ctx.beginPath();
      ctx.moveTo(g, -38);
      ctx.lineTo(g, 40);
      ctx.moveTo(-38, g);
      ctx.lineTo(40, g);
      ctx.stroke();
    });
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (rawId.includes('apple') || rawId.includes('tomato') || rawId.includes('cherry') || rawId.includes('strawberry') || rawId.includes('berry')) {
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(0, 8, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-5, -48, 10, 16);
    ctx.beginPath();
    ctx.ellipse(18, -40, 18, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (rawId.includes('watermelon') || rawId.includes('pineapple') || rawId.includes('grape') || rawId.includes('carrot') || rawId.includes('broccoli') || rawId.includes('salad')) {
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(0, -6, 52, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(0, -6, 40, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    [-18, 0, 18].forEach((sx) => {
      ctx.beginPath();
      ctx.arc(sx, 14, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (rawId.includes('banana')) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -15, 48, 0.25, Math.PI - 0.25);
    ctx.stroke();
  } else if (rawId.includes('cheese') || rawId.includes('butter')) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-48, 26);
    ctx.lineTo(48, 26);
    ctx.lineTo(48, -16);
    ctx.lineTo(-12, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d97706';
    [
      [-14, 6, 8],
      [14, 10, 10],
      [22, -8, 6]
    ].forEach(([hx, hy, hr]) => {
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (rawId.includes('pizza') || rawId.includes('burger') || rawId.includes('sandwich') || rawId.includes('taco') || rawId.includes('hot_dog') || rawId.includes('fries') || rawId.includes('nachos') || rawId.includes('steak') || rawId.includes('sushi') || rawId.includes('pasta') || rawId.includes('soup') || rawId.includes('roast') || rawId.includes('cloche')) {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 16, 46, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-50, 14, 100, 10);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-48, 22, 96, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-46, 36, 92, 12, 6);
    ctx.fill();
  } else if (
    rawId.includes('teddy') ||
    rawId.includes('puppy') ||
    rawId.includes('kitten') ||
    rawId.includes('bunny') ||
    rawId.includes('rabbit') ||
    rawId.includes('hamster') ||
    rawId.includes('mouse') ||
    rawId.includes('pet') ||
    rawId.includes('parrot') ||
    rawId.includes('turtle') ||
    rawId.includes('duck')
  ) {
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(-32, -32, 16, 0, Math.PI * 2);
    ctx.arc(32, -32, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 4, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.ellipse(0, 14, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-16, -6, 6, 0, Math.PI * 2);
    ctx.arc(16, -6, 6, 0, Math.PI * 2);
    ctx.arc(0, 10, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    rawId.includes('cake') ||
    rawId.includes('cupcake') ||
    rawId.includes('muffin') ||
    rawId.includes('tiramisu')
  ) {
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-44, 4, 88, 38);
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.roundRect(-48, -14, 96, 22, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -38, 12, 24);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, -46, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (rawId.includes('donut') || rawId.includes('bagel') || rawId.includes('pretzel')) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (rawId.includes('cone') || rawId.includes('scoop') || rawId.includes('gelato') || rawId.includes('sorbet') || rawId.includes('sundae') || rawId.includes('popsicle') || rawId.includes('split')) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.lineTo(26, 4);
    ctx.lineTo(0, 54);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(0, -12, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -44, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    rawId.includes('cup') ||
    rawId.includes('latte') ||
    rawId.includes('coffee') ||
    rawId.includes('mug') ||
    rawId.includes('smoothie') ||
    rawId.includes('milkshake') ||
    rawId.includes('soda') ||
    rawId.includes('teapot') ||
    rawId.includes('kettle') ||
    rawId.includes('pitcher') ||
    rawId.includes('espresso') ||
    rawId.includes('press') ||
    rawId.includes('milk') ||
    rawId.includes('juice') ||
    rawId.includes('tea') ||
    rawId.includes('syrup') ||
    rawId.includes('sauce')
  ) {
    ctx.strokeStyle = item.accentHex;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(32, 6, 16, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.roundRect(-34, -22, 64, 62, 12);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 5;
    [-12, 4, 20].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx, -28);
      ctx.quadraticCurveTo(sx + 7, -42, sx, -50);
      ctx.stroke();
    });
  } else if (
    rawId.includes('rose') ||
    rawId.includes('flower') ||
    rawId.includes('tulip') ||
    rawId.includes('orchid') ||
    rawId.includes('daisy') ||
    rawId.includes('lily') ||
    rawId.includes('lavender') ||
    rawId.includes('bouquet') ||
    rawId.includes('bonsai') ||
    rawId.includes('cactus') ||
    rawId.includes('fern') ||
    rawId.includes('wreath') ||
    rawId.includes('terrarium') ||
    rawId.includes('pot') ||
    rawId.includes('vase') ||
    rawId.includes('seeds')
  ) {
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 52);
    ctx.stroke();
    ctx.fillStyle = item.accentHex;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 22, -12 + Math.sin(a) * 22, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -12, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    rawId.includes('jacket') ||
    rawId.includes('shirt') ||
    rawId.includes('dress') ||
    rawId.includes('sweater') ||
    rawId.includes('hoodie') ||
    rawId.includes('jeans') ||
    rawId.includes('skirt') ||
    rawId.includes('scarf') ||
    rawId.includes('tie') ||
    rawId.includes('gloves')
  ) {
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.moveTo(-24, -38);
    ctx.lineTo(24, -38);
    ctx.lineTo(50, -10);
    ctx.lineTo(34, 6);
    ctx.lineTo(24, -6);
    ctx.lineTo(24, 44);
    ctx.lineTo(-24, 44);
    ctx.lineTo(-24, -6);
    ctx.lineTo(-34, 6);
    ctx.lineTo(-50, -10);
    ctx.closePath();
    ctx.fill();
  } else if (rawId.includes('sneaker') || rawId.includes('boot') || rawId.includes('shoe') || rawId.includes('hat') || rawId.includes('cap') || rawId.includes('crown')) {
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.roundRect(-44, -8, 88, 36, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-10, -12, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-44, 20, 88, 10);
  } else if (
    rawId.includes('gift') ||
    rawId.includes('parcel') ||
    rawId.includes('package') ||
    rawId.includes('box') ||
    rawId.includes('ribbon') ||
    rawId.includes('bag') ||
    rawId.includes('basket') ||
    rawId.includes('cart') ||
    rawId.includes('carrier') ||
    rawId.includes('backpack')
  ) {
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.roundRect(-42, -20, 84, 66, 10);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-9, -20, 18, 66);
    ctx.fillRect(-42, 6, 84, 16);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-15, -30, 12, 0, Math.PI * 2);
    ctx.arc(15, -30, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (
    rawId.includes('first_aid') ||
    rawId.includes('vitamin') ||
    rawId.includes('medicine') ||
    rawId.includes('bandage') ||
    rawId.includes('stethoscope') ||
    rawId.includes('thermometer') ||
    rawId.includes('sanitizer') ||
    rawId.includes('mask') ||
    rawId.includes('sunscreen') ||
    rawId.includes('drops') ||
    rawId.includes('tooth') ||
    rawId.includes('cream') ||
    rawId.includes('gauze') ||
    rawId.includes('ice_pack') ||
    rawId.includes('lozenge') ||
    rawId.includes('soap')
  ) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = item.accentHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-44, -32, 88, 66, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, -18, 18, 38);
    ctx.fillRect(-20, -7, 40, 18);
  } else if (
    rawId.includes('envelope') ||
    rawId.includes('postcard') ||
    rawId.includes('letter') ||
    rawId.includes('stamp') ||
    rawId.includes('mailbox') ||
    rawId.includes('airmail') ||
    rawId.includes('card') ||
    rawId.includes('menu') ||
    rawId.includes('script') ||
    rawId.includes('passbook') ||
    rawId.includes('checkbook') ||
    rawId.includes('calendar') ||
    rawId.includes('poster') ||
    rawId.includes('chart') ||
    rawId.includes('clipboard')
  ) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = item.accentHex;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-48, -30, 96, 62, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-46, -28);
    ctx.lineTo(0, 8);
    ctx.lineTo(46, -28);
    ctx.stroke();
  } else if (
    rawId.includes('popcorn') ||
    rawId.includes('clapper') ||
    rawId.includes('ticket') ||
    rawId.includes('reel') ||
    rawId.includes('projector') ||
    rawId.includes('camera') ||
    rawId.includes('spotlight') ||
    rawId.includes('megaphone') ||
    rawId.includes('mic') ||
    rawId.includes('radio')
  ) {
    ctx.fillStyle = '#facc15';
    [-20, 0, 20].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px, -24, 16, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-32, -14, 64, 58);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-16, -14, 11, 58);
    ctx.fillRect(5, -14, 11, 58);
  } else if (
    rawId.includes('piggy') ||
    rawId.includes('coin') ||
    rawId.includes('gold') ||
    rawId.includes('bank') ||
    rawId.includes('atm') ||
    rawId.includes('safe') ||
    rawId.includes('bill') ||
    rawId.includes('money') ||
    rawId.includes('wallet') ||
    rawId.includes('diamond') ||
    rawId.includes('calculator') ||
    rawId.includes('register')
  ) {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = '900 50px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 3);
  } else if (
    rawId.includes('train') ||
    rawId.includes('car') ||
    rawId.includes('van') ||
    rawId.includes('airplane') ||
    rawId.includes('rocket') ||
    rawId.includes('robot') ||
    rawId.includes('block') ||
    rawId.includes('cube') ||
    rawId.includes('puzzle') ||
    rawId.includes('game') ||
    rawId.includes('drum') ||
    rawId.includes('xylophone') ||
    rawId.includes('kite') ||
    rawId.includes('top') ||
    rawId.includes('yo_yo') ||
    rawId.includes('marble') ||
    rawId.includes('doll') ||
    rawId.includes('horse')
  ) {
    // Colorful 3D toy emblem with star & wheels
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.roundRect(-42, -26, 84, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-24, 30, 11, 0, Math.PI * 2);
    ctx.arc(24, 30, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Rich multi-layered 3D object illustration emblem (never a 2-letter monogram box!)
    ctx.fillStyle = item.accentHex;
    ctx.beginPath();
    ctx.arc(0, -2, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const innerA = outerA + Math.PI / 5;
      const ox = Math.cos(outerA) * 22;
      const oy = -2 + Math.sin(outerA) * 22;
      const ix = Math.cos(innerA) * 10;
      const iy = -2 + Math.sin(innerA) * 10;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Bottom visual word tag inside the card so every item picture is crystal-clear
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(18, 178, 204, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cleanLabel = item.word.length > 16 ? item.word.slice(0, 15) + '…' : item.word;
  ctx.fillText(cleanLabel.toUpperCase(), 120, 199);

  const url = c.toDataURL('image/png');
  townShopPictureCache.set(item.id, url);
  return url;
}

// ============================================================================
// BESPOKE 3D BOUTIQUE PROP SCULPTORS EXCLUSIVELY FOR ERA SHOP (reading)
// Showcases Bikes, Backpacks, Sunglasses, Caps/Crowns, and Cute Pets!
// ============================================================================
function buildBoutiqueBikeProp3D(frameColor = 0xeab308): THREE.Group {
  const g = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.25, metalness: 0.65 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });

  [-0.36, 0.36].forEach((wx) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 10, 22), tireMat);
    tire.position.set(wx, 0.21, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 8, 20), rimMat);
    rim.position.set(wx, 0.21, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), rimMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.21, 0);
    g.add(tire, rim, hub);
  });

  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 8), frameMat);
  downTube.position.set(0.08, 0.33, 0);
  downTube.rotation.z = 0.85;
  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8), frameMat);
  topTube.position.set(0.0, 0.44, 0);
  topTube.rotation.z = Math.PI / 2 - 0.08;
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 8), frameMat);
  seatPost.position.set(-0.18, 0.36, 0);
  seatPost.rotation.z = 0.22;
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8), frameMat);
  fork.position.set(0.28, 0.38, 0);
  fork.rotation.z = 0.24;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), seatMat);
  seat.position.set(-0.22, 0.56, 0);
  const handleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), rimMat);
  handleStem.rotation.x = Math.PI / 2;
  handleStem.position.set(0.22, 0.58, 0);
  const pedalCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), rimMat);
  pedalCrank.rotation.x = Math.PI / 2;
  pedalCrank.position.set(-0.08, 0.21, 0);
  g.add(downTube, topTube, seatPost, fork, seat, handleStem, pedalCrank);
  return g;
}

function buildBoutiqueBackpackProp3D(packColor = 0x0f766e, trimColor = 0xf59e0b): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: packColor, roughness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.3, metalness: 0.65 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, 0.24), bodyMat);
  body.position.y = 0.28;
  const topDome = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.24, 14), bodyMat);
  topDome.rotation.x = Math.PI / 2;
  topDome.position.y = 0.52;
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.09), bodyMat);
  pocket.position.set(0, 0.2, 0.14);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.03), trimMat);
  buckle.position.set(0, 0.31, 0.19);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.025), trimMat);
  zip.position.set(0, 0.41, 0.13);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 14), darkMat);
  loop.position.set(0, 0.72, 0);
  g.add(body, topDome, pocket, buckle, zip, loop);
  return g;
}

function buildBoutiqueShadesProp3D(frameColor = 0xf59e0b, lensColor = 0x0f172a): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.2, metalness: 0.85 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: lensColor,
    roughness: 0.08,
    metalness: 0.55,
    emissive: lensColor,
    emissiveIntensity: 0.18
  });

  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.4 })
  );
  stand.position.y = 0.06;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.24, 10), frameMat);
  post.position.y = 0.22;
  g.add(stand, post);

  [-0.15, 0.15].forEach((lx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 10, 20), frameMat);
    rim.position.set(lx, 0.36, 0.05);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.022, 18), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(lx, 0.36, 0.05);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.24), frameMat);
    temple.position.set(lx * 1.65, 0.37, -0.07);
    g.add(rim, lens, temple);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.022), frameMat);
  bridge.position.set(0, 0.38, 0.05);
  g.add(bridge);
  return g;
}

function buildBoutiquePetProp3D(furColor = 0xf59e0b, collarColor = 0xdb2777): THREE.Group {
  const g = new THREE.Group();
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.55 });
  const furMat = new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
  const collarMat = new THREE.MeshStandardMaterial({ color: collarColor, roughness: 0.35 });

  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.09, 18), cushionMat);
  cushion.position.y = 0.045;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), furMat);
  body.scale.set(1, 1.12, 0.95);
  body.position.set(0, 0.23, 0);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), whiteMat);
  chest.position.set(0, 0.22, 0.09);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 18), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.34, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), furMat);
  head.position.set(0, 0.46, 0.05);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), whiteMat);
  muzzle.position.set(0, 0.42, 0.17);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), darkMat);
  nose.position.set(0, 0.44, 0.23);
  [-0.1, 0.1].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 8), furMat);
    ear.position.set(ex, 0.6, 0.04);
    ear.rotation.z = ex > 0 ? -0.28 : 0.28;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), darkMat);
    eye.position.set(ex * 0.55, 0.49, 0.18);
    g.add(ear, eye);
  });
  g.add(cushion, body, chest, collar, head, muzzle, nose);
  return g;
}

// ============================================================================
// EXTERIOR ARCHITECTURE BUILDER FOR ALL 14 NEW ERA TOWN SHOPS
// (EXACT SAME ARCHITECTURAL LANGUAGE AS ERA BOOKSHOP:
//  1. 3D Rooftop Emblem Monument
//  2. Left & Right Recessed Storefront Display Bay Windows with 3D Shop Items
//  3. Striped Fabric Awnings & Entrance Canopy + Warm Brass Lanterns
//  4. Sidewalk Merchandising Cart/Stand & Chalkboard A-Frame Sign)
// ============================================================================
export function buildTownShopExteriorDetails(
  bGroup: THREE.Group,
  b: { id: string; w: number; d: number; h: number; frontDir: 1 | -1 },
  frontZ: number,
  clickableBuildingMeshes: THREE.Object3D[],
  isBackSide = false
) {
  const cfg = ERA_TOWN_SHOPS_BY_ID[b.id];
  if (!cfg) return;

  const isEraBoutique = b.id === 'reading';
  const primaryMat = new THREE.MeshStandardMaterial({ color: cfg.primaryColor, roughness: 0.4, metalness: 0.15 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: cfg.secondaryColor, roughness: 0.45 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.52 });
  const goldBrassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 });
  const stripedAwningMat = new THREE.MeshStandardMaterial({
    map: createShopStripedAwningTexture(cfg.awningStripeA, cfg.awningStripeB),
    roughness: 0.5
  });
  const displayGlassMat = new THREE.MeshStandardMaterial({
    color: isEraBoutique ? 0xfce7f3 : 0xfef3c7,
    emissive: isEraBoutique ? 0xf9a8d4 : 0xfde68a,
    emissiveIntensity: 0.18,
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });

  const registerClick = (obj: THREE.Object3D) => {
    obj.userData = { buildingId: b.id, entrySide: isBackSide ? 'back' : 'front' };
    clickableBuildingMeshes.push(obj);
  };

  // 1. GRAND 3D SCULPTED ROOFTOP SHOP MONUMENT
  if (!isBackSide) {
    const roofCrest = new THREE.Group();
    roofCrest.position.set(0, b.h + 1.95, frontZ - 0.15 * b.frontDir);

    const crestPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 1.45), primaryMat);
    const crestTrim = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.58), goldBrassMat);
    crestTrim.position.y = 0.24;
    roofCrest.add(crestPlinth, crestTrim);
    registerClick(crestPlinth);

    if (isEraBoutique) {
      // ERA SHOP Rooftop Showcase: Gold Cruiser Bicycle flanked by Explorer Backpack & Companion Pet!
      const heroBike = buildBoutiqueBikeProp3D(0xeab308);
      heroBike.scale.setScalar(3.2);
      heroBike.position.set(0, 0.26, 0);
      heroBike.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) registerClick(ch);
      });
      roofCrest.add(heroBike);

      const leftPed = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.45, 16), goldBrassMat);
      leftPed.position.set(-5.3, 0.24, 0);
      const shadesHero = buildBoutiqueShadesProp3D(0xf59e0b, 0x0f172a);
      shadesHero.scale.setScalar(2.4);
      shadesHero.position.set(-5.3, 0.46, 0);
      roofCrest.add(leftPed, shadesHero);

      const rightPed = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.45, 16), goldBrassMat);
      rightPed.position.set(5.3, 0.24, 0);
      const packAndPet = buildBoutiqueBackpackProp3D(0x06b6d4, 0xfacc15);
      packAndPet.scale.setScalar(2.1);
      packAndPet.position.set(4.8, 0.46, 0);
      const petSculpt = buildBoutiquePetProp3D(0xf59e0b, 0xdb2777);
      petSculpt.scale.setScalar(2.0);
      petSculpt.position.set(5.9, 0.46, 0.1);
      roofCrest.add(rightPed, packAndPet, petSculpt);
    } else {
      // Centerpiece 3D rooftop sculpture using the shop's signature item scaled up
      const signatureItem = cfg.items[0];
      if (signatureItem) {
        const heroSculpt = sculptTownShopObject3D(signatureItem.id, cfg.primaryColor);
        heroSculpt.scale.setScalar(3.4);
        heroSculpt.position.set(0, 0.32, 0);
        heroSculpt.traverse((ch) => {
          if ((ch as THREE.Mesh).isMesh) registerClick(ch);
        });
        roofCrest.add(heroSculpt);
      }

      // Flanking rooftop display pedestals with secondary 3D shop icons
      [-5.2, 5.2].forEach((sideX, sIdx) => {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 16), goldBrassMat);
        ped.position.set(sideX, 0.24, 0);
        roofCrest.add(ped);
        const sideItem = cfg.items[(sIdx + 1) % cfg.items.length];
        if (sideItem) {
          const sideSculpt = sculptTownShopObject3D(sideItem.id, sideItem.accentColor);
          sideSculpt.scale.setScalar(2.2);
          sideSculpt.position.set(sideX, 0.46, 0);
          roofCrest.add(sideSculpt);
        }
      });
    }

    bGroup.add(roofCrest);
  }

  // 2. LEFT & RIGHT STOREFRONT BAY DISPLAY WINDOWS WITH MINIATURE 3D SHELVES & SHOP ITEMS
  [-b.w * 0.31, b.w * 0.31].forEach((wx, wIdx) => {
    const bayGroup = new THREE.Group();
    bayGroup.position.set(wx, 3.85, frontZ + 0.22 * b.frontDir);
    if (b.frontDir === -1) {
      bayGroup.rotation.y = Math.PI;
    }

    const backBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 3.6, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 })
    );
    backBox.position.z = -0.18;
    registerClick(backBox);

    const interiorBack = new THREE.Mesh(
      new THREE.BoxGeometry(3.55, 3.25, 0.08),
      new THREE.MeshBasicMaterial({ color: isEraBoutique ? 0xfdf2f8 : 0xfffbeb })
    );
    interiorBack.position.z = -0.12;
    bayGroup.add(backBox, interiorBack);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.26, 0.74), primaryMat);
    topBar.position.y = 1.72;
    const botSill = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 0.88), walnutMat);
    botSill.position.y = -1.75;
    const brassSillLip = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.08, 0.92), goldBrassMat);
    brassSillLip.position.y = -1.59;
    [-1.88, 1.88].forEach((sx) => {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.5, 0.72), primaryMat);
      sideBar.position.x = sx;
      bayGroup.add(sideBar);
    });
    bayGroup.add(topBar, botSill, brassSillLip);

    // Two display shelves inside each bay window
    [-1.05, 0.15].forEach((sy, shelfIdx) => {
      const shelfPlank = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 0.48), oakMat);
      shelfPlank.position.set(0, sy, 0.05);
      bayGroup.add(shelfPlank);

      if (isEraBoutique) {
        if (wIdx === 0) {
          // Left Window: Accessories (Sunglasses, Crown/Cap) & Backpacks!
          const leftProps =
            shelfIdx === 0
              ? [
                  buildBoutiqueBackpackProp3D(0xd97706, 0xfef08a),
                  buildBoutiqueBackpackProp3D(0x0f766e, 0xf59e0b),
                  buildBoutiqueBackpackProp3D(0x1e293b, 0x06b6d4)
                ]
              : [
                  buildBoutiqueShadesProp3D(0xf59e0b, 0x0f172a),
                  sculptTownShopObject3D('crown', 0xeab308),
                  buildBoutiqueShadesProp3D(0xdb2777, 0xbe185d)
                ];
          [-1.05, 0, 1.05].forEach((ix, pIdx) => {
            const prop = leftProps[pIdx];
            prop.scale.setScalar(shelfIdx === 0 ? 0.92 : 1.05);
            prop.position.set(ix, sy + 0.08, 0.08);
            bayGroup.add(prop);
          });
        } else {
          // Right Window: Bicycles & Companion Pets!
          const rightProps =
            shelfIdx === 0
              ? [
                  buildBoutiqueBikeProp3D(0x10b981),
                  buildBoutiqueBikeProp3D(0xeab308),
                  buildBoutiqueBikeProp3D(0x0284c7)
                ]
              : [
                  buildBoutiquePetProp3D(0xf59e0b, 0xdb2777),
                  buildBoutiquePetProp3D(0xf8fafc, 0xec4899),
                  buildBoutiquePetProp3D(0x7c3aed, 0xfacc15)
                ];
          [-1.05, 0, 1.05].forEach((ix, pIdx) => {
            const prop = rightProps[pIdx];
            prop.scale.setScalar(shelfIdx === 0 ? 0.95 : 1.05);
            prop.position.set(ix, sy + 0.08, 0.08);
            bayGroup.add(prop);
          });
        }
      } else {
        [-1.05, 0, 1.05].forEach((ix, itemIdx) => {
          const catalogItem = cfg.items[(wIdx * 6 + shelfIdx * 3 + itemIdx) % cfg.items.length];
          if (catalogItem) {
            const miniObj = sculptTownShopObject3D(catalogItem.id, catalogItem.accentColor);
            miniObj.scale.setScalar(0.85);
            miniObj.position.set(ix, sy + 0.08, 0.08);
            bayGroup.add(miniObj);
          }
        });
      }
    });

    const frontPane = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.25, 0.06), displayGlassMat);
    frontPane.position.z = 0.28;
    registerClick(frontPane);
    bayGroup.add(frontPane);

    const awningSlope = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.16, 1.35), stripedAwningMat);
    awningSlope.position.set(0, 2.08, 0.52);
    awningSlope.rotation.x = 0.38;
    registerClick(awningSlope);
    bayGroup.add(awningSlope);

    bGroup.add(bayGroup);
  });

  // 3. STRIPED ENTRANCE CANOPY TRIM & WARM BRASS LANTERN SCONCES
  const doorAwning = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.22, 2.15), stripedAwningMat);
  doorAwning.position.set(0, 6.02, frontZ + 0.88 * b.frontDir);
  registerClick(doorAwning);
  bGroup.add(doorAwning);

  [-2.85, 2.85].forEach((lx) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.38), goldBrassMat);
    bracket.position.set(lx, 4.1, frontZ + 0.18 * b.frontDir);
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.15, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
    );
    lantern.position.set(lx, 4.15, frontZ + 0.36 * b.frontDir);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), primaryMat);
    cap.position.set(lx, 4.44, frontZ + 0.36 * b.frontDir);
    bGroup.add(bracket, lantern, cap);
  });

  // 4. OUTDOOR SIDEWALK DISPLAY CART (LEFT) & CHALKBOARD A-FRAME SIGN (RIGHT)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-4.55, 0.42, frontZ + 1.25 * b.frontDir);
  const cartTray = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.35, 1.08), walnutMat);
  cartTray.position.y = 0.65;
  registerClick(cartTray);
  cartGroup.add(cartTray);
  [-0.92, 0.92].forEach((cx) => {
    [-0.4, 0.4].forEach((cz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.48, 8), walnutMat);
      post.position.set(cx, 0.74, cz);
      cartGroup.add(post);
    });
  });
  const cartRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.2), stripedAwningMat);
  cartRoof.position.y = 1.5;
  cartGroup.add(cartRoof);

  if (isEraBoutique) {
    const sidewalkBag = buildBoutiqueBackpackProp3D(0xd97706, 0xfef08a);
    sidewalkBag.scale.setScalar(0.85);
    sidewalkBag.position.set(-0.68, 0.84, 0);
    const sidewalkBike = buildBoutiqueBikeProp3D(0x10b981);
    sidewalkBike.scale.setScalar(0.9);
    sidewalkBike.position.set(0.02, 0.84, 0);
    const sidewalkPet = buildBoutiquePetProp3D(0xf59e0b, 0xdb2777);
    sidewalkPet.scale.setScalar(0.9);
    sidewalkPet.position.set(0.7, 0.84, 0);
    cartGroup.add(sidewalkBag, sidewalkBike, sidewalkPet);
  } else {
    [-0.6, 0, 0.6].forEach((px, pIdx) => {
      const sampleItem = cfg.items[pIdx % cfg.items.length];
      if (sampleItem) {
        const prop = sculptTownShopObject3D(sampleItem.id, sampleItem.accentColor);
        prop.scale.setScalar(0.82);
        prop.position.set(px, 0.84, 0);
        cartGroup.add(prop);
      }
    });
  }
  bGroup.add(cartGroup);

  const aFrameGroup = new THREE.Group();
  aFrameGroup.position.set(4.45, 0.42, frontZ + 1.28 * b.frontDir);
  aFrameGroup.rotation.y = b.frontDir === -1 ? Math.PI + 0.22 : -0.22;
  const chalkTex = createShopAFrameChalkTexture(cfg);
  const boardFront = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.48, 0.08),
    [
      walnutMat,
      walnutMat,
      walnutMat,
      walnutMat,
      new THREE.MeshBasicMaterial({ map: chalkTex }),
      new THREE.MeshBasicMaterial({ map: chalkTex })
    ]
  );
  boardFront.position.set(0, 0.75, 0.18);
  boardFront.rotation.x = -0.18;
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.48, 0.08), walnutMat);
  boardBack.position.set(0, 0.75, -0.18);
  boardBack.rotation.x = 0.18;
  registerClick(boardFront);
  aFrameGroup.add(boardFront, boardBack);
  bGroup.add(aFrameGroup);

  // Decorative accent band along upper cornice
  if (!isBackSide) {
    const accentRib = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.56, 0.22, b.d + 1.56), secondaryMat);
    accentRib.position.y = b.h + 0.62;
    bGroup.add(accentRib);
  }
}

// ============================================================================
// INTERIOR BUILDER FOR ALL 14 NEW ERA TOWN SHOPS
// (BESPOKE BOUTIQUE ARCHITECTURAL INTERIORS + HIGH-CONTRAST SHELVES +
//  SHOP-SPECIFIC 3D ZONES + 20 CLICKABLE 3D VOCABULARY OBJECTS)
// ============================================================================
function createShopFloatingBadgeTexture(word: string, isFound: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 140;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = isFound ? '#064e3b' : '#1e293b';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 120, 26);
  ctx.fill();

  ctx.strokeStyle = isFound ? '#34d399' : '#fbbf24';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 120, 26);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${isFound ? '✅ ' : ''}${word.toUpperCase()}`, 256, 70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const VENUE_BAY_HEADERS: Record<
  string,
  Array<{ title: string; subtitle: string }>
> = {
  town_cafe: [
    { title: '☕ ESPRESSO & LATTE BAR', subtitle: 'Espresso $3 • Latte $4 • Cappuccino $4 • Mocha $5' },
    { title: '🥐 FRESH PASTRIES & CAKES', subtitle: 'Butter Croissant $3 • Muffin $3 • Cheesecake $5' },
    { title: '🍵 ARTISAN TEAS & MATCHA', subtitle: 'Earl Grey $3 • Iced Matcha $4 • Jasmine Green $3' },
    { title: '🫘 ROASTERY & COLD BREW', subtitle: 'Arabica Beans • Pour-Over $4 • Vanilla Cold Brew $4' },
    { title: '🍰 DESSERT & TART CASE', subtitle: 'Berry Tart $4 • Macarons $4 • Tiramisu Slice $5' },
    { title: '🥤 SMOOTHIES & FRAPPES', subtitle: 'Caramel Frappe $5 • Berry Smoothie $5 • Hot Cocoa $4' }
  ],
  town_bakery: [
    { title: '🥐 ARTISAN BOULANGERIE', subtitle: 'French Baguette $3 • Sourdough Loaf $5 • Brioche $4' },
    { title: '🎂 PATISSERIE & CAKES', subtitle: 'Strawberry Gateau $6 • Eclair $4 • Cream Puff $3' },
    { title: '🥨 WARM CROISSANTS & ROLLS', subtitle: 'Almond Croissant $4 • Cinnamon Roll $4 • Pretzel $3' },
    { title: '🥧 SWEET TARTS & PIES', subtitle: 'Apple Pie $5 • Lemon Meringue Tart $4 • Berry Danish $4' },
    { title: '🍪 COOKIES & MACARONS', subtitle: 'Parisian Macarons $5 • Chocolate Chip $2 • Biscotti $3' },
    { title: '🍞 HEARTH OVEN SPECIALS', subtitle: 'Whole Wheat $4 • Rosemary Focaccia $5 • Bagels $3' }
  ],
  town_restaurant: [
    { title: "🍽️ CHEF'S TASTING PASS", subtitle: 'Roast Steak $14 • Grilled Salmon $13 • Risotto $11' },
    { title: '🍝 ARTISAN PASTA & SOUP', subtitle: 'Truffle Pasta $12 • Lobster Bisque $9 • Lasagna $12' },
    { title: '🥗 GOURMET SALAD & STARTERS', subtitle: 'Caesar Salad $8 • Bruschetta $7 • Caprese $8' },
    { title: '🥩 WOOD-FIRED GRILL STATION', subtitle: 'Prime Ribeye $16 • Roast Chicken $12 • Lamb Chops $15' },
    { title: '🍮 DESSERT & ESPRESSO BAR', subtitle: 'Crème Brûlée $7 • Molten Lava Cake $8 • Gelato $6' },
    { title: '🍷 SOMMELIER & BEVERAGES', subtitle: 'Sparkling Water $4 • Mocktails $6 • Fresh Juice $5' }
  ],
  town_ice_cream_shop: [
    { title: '🍦 GELATO & SORBET FREEZER', subtitle: 'Strawberry • Pistachio • Mango • Belgian Chocolate' },
    { title: '🍨 SUNDAE & TOPPING BAR', subtitle: 'Hot Fudge Sundae $5 • Banana Split $6 • Sprinkles' },
    { title: '🧇 CRISPY WAFFLE CONES', subtitle: 'Fresh Waffle Cone $4 • Sugar Cone $3 • Waffle Bowl $5' },
    { title: '🥤 CREAMY MILKSHAKE BAR', subtitle: 'Vanilla Bean Shake $5 • Oreo Float $5 • Berry Shake $5' },
    { title: '🍧 FROZEN YOGURT & POPS', subtitle: 'Rainbow Fruit Pop $3 • Berry Parfait $5 • Sorbet $4' },
    { title: '🍒 PARLOR SPECIALS', subtitle: 'Triple Scoop Boat $6 • Caramel Swirl $4 • Mint Chip $4' }
  ],
  town_supermarket: [
    { title: '🥬 AISLE 1 • FRESH PRODUCE', subtitle: 'Organic Apples • Bananas • Tomatoes • Crisp Lettuce' },
    { title: '🥛 AISLE 2 • DAIRY & EGGS', subtitle: 'Fresh Milk • Cheddar Cheese • Greek Yogurt • Butter' },
    { title: '🍞 AISLE 3 • BAKERY & GRAINS', subtitle: 'Sliced Bread • Breakfast Cereal • Pasta • Rice' },
    { title: '🧃 AISLE 4 • JUICE & DRINKS', subtitle: 'Orange Juice • Mineral Water • Sparkling Soda' },
    { title: '🥫 AISLE 5 • PANTRY STAPLES', subtitle: 'Olive Oil • Honey • Tomato Sauce • Jam & Peanut Butter' },
    { title: '🛒 AISLE 6 • DAILY ESSENTIALS', subtitle: 'Reusable Eco Bags • Snacks • Kitchen Supplies' }
  ],
  town_clothing_store: [
    { title: '👗 NEW SEASON RUNWAY', subtitle: 'Designer Dresses • Silk Blouses • Tailored Blazers' },
    { title: '🧥 OUTERWEAR & DENIM', subtitle: 'Denim Jackets • Trench Coats • Classic Jeans' },
    { title: '👟 FOOTWEAR & SNEAKERS', subtitle: 'Leather Boots • Running Sneakers • Dress Shoes' },
    { title: '👜 HANDBAGS & TOTES', subtitle: 'Crossbody Bags • Leather Satchels • Travel Backpacks' },
    { title: '🧣 DESIGNER ACCESSORIES', subtitle: 'Cashmere Scarves • Sunglasses • Leather Belts' },
    { title: '🎩 HATS & KNITWEAR', subtitle: 'Wool Sweaters • Cardigans • Fedoras & Caps' }
  ],
  town_toy_shop: [
    { title: '🧸 PLUSH & TEDDY BEARS', subtitle: 'Cuddly Teddy Bears • Plush Bunnies • Puppet Theater' },
    { title: '🎲 BOARD GAMES & PUZZLES', subtitle: 'Jigsaw Puzzles • Chess Sets • Family Board Games' },
    { title: '🚂 TRAINS & RC VEHICLES', subtitle: 'Wooden Express Trains • RC Race Cars • Toy Planes' },
    { title: '🧱 BUILDING BLOCKS & ROBOTS', subtitle: 'Color Brick Sets • Coding Robots • Action Figures' },
    { title: '🪁 OUTDOOR & SCIENCE TOYS', subtitle: 'Rainbow Kites • Yo-Yos • Kaleidoscopes & Magnets' },
    { title: '🎨 CREATIVE PLAY STAGE', subtitle: 'Dollhouses • Musical Xylophones • Marble Runs' }
  ],
  town_gift_shop: [
    { title: '🎁 CELEBRATION GIFT CURIO', subtitle: 'Luxury Gift Boxes • Crystal Keepsakes • Music Boxes' },
    { title: '💌 GREETING CARDS & NOTES', subtitle: 'Birthday Cards • Thank You Notes • Wax Seal Kits' },
    { title: '🔮 SNOWGLOBES & COLLECTIBLES', subtitle: 'Musical Snowglobes • Ceramic Figurines • Frames' },
    { title: '🎀 RIBBON & WRAPPING BAR', subtitle: 'Satin Ribbons • Gold Foil Paper • Gift Baskets' },
    { title: '🕯️ AROMATIC CANDLES & DECOR', subtitle: 'Scented Soy Candles • Reed Diffusers • Lanterns' },
    { title: '🎈 PARTY & SOUVENIR BOUTIQUE', subtitle: 'Foil Balloons • Confetti Poppers • Campus Souvenirs' }
  ],
  town_pet_shop: [
    { title: '🐠 CORAL REEF AQUARIUM BAY', subtitle: 'Tropical Fish Tanks • Coral Decor • Aquarium Filters' },
    { title: '🐶 PUPPY & DOG CARE CORNER', subtitle: 'Cozy Dog Beds • Leather Leashes • Chew Toys & Bowls' },
    { title: '🐱 KITTEN & CAT PLAY ZONE', subtitle: 'Cat Scratching Trees • Feather Wands • Cozy Carriers' },
    { title: '🦜 BIRDS & SMALL PET HABITAT', subtitle: 'Parrot Perches • Hamster Wheels • Wooden Hutches' },
    { title: '🦴 GOURMET PET TREATS & FOOD', subtitle: 'Organic Kibble • Salmon Treats • Vitamin Chews' },
    { title: '🛁 PET GROOMING & SPA BAR', subtitle: 'Gentle Brushes • Pet Shampoo • Bowtie Collars' }
  ],
  town_flower_shop: [
    { title: '💐 FRESH CUT BOUQUET BAR', subtitle: 'Long-Stem Roses • Sunflowers • Spring Tulips' },
    { title: '🌺 ORCHIDS & EXOTIC BLOOMS', subtitle: 'Phalaenopsis Orchids • Lilies • Hydrangeas' },
    { title: '🪴 BONSAI & SUCCULENT GARDEN', subtitle: 'Zen Bonsai Trees • Jade Succulents • Terrariums' },
    { title: '🏺 TERRACOTTA & CERAMIC POTS', subtitle: 'Hand-Painted Planters • Hanging Baskets • Vases' },
    { title: '🌿 BOTANICAL SEEDS & HERBS', subtitle: 'Lavender Bundles • Mint & Basil • Flower Bulbs' },
    { title: '🚿 GARDEN TOOLS & FLORAL CARE', subtitle: 'Brass Watering Cans • Pruning Shears • Plant Mist' }
  ],
  town_pharmacy: [
    { title: '💊 PRESCRIPTION & RX COUNTER', subtitle: 'Pharmacist Consultation • Daily Prescriptions' },
    { title: '🩹 FIRST AID & BANDAGES', subtitle: 'First Aid Kits • Sterile Gauze • Antiseptic Care' },
    { title: '🍊 VITAMINS & WELLNESS', subtitle: 'Vitamin C • Multivitamins • Herbal Supplements' },
    { title: '🩺 MEDICAL DIAGNOSTICS', subtitle: 'Digital Thermometers • Blood Pressure Monitors' },
    { title: '🧴 DERMATOLOGY & SKINCARE', subtitle: 'Soothing Lotions • SPF Sunscreen • Hand Sanitizer' },
    { title: '🦷 DENTAL & EYE CARE AISLE', subtitle: 'Eye Drops • Oral Care • Protective Masks' }
  ],
  town_post_office: [
    { title: '📦 PARCEL & PACKAGE DISPATCH', subtitle: 'Express Shipping Boxes • Padded Mailers • Scales' },
    { title: '✉️ STAMPS & AIRMAIL COUNTER', subtitle: 'Commemorative Stamps • International Airmail' },
    { title: '🔑 BRASS P.O. BOX LOCKERS', subtitle: 'Private Mailboxes • Registered Letters • Keys' },
    { title: '🚚 EXPRESS COURIER LOGISTICS', subtitle: 'Tracking Labels • Priority Envelopes • Sealing Tape' },
    { title: '📮 POSTCARDS & STATIONERY', subtitle: 'Campus Postcards • Fountain Pens • Sealing Wax' },
    { title: '🌐 GLOBAL MAIL SORTING BAY', subtitle: 'Customs Declarations • Air Freight • Money Orders' }
  ],
  town_cinema: [
    { title: '🍿 POPCORN & CONCESSION BAR', subtitle: 'Buttered Popcorn $5 • Nachos $6 • Pretzel Bites $5' },
    { title: '🎬 PREMIERE POSTER GALLERY', subtitle: 'Now Showing: Galaxy Odyssey • Ocean Quest 3D' },
    { title: '🥤 FOUNTAIN DRINKS & SWEETS', subtitle: 'Large Soda $4 • Frozen Slushie $5 • Cinema Candy $4' },
    { title: '🎟️ VIP BOX OFFICE & IMAX 3D', subtitle: '3D Glasses • VIP Recliner Tickets • Film Reels' },
    { title: '🏆 FILM MEMORABILIA LOUNGE', subtitle: 'Director Clapperboards • Golden Awards • Cameras' },
    { title: '📽️ STUDIO PROJECTION ARCHIVE', subtitle: 'Classic Cinema Posters • Soundtracks • Spotlights' }
  ],
  town_bank: [
    { title: '🏦 TELLER WINDOWS 1 & 2', subtitle: 'Deposits • Withdrawals • Era Dollar Accounts' },
    { title: '💱 FOREIGN EXCHANGE & GOLD', subtitle: 'Currency Exchange • Gold Bullion • Treasury Bonds' },
    { title: '🔐 SAFE DEPOSIT & VAULT BAY', subtitle: 'Private Vault Boxes • Security Ledger • Cold Storage' },
    { title: '💳 CARDS & DIGITAL BANKING', subtitle: 'Debit Cards • Smart Wallet • Instant Transfers' },
    { title: '📈 SAVINGS & STUDENT LOANS', subtitle: 'Scholarship Accounts • Interest Calculator • Grants' },
    { title: '🛡️ EXECUTIVE TREASURY DESK', subtitle: 'Certified Checks • Account Statements • Advisory' }
  ]
};

function createShelfDepartmentPlaqueTexture(
  title: string,
  bgHex: string,
  subtitle?: string,
  isChalkboardMenu = false
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 148;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = isChalkboardMenu ? '#18181b' : bgHex;
  ctx.fillRect(0, 0, 640, 148);

  ctx.strokeStyle = isChalkboardMenu ? '#d97706' : '#fbbf24';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 624, 132);

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 608, 116);

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 320, subtitle ? 52 : 74);

  if (subtitle) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, 320, 102);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCommercialEspressoMachine3D(
  chromeMat: THREE.Material,
  brassMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const mac = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 0.58), chromeMat);
  body.position.y = 0.28;
  const sideAccent = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.46), accentMat);
  sideAccent.position.y = 0.28;
  const cupRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.52), brassMat);
  cupRail.position.y = 0.58;
  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.26), chromeMat);
  dripTray.position.set(0, 0.04, 0.32);

  // Twin group heads & portafilter handles
  [-0.28, 0.28].forEach((gx) => {
    const groupHead = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.12, 14), brassMat);
    groupHead.position.set(gx, 0.34, 0.31);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.28, 10), accentMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(gx, 0.31, 0.46);
    mac.add(groupHead, handle);
  });

  // Steam wands & pressure gauge
  [-0.48, 0.48].forEach((sx) => {
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), chromeMat);
    wand.position.set(sx, 0.24, 0.36);
    wand.rotation.z = sx < 0 ? -0.25 : 0.25;
    mac.add(wand);
  });

  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), brassMat);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.42, 0.3);

  // Stacked white porcelain espresso cups on top warmer
  const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  [-0.36, -0.12, 0.12, 0.36].forEach((cx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.11, 12), cupMat);
    cup.position.set(cx, 0.66, 0);
    mac.add(cup);
  });

  mac.add(body, sideAccent, cupRail, dripTray, gauge);
  return mac;
}

function buildShopSpecificInteriorDecor(
  buildingId: string,
  cfg: EraTownShopConfig,
  interiorGroup: THREE.Group,
  addInteriorCollider: (minX: number, maxX: number, minZ: number, maxZ: number) => void,
  clickableBoardMeshes: THREE.Object3D[]
) {
  const decorGroup = new THREE.Group();
  const primaryMat = new THREE.MeshStandardMaterial({ color: cfg.primaryColor, roughness: 0.42 });
  const secondaryMat = new THREE.MeshStandardMaterial({ color: cfg.secondaryColor, roughness: 0.45 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.55 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.82 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 0.28 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34
  });

  // 1. Center Aisle Medallion Rug with Shop Color Framing
  const rugGroup = new THREE.Group();
  const outerRug = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 0.025, 32),
    new THREE.MeshStandardMaterial({ color: cfg.secondaryColor, roughness: 0.82 })
  );
  outerRug.position.set(0, 0.015, 0);
  const innerRug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.75, 0.032, 32),
    new THREE.MeshStandardMaterial({ color: cfg.primaryColor, roughness: 0.85 })
  );
  innerRug.position.set(0, 0.02, 0);
  const centerStar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 0.038, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 })
  );
  centerStar.position.set(0, 0.024, 0);
  rugGroup.add(outerRug, innerRug, centerStar);
  decorGroup.add(rugGroup);

  // 2. Overhead Striped Canopy Valance above the Staff Counter (except Cinema which has Giant Screen)
  if (buildingId !== 'town_cinema') {
    const canopyMat = new THREE.MeshStandardMaterial({
      map: createShopStripedAwningTexture(cfg.awningStripeA, cfg.awningStripeB),
      roughness: 0.48
    });
    const counterCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 2.1), canopyMat);
    counterCanopy.position.set(0, 3.65, -10.35);
    counterCanopy.rotation.x = 0.28;
    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(6.48, 0.1, 0.12), brassMat);
    canopyTrim.position.set(0, 3.36, -9.34);
    decorGroup.add(counterCanopy, canopyTrim);
  }

  // 3. Shop-Specific Signature Architectural Zones & Entrance/North-Wall Landmarks
  if (buildingId === 'town_cafe') {
    // Back-Wall Roasted Coffee Bean Silos & Illuminated Espresso Menu Board behind Barista Liam
    const roasterWall = new THREE.Group();
    roasterWall.position.set(0, 0, -12.75);
    [-1.65, 1.65].forEach((sx) => {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.65, 18), brassMat);
      silo.position.set(sx, 2.25, 0.15);
      const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 16), glassMat);
      glassCyl.position.set(sx, 2.25, 0.2);
      const beans = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.75, 16),
        new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.7 })
      );
      beans.position.set(sx, 2.08, 0.2);
      roasterWall.add(silo, glassCyl, beans);
    });
    decorGroup.add(roasterWall);

    // 2 Front-Window Parisian Bistro Lounge Nooks + Chrome Pastry Warmers near Entrance
    [-10.2, 10.2].forEach((bx) => {
      const bistro = new THREE.Group();
      bistro.position.set(bx, 0, 10.2);
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.09, 24), marbleMat);
      tableTop.position.y = 0.86;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.035, 10, 24), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.86;
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.38, 0.84, 14), brassMat);
      ped.position.y = 0.42;
      bistro.add(tableTop, rim, ped);
      [-1.32, 1.32].forEach((cx) => {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 16), primaryMat);
        seat.position.set(cx, 0.52, 0);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.5, 10), walnutMat);
        leg.position.set(cx, 0.25, 0);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.58, 0.54), walnutMat);
        back.position.set(cx + (cx > 0 ? 0.28 : -0.28), 0.82, 0);
        bistro.add(seat, leg, back);
      });
      decorGroup.add(bistro);
      addInteriorCollider(bx - 1.8, bx + 1.8, 9.0, 11.4);
    });
  } else if (buildingId === 'town_bakery') {
    // Glowing Artisan Brick Bread Oven behind Chef Pierre + Glass Pastry Display Cases
    const ovenGroup = new THREE.Group();
    ovenGroup.position.set(0, 0, -12.65);
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
    const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 1.1), brickMat);
    ovenBody.position.y = 1.6;
    const ovenHearth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 1.16, 16, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xf97316, emissiveIntensity: 0.9 })
    );
    ovenHearth.rotation.x = Math.PI / 2;
    ovenHearth.position.set(0, 1.35, 0.04);
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.06), oakMat);
    paddle.position.set(1.65, 1.4, 0.58);
    paddle.rotation.z = -0.15;
    ovenGroup.add(ovenBody, ovenHearth, paddle);
    decorGroup.add(ovenGroup);

    [-10.2, 10.2].forEach((px, idx) => {
      const pastryCase = new THREE.Group();
      pastryCase.position.set(px, 0, 10.4);
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.3), walnutMat);
      base.position.y = 0.45;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.85, 1.2), glassMat);
      glass.position.y = 1.32;
      const topFrame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.08, 1.34), brassMat);
      topFrame.position.y = 1.76;
      [-0.9, 0, 0.9].forEach((tx, tIdx) => {
        const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 16), brassMat);
        tray.position.set(tx, 0.96, 0);
        const pastry = sculptTownShopObject3D(
          cfg.items[(idx * 3 + tIdx) % cfg.items.length].id,
          cfg.primaryColor
        );
        pastry.scale.setScalar(0.75);
        pastry.position.set(tx, 1.0, 0);
        pastryCase.add(tray, pastry);
      });
      pastryCase.add(base, glass, topFrame);
      decorGroup.add(pastryCase);
      addInteriorCollider(px - 1.7, px + 1.7, 9.6, 11.2);
    });
  } else if (buildingId === 'town_supermarket') {
    [-10.4, 10.4].forEach((cx) => {
      const cartBay = new THREE.Group();
      cartBay.position.set(cx, 0, 10.5);
      for (let k = 0; k < 2; k++) {
        const cart = new THREE.Group();
        cart.position.set((k - 0.5) * 1.45, 0, 0);
        const basket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 1.25), chromeMat);
        basket.position.y = 0.78;
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 10), primaryMat);
        handle.rotation.z = Math.PI / 2;
        handle.position.set(0, 1.15, -0.65);
        cart.add(basket, handle);
        cartBay.add(cart);
      }
      decorGroup.add(cartBay);
      addInteriorCollider(cx - 1.6, cx + 1.6, 9.6, 11.4);
    });
  } else if (buildingId === 'town_toy_shop') {
    [-10.5, 10.5].forEach((tx, idx) => {
      const tower = new THREE.Group();
      tower.position.set(tx, 0, 10.4);
      const colors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981];
      for (let b = 0; b < 3; b++) {
        const sz = 1.05 - b * 0.16;
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(sz, sz, sz),
          new THREE.MeshStandardMaterial({ color: colors[(idx * 2 + b) % colors.length], roughness: 0.35 })
        );
        cube.position.y = b * 0.92 + sz / 2;
        cube.rotation.y = b * 0.35;
        tower.add(cube);
      }
      decorGroup.add(tower);
      addInteriorCollider(tx - 0.9, tx + 0.9, 9.5, 11.3);
    });
  } else if (buildingId === 'town_gift_shop') {
    [-10.4, 10.4].forEach((gx) => {
      const col = new THREE.Group();
      col.position.set(gx, 0, 10.4);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.16, 16), brassMat);
      stand.position.y = 0.08;
      col.add(stand);
      const bColors = [0xf43f5e, 0xfbbf24, 0xa855f7, 0x38bdf8, 0x10b981];
      for (let h = 0; h < 6; h++) {
        for (let a = 0; a < 3; a++) {
          const ang = (a / 3) * Math.PI * 2 + h * 0.5;
          const bal = new THREE.Mesh(
            new THREE.SphereGeometry(0.32, 14, 14),
            new THREE.MeshStandardMaterial({ color: bColors[(h + a) % bColors.length], roughness: 0.25 })
          );
          bal.position.set(Math.cos(ang) * 0.26, 0.5 + h * 0.48, Math.sin(ang) * 0.26);
          col.add(bal);
        }
      }
      decorGroup.add(col);
      addInteriorCollider(gx - 0.8, gx + 0.8, 9.6, 11.2);
    });
  } else if (buildingId === 'town_clothing_store') {
    [-10.4, 10.4].forEach((mx, idx) => {
      const podium = new THREE.Group();
      podium.position.set(mx, 0, 10.3);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.28, 24), walnutMat);
      base.position.y = 0.14;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 24), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.28;
      const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 10), chromeMat);
      standPole.position.y = 0.95;
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.24, 0.95, 16),
        idx === 0 ? primaryMat : secondaryMat
      );
      torso.position.y = 1.65;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 12), brassMat);
      neck.position.y = 2.22;
      podium.add(base, rim, standPole, torso, neck);
      decorGroup.add(podium);
      addInteriorCollider(mx - 1.25, mx + 1.25, 9.1, 11.5);
    });
  } else if (buildingId === 'town_pet_shop') {
    [-10.2, 10.2].forEach((px, idx) => {
      const tankGroup = new THREE.Group();
      tankGroup.position.set(px, 0, 10.3);
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 1.2), walnutMat);
      cabinet.position.y = 0.475;
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 1.1, 1.05),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? 0x0ea5e9 : 0x10b981,
          emissive: idx === 0 ? 0x0284c7 : 0x059669,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.65
        })
      );
      water.position.y = 1.5;
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.18, 1.24), primaryMat);
      hood.position.y = 2.14;
      tankGroup.add(cabinet, water, hood);
      decorGroup.add(tankGroup);
      addInteriorCollider(px - 1.55, px + 1.55, 9.5, 11.2);
    });
  } else if (buildingId === 'town_flower_shop') {
    [-10.2, 10.2].forEach((fx) => {
      const stand = new THREE.Group();
      stand.position.set(fx, 0, 10.3);
      for (let t = 0; t < 3; t++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35 + t * 0.35, 0.45), oakMat);
        step.position.set(0, (0.35 + t * 0.35) / 2, (t - 1) * 0.45);
        stand.add(step);
        [-0.85, 0, 0.85].forEach((bx, bIdx) => {
          const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.36, 12), chromeMat);
          bucket.position.set(bx, 0.35 + t * 0.35 + 0.18, (t - 1) * 0.45);
          const bloom = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.26, 1),
            new THREE.MeshStandardMaterial({
              color: [0xf43f5e, 0xfacc15, 0xa855f7][(t + bIdx) % 3],
              roughness: 0.4
            })
          );
          bloom.position.set(bx, 0.35 + t * 0.35 + 0.45, (t - 1) * 0.45);
          stand.add(bucket, bloom);
        });
      }
      decorGroup.add(stand);
      addInteriorCollider(fx - 1.5, fx + 1.5, 9.4, 11.2);
    });
  } else if (buildingId === 'town_ice_cream_shop') {
    [-10.2, 10.2].forEach((ix) => {
      const freezer = new THREE.Group();
      freezer.position.set(ix, 0, 10.3);
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.95, 1.3), primaryMat);
      base.position.y = 0.475;
      const sneezeGuard = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 1.2), glassMat);
      sneezeGuard.position.y = 1.28;
      const flavorColors = [0xf472b6, 0xfef08a, 0x6ee7b7, 0x38bdf8, 0xc084fc, 0xfb923c];
      [-1.0, -0.35, 0.35, 1.0].forEach((gx, gIdx) => {
        const scoop = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 14, 14),
          new THREE.MeshStandardMaterial({ color: flavorColors[gIdx % flavorColors.length], roughness: 0.3 })
        );
        scoop.position.set(gx, 1.02, 0);
        freezer.add(scoop);
      });
      freezer.add(base, sneezeGuard);
      decorGroup.add(freezer);
      addInteriorCollider(ix - 1.7, ix + 1.7, 9.5, 11.2);
    });
  } else if (buildingId === 'town_restaurant') {
    [-10.2, 10.2].forEach((rx) => {
      const dining = new THREE.Group();
      dining.position.set(rx, 0, 10.2);
      const cloth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.18, 0.14, 20),
        new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.6 })
      );
      cloth.position.y = 0.86;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.4, 0.84, 12), walnutMat);
      leg.position.y = 0.42;
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.08, 0.28, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.8 })
      );
      lamp.position.y = 1.06;
      dining.add(cloth, leg, lamp);
      [-1.35, 1.35].forEach((cx) => {
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.55), primaryMat);
        chair.position.set(cx, 0.25, 0);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.55), walnutMat);
        back.position.set(cx + (cx > 0 ? 0.25 : -0.25), 0.5, 0);
        dining.add(chair, back);
      });
      decorGroup.add(dining);
      addInteriorCollider(rx - 1.8, rx + 1.8, 9.0, 11.4);
    });
  } else if (buildingId === 'town_pharmacy') {
    [-10.2, 10.2].forEach((px) => {
      const crossUnit = new THREE.Group();
      crossUnit.position.set(px, 0, 10.3);
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.1), chromeMat);
      kiosk.position.y = 0.55;
      const greenGlow = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 0.75
      });
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.96, 0.18), greenGlow);
      vBar.position.set(0, 1.75, 0);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.18), greenGlow);
      hBar.position.set(0, 1.75, 0);
      crossUnit.add(kiosk, vBar, hBar);
      decorGroup.add(crossUnit);
      addInteriorCollider(px - 1.3, px + 1.3, 9.5, 11.2);
    });
  } else if (buildingId === 'town_post_office') {
    [-10.4, 10.4].forEach((px) => {
      const postUnit = new THREE.Group();
      postUnit.position.set(px, 0, 10.3);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.52, 1.65, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
      );
      pillar.position.y = 0.825;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.16, 16), brassMat);
      cap.position.y = 1.72;
      postUnit.add(pillar, cap);
      decorGroup.add(postUnit);
      addInteriorCollider(px - 0.8, px + 0.8, 9.5, 11.1);
    });
  } else if (buildingId === 'town_cinema') {
    // Giant Glowing Widescreen Cinema Projection Screen on the North Wall + Velvet Stage Curtains
    const screenGroup = new THREE.Group();
    screenGroup.position.set(0, 4.9, -13.15);
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, 4.3, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(10.45, 4.5, 0.18), brassMat);
    goldBorder.position.z = -0.04;

    const movieCanvas = document.createElement('canvas');
    movieCanvas.width = 768;
    movieCanvas.height = 320;
    const mctx = movieCanvas.getContext('2d')!;
    const grad = mctx.createLinearGradient(0, 0, 768, 320);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e1b4b');
    grad.addColorStop(1, '#31102f');
    mctx.fillStyle = grad;
    mctx.fillRect(0, 0, 768, 320);
    // Widescreen letterbox & glowing horizon
    mctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
    mctx.beginPath();
    mctx.arc(384, 175, 115, 0, Math.PI * 2);
    mctx.fill();
    mctx.fillStyle = '#fbbf24';
    mctx.font = '900 26px "Plus Jakarta Sans", system-ui, sans-serif';
    mctx.textAlign = 'center';
    mctx.fillText('🎬 NOW SHOWING IN IMAX 3D', 384, 92);
    mctx.fillStyle = '#ffffff';
    mctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
    mctx.fillText('ERA CINEMA PREMIERE', 384, 165);
    mctx.fillStyle = '#38bdf8';
    mctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    mctx.fillText('DOLBY SURROUND • VIP RECLINER AUDITORIUM', 384, 228);
    const movieTex = new THREE.CanvasTexture(movieCanvas);
    movieTex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.7, 3.85),
      new THREE.MeshBasicMaterial({ map: movieTex })
    );
    screenMesh.position.z = 0.14;

    // Crimson velvet theater curtains flanking the screen
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 });
    [-4.85, 4.85].forEach((cx) => {
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 4.4, 16), curtainMat);
      drape.position.set(cx, 0, 0.18);
      screenGroup.add(drape);
    });
    screenGroup.add(goldBorder, outerFrame, screenMesh);
    decorGroup.add(screenGroup);

    // Back-Row Velvet Cinema Auditorium Seats near Entrance
    [-10.2, 10.2].forEach((cx) => {
      const row = new THREE.Group();
      row.position.set(cx, 0, 10.3);
      [-0.95, 0, 0.95].forEach((sx) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.65), primaryMat);
        seat.position.set(sx, 0.25, 0);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.16), primaryMat);
        back.position.set(sx, 0.55, 0.28);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.65), brassMat);
        arm.position.set(sx + 0.38, 0.35, 0);
        row.add(seat, back, arm);
      });
      decorGroup.add(row);
      addInteriorCollider(cx - 1.6, cx + 1.6, 9.6, 11.1);
    });
  } else if (buildingId === 'town_bank') {
    // Giant Circular Steel Bank Vault Door behind Counter & Twin Gold ATM Kiosks (clickable to open ERA Bank & Wallet)
    const vaultGroup = new THREE.Group();
    vaultGroup.position.set(0, 2.1, -13.1);
    const outerVault = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.28, 28), chromeMat);
    outerVault.rotation.x = Math.PI / 2;
    outerVault.userData = { isEraBankTerminal: true };
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.1, 12, 28), brassMat);
    brassRing.position.z = 0.15;
    brassRing.userData = { isEraBankTerminal: true };
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.38, 16), brassMat);
    wheelHub.rotation.x = Math.PI / 2;
    wheelHub.position.z = 0.12;
    wheelHub.userData = { isEraBankTerminal: true };
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.08), brassMat);
      spoke.rotation.z = (s * Math.PI) / 4;
      spoke.position.z = 0.24;
      vaultGroup.add(spoke);
    }
    vaultGroup.add(outerVault, brassRing, wheelHub);
    decorGroup.add(vaultGroup);
    clickableBoardMeshes.push(outerVault, brassRing, wheelHub);

    [-10.4, 10.4].forEach((ax) => {
      const atm = new THREE.Group();
      atm.position.set(ax, 0, 10.3);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.95), primaryMat);
      body.position.y = 1.05;
      body.userData = { isEraBankTerminal: true };
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.65, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 })
      );
      screen.position.set(0, 1.38, -0.49);
      screen.userData = { isEraBankTerminal: true };
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 1.02), brassMat);
      goldTrim.position.y = 2.14;
      goldTrim.userData = { isEraBankTerminal: true };
      atm.add(body, screen, goldTrim);
      decorGroup.add(atm);
      clickableBoardMeshes.push(body, screen, goldTrim);
      addInteriorCollider(ax - 0.95, ax + 0.95, 9.6, 11.1);
    });
  }

  interiorGroup.add(decorGroup);
}

export function buildTownShopVocabularyInterior(params: {
  buildingId: string;
  interiorGroup: THREE.Group;
  clickableBoardMeshes: THREE.Object3D[];
  addInteriorCollider: (minX: number, maxX: number, minZ: number, maxZ: number) => void;
  addInteriorPerson: (localX: number, localZ: number, radius?: number) => void;
  staffRig: {
    root: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
  };
  createSpeechBubbleSprite: (speaker: string, text: string, isTeacher: boolean) => THREE.Sprite;
}): BookshopInteriorHandle | null {
  const cfg = ERA_TOWN_SHOPS_BY_ID[params.buildingId];
  if (!cfg) return null;

  const {
    buildingId,
    interiorGroup,
    clickableBoardMeshes,
    addInteriorCollider,
    addInteriorPerson,
    staffRig,
    createSpeechBubbleSprite
  } = params;

  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.56 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48 });
  const shopPrimaryMat = new THREE.MeshStandardMaterial({ color: cfg.primaryColor, roughness: 0.42 });
  const shopSecondaryMat = new THREE.MeshStandardMaterial({ color: cfg.secondaryColor, roughness: 0.46 });
  const goldBrassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 0.26 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const glassCaseMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.15,
    transparent: true,
    opacity: 0.32
  });

  const bayHeaders = VENUE_BAY_HEADERS[buildingId] || [
    { title: `${cfg.emoji} ${cfg.shortSign}`, subtitle: cfg.tagline }
  ];

  // ============================================================================
  // 1. VENUE-SPECIFIC WALL FIXTURES (NO LIBRARY BOOKCASES!)
  // Every bay supports lower-tier items at y=0.92 and upper-tier items at y=1.92
  // ============================================================================
  let shelfUnitCounter = 0;
  const buildOpenShopDisplayCase = (cx: number, cz: number, width: number, rotY: number) => {
    const unitIndex = shelfUnitCounter++;
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(cx, 0, cz);
    shelfGroup.rotation.y = rotY;

    const headerMeta = bayHeaders[unitIndex % bayHeaders.length];
    const isMenuVenue =
      buildingId === 'town_cafe' ||
      buildingId === 'town_bakery' ||
      buildingId === 'town_restaurant' ||
      buildingId === 'town_ice_cream_shop' ||
      buildingId === 'town_cinema';

    // Overhead Menu Board / Venue Department Signboard (y = 3.35)
    const menuTex = createShelfDepartmentPlaqueTexture(
      headerMeta.title,
      cfg.primaryColorHex,
      headerMeta.subtitle,
      buildingId === 'town_cafe' || buildingId === 'town_restaurant'
    );
    const boardW = isMenuVenue ? 5.6 : 4.8;
    const boardH = isMenuVenue ? 1.18 : 0.92;
    const boardY = isMenuVenue ? 3.38 : 3.65;
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(boardW + 0.22, boardH + 0.18, 0.12),
      buildingId === 'town_cafe' ? oakMat : goldBrassMat
    );
    boardFrame.position.set(0, boardY, -0.18);
    const boardPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(boardW, boardH),
      new THREE.MeshBasicMaterial({ map: menuTex })
    );
    boardPlane.position.set(0, boardY, -0.11);
    shelfGroup.add(boardFrame, boardPlane);

    if (
      buildingId === 'town_cafe' ||
      buildingId === 'town_bakery' ||
      buildingId === 'town_ice_cream_shop'
    ) {
      // ESPRESSO BAR / PATISSERIE / GELATO GLASS DISPLAY COUNTER
      const baseColorMat =
        buildingId === 'town_cafe'
          ? walnutMat
          : buildingId === 'town_bakery'
          ? oakMat
          : shopPrimaryMat;
      const counterBase = new THREE.Mesh(new THREE.BoxGeometry(width, 0.88, 0.96), baseColorMat);
      counterBase.position.set(0, 0.44, 0.02);
      shelfGroup.add(counterBase);

      // Decorative vertical fluted slats along the front of the counter
      for (let s = -10; s <= 10; s++) {
        const slat = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.68, 0.04),
          s % 2 === 0 ? shopPrimaryMat : shopSecondaryMat
        );
        slat.position.set(s * 0.38, 0.45, 0.51);
        shelfGroup.add(slat);
      }

      // Lower marble countertop at y = 0.92 (supports lower-tier vocab items at y = 0.96)
      const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.08, 1.02), marbleMat);
      marbleTop.position.set(0, 0.92, 0.02);
      marbleTop.receiveShadow = true;
      const brassLip = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.05, 0.05), goldBrassMat);
      brassLip.position.set(0, 0.92, 0.53);
      shelfGroup.add(marbleTop, brassLip);

      // Crystal-clear Pastry/Gelato Glass Showcase with slender brass corner posts (NO bulky bookcase dividers!)
      const glassFront = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 1.06, 0.04), glassCaseMat);
      glassFront.position.set(0, 1.46, 0.48);
      const glassBack = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 1.06, 0.04), glassCaseMat);
      glassBack.position.set(0, 1.46, -0.42);
      shelfGroup.add(glassFront, glassBack);

      [-width / 2 + 0.12, 0, width / 2 - 0.12].forEach((px) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.06, 10), goldBrassMat);
        rod.position.set(px, 1.46, 0.46);
        const backRod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.06, 10), goldBrassMat);
        backRod.position.set(px, 1.46, -0.4);
        shelfGroup.add(rod, backRod);
      });

      // Upper glass display deck at y = 1.92 (supports upper-tier vocab items at y = 1.96)
      const upperGlassDeck = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.08, 0.07, 0.92),
        marbleMat
      );
      upperGlassDeck.position.set(0, 1.92, 0.02);
      const upperBrassFrame = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.04, 0.05, 0.96),
        goldBrassMat
      );
      upperBrassFrame.position.set(0, 1.92, 0.02);
      shelfGroup.add(upperGlassDeck, upperBrassFrame);

      // Center Barista / Patisserie / Gelato equipment at local x = 0 (between item slots at x = ±2.0)
      if (buildingId === 'town_cafe') {
        if (unitIndex % 2 === 0) {
          const espressoMac = buildCommercialEspressoMachine3D(chromeMat, goldBrassMat, shopPrimaryMat);
          espressoMac.position.set(0, 0.96, 0.02);
          shelfGroup.add(espressoMac);
        } else {
          // 2-tier brass cake dome & pour-over coffee siphon bar at x = 0
          const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 18), goldBrassMat);
          standBase.position.set(0, 0.99, 0.02);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), glassCaseMat);
          dome.position.set(0, 1.02, 0.02);
          shelfGroup.add(standBase, dome);
        }
        // Warm Edison pendant lights hanging above the espresso/pastry bar
        [-2.4, 0, 2.4].forEach((lx) => {
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 8), darkSlateMat);
          cord.position.set(lx, 3.85, 0.25);
          const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 14), goldBrassMat);
          shade.position.set(lx, 3.52, 0.25);
          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 10, 10),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
          );
          bulb.position.set(lx, 3.4, 0.25);
          shelfGroup.add(cord, shade, bulb);
        });
      } else if (buildingId === 'town_ice_cream_shop') {
        // Colorful gelato scoops inside the case at x = -0.9, 0, +0.9
        const gelatoCols = [0xf472b6, 0x34d399, 0xfbbf24, 0x38bdf8, 0xc084fc];
        [-0.7, 0, 0.7].forEach((gx, gi) => {
          const tub = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.55), chromeMat);
          tub.position.set(gx, 0.98, 0.05);
          const scoop = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 12, 12),
            new THREE.MeshStandardMaterial({ color: gelatoCols[(unitIndex + gi) % gelatoCols.length], roughness: 0.3 })
          );
          scoop.position.set(gx, 1.1, 0.05);
          shelfGroup.add(tub, scoop);
        });
      } else {
        // Bakery wicker bread basket with golden baguettes at x = 0
        const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 0.28, 14), oakMat);
        basket.position.set(0, 1.1, 0.02);
        [-0.14, 0, 0.14].forEach((bx, bi) => {
          const loaf = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.08, 0.42, 6, 10),
            new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })
          );
          loaf.position.set(bx, 1.32, 0.02);
          loaf.rotation.z = (bi - 1) * 0.22;
          shelfGroup.add(loaf);
        });
        shelfGroup.add(basket);
      }
    } else if (buildingId === 'town_clothing_store') {
      // BOUTIQUE WARDROBE ALCOVE WITH CHROME GARMENT HANGING RACKS & ARCHED FULL-LENGTH MIRROR
      const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 0.92), marbleMat);
      podiumBase.position.set(0, 0.45, 0.02);
      const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.06, 0.98), goldBrassMat);
      podiumTrim.position.set(0, 0.92, 0.02);
      shelfGroup.add(podiumBase, podiumTrim);

      // Upper floating glass folded-apparel shelf at y = 1.92
      const upperShelf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.07, 0.88), marbleMat);
      upperShelf.position.set(0, 1.92, 0.02);
      const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.05, 0.92), chromeMat);
      upperTrim.position.set(0, 1.92, 0.02);
      shelfGroup.add(upperShelf, upperTrim);

      // Chrome garment rack frame & hanging clothes at y = 2.68
      const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, width - 0.4, 12), chromeMat);
      railBar.rotation.z = Math.PI / 2;
      railBar.position.set(0, 2.72, 0.02);
      shelfGroup.add(railBar);

      [-width / 2 + 0.25, -1.1, 1.1, width / 2 - 0.25].forEach((px) => {
        const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 10), chromeMat);
        upright.position.set(px, 1.82, 0.02);
        shelfGroup.add(upright);
      });

      // Colorful garments hanging from the upper chrome rail
      const garmentColors = [0xf43f5e, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7, 0xec4899];
      [-3.4, -2.8, -2.2, -1.6, 1.6, 2.2, 2.8, 3.4].forEach((gx, gi) => {
        const garment = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.56, 0.48),
          new THREE.MeshStandardMaterial({ color: garmentColors[(unitIndex + gi) % garmentColors.length], roughness: 0.5 })
        );
        garment.position.set(gx, 2.34, 0.02);
        shelfGroup.add(garment);
      });

      // Center Full-Length Boutique Dressing Mirror at local x = 0
      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.1, 0.08), goldBrassMat);
      mirrorFrame.position.set(0, 1.95, -0.32);
      const mirrorGlass = new THREE.Mesh(
        new THREE.BoxGeometry(1.28, 1.94, 0.09),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.08, metalness: 0.85 })
      );
      mirrorGlass.position.set(0, 1.95, -0.31);
      shelfGroup.add(mirrorFrame, mirrorGlass);
    } else if (buildingId === 'town_supermarket' || buildingId === 'town_pharmacy') {
      // REFRIGERATED SUPERMARKET COOLER / CLINICAL APOTHECARY GLASS CABINET
      const backGlowMat = new THREE.MeshStandardMaterial({
        color: buildingId === 'town_supermarket' ? 0xf0fdf4 : 0xecfdf5,
        emissive: buildingId === 'town_supermarket' ? 0x16a34a : 0x10b981,
        emissiveIntensity: 0.18,
        roughness: 0.4
      });
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 2.85, 0.08), backGlowMat);
      backPanel.position.set(0, 1.5, -0.38);
      const baseCooler = new THREE.Mesh(new THREE.BoxGeometry(width, 0.88, 0.94), marbleMat);
      baseCooler.position.set(0, 0.44, 0.02);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.14, 0.98), shopPrimaryMat);
      bumper.position.set(0, 0.42, 0.04);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.22, 1.04), shopPrimaryMat);
      canopy.position.set(0, 2.92, 0.04);
      shelfGroup.add(backPanel, baseCooler, bumper, canopy);

      [-width / 2 + 0.1, width / 2 - 0.1].forEach((sx) => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.96), chromeMat);
        sideWall.position.set(sx, 1.5, 0.02);
        shelfGroup.add(sideWall);
      });

      [0.92, 1.92].forEach((sy) => {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.07, 0.9), chromeMat);
        deck.position.set(0, sy, 0.02);
        const priceRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.06, 0.04), shopPrimaryMat);
        priceRail.position.set(0, sy, 0.48);
        shelfGroup.add(deck, priceRail);
      });
    } else if (buildingId === 'town_cinema') {
      // CINEMA CONCESSION & BACKLIT MOVIE POSTER LOUNGE BAY
      const velvetBack = new THREE.Mesh(
        new THREE.BoxGeometry(width, 3.1, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.75 })
      );
      velvetBack.position.set(0, 1.55, -0.38);
      const baseCounter = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 0.92), shopPrimaryMat);
      baseCounter.position.set(0, 0.45, 0.02);
      const goldDeck1 = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.07, 0.96), goldBrassMat);
      goldDeck1.position.set(0, 0.92, 0.02);
      const goldDeck2 = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.07, 0.9), goldBrassMat);
      goldDeck2.position.set(0, 1.92, 0.02);

      // Glowing Movie Poster Lightbox in center (x = 0)
      const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.85, 0.1), goldBrassMat);
      posterFrame.position.set(0, 1.95, -0.28);
      const posterGlow = new THREE.Mesh(
        new THREE.BoxGeometry(1.34, 1.68, 0.12),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: unitIndex % 2 === 0 ? 0xd97706 : 0x0284c7,
          emissiveIntensity: 0.65
        })
      );
      posterGlow.position.set(0, 1.95, -0.27);
      shelfGroup.add(velvetBack, baseCounter, goldDeck1, goldDeck2, posterFrame, posterGlow);
    } else if (buildingId === 'town_bank') {
      // MARBLE & BRASS BANK TELLER WINDOWS WITH SECURITY GLASS
      const marbleBase = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 0.94), marbleMat);
      marbleBase.position.set(0, 0.45, 0.02);
      const emeraldPanel = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.68, 0.96), shopPrimaryMat);
      emeraldPanel.position.set(0, 0.45, 0.02);
      const tellerDeck = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.08, 1.0), goldBrassMat);
      tellerDeck.position.set(0, 0.92, 0.02);
      const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.07, 0.9), marbleMat);
      upperDeck.position.set(0, 1.92, 0.02);
      const securityGlass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 1.65, 0.04), glassCaseMat);
      securityGlass.position.set(0, 1.78, 0.44);
      shelfGroup.add(marbleBase, emeraldPanel, tellerDeck, upperDeck, securityGlass);

      // Brass teller window vertical bars
      for (let b = -6; b <= 6; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 8), goldBrassMat);
        bar.position.set(b * 0.62, 1.78, 0.45);
        shelfGroup.add(bar);
      }
    } else {
      // RESTAURANT, TOY SHOP, GIFT SHOP, PET SHOP, FLOWER SHOP, POST OFFICE
      const isToy = buildingId === 'town_toy_shop';
      const isFlower = buildingId === 'town_flower_shop';
      const isPet = buildingId === 'town_pet_shop';
      const isPost = buildingId === 'town_post_office';

      const baseMat = isToy
        ? shopPrimaryMat
        : isFlower
        ? oakMat
        : isPost
        ? shopPrimaryMat
        : walnutMat;
      const baseCounter = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 0.92), baseMat);
      baseCounter.position.set(0, 0.45, 0.02);
      const lowerDeck = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.06, 0.07, 0.96),
        isFlower ? oakMat : marbleMat
      );
      lowerDeck.position.set(0, 0.92, 0.02);
      const upperDeck = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.08, 0.07, 0.9),
        isFlower ? oakMat : marbleMat
      );
      upperDeck.position.set(0, 1.92, 0.02);
      const lip1 = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.05, 0.05), goldBrassMat);
      lip1.position.set(0, 0.92, 0.48);
      const lip2 = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.05, 0.05), goldBrassMat);
      lip2.position.set(0, 1.92, 0.45);
      shelfGroup.add(baseCounter, lowerDeck, upperDeck, lip1, lip2);

      // Open architectural pillars at the outer edges only (zero bookcase cubby walls!)
      const pillarCols = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981];
      [-width / 2 + 0.16, width / 2 - 0.16].forEach((px, pi) => {
        const pilMat = isToy
          ? new THREE.MeshStandardMaterial({ color: pillarCols[(unitIndex + pi) % 4], roughness: 0.35 })
          : goldBrassMat;
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 12), pilMat);
        pil.position.set(px, 1.85, 0.36);
        shelfGroup.add(pil);
      });

      // Center signature feature at local x = 0
      if (isPet) {
        const miniTank = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.82, 0.65),
          new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x0284c7,
            emissiveIntensity: 0.45,
            transparent: true,
            opacity: 0.68
          })
        );
        miniTank.position.set(0, 1.38, 0.02);
        shelfGroup.add(miniTank);
      } else if (isFlower) {
        // Botanical garden trellis with 3D blossoms at back
        const trellis = new THREE.Mesh(
          new THREE.BoxGeometry(width - 0.4, 2.1, 0.06),
          new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
        );
        trellis.position.set(0, 1.95, -0.36);
        shelfGroup.add(trellis);
        [-2.8, -1.4, 0, 1.4, 2.8].forEach((fx, fi) => {
          const bloom = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.22, 1),
            new THREE.MeshStandardMaterial({ color: [0xf43f5e, 0xfacc15, 0xc084fc][fi % 3], roughness: 0.4 })
          );
          bloom.position.set(fx, 2.2 + (fi % 2) * 0.3, -0.3);
          shelfGroup.add(bloom);
        });
      } else if (isPost) {
        // Brass P.O. Box locker grid at local x = 0
        const poGrid = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.86, 0.45), goldBrassMat);
        poGrid.position.set(0, 1.4, -0.15);
        shelfGroup.add(poGrid);
      }
    }

    interiorGroup.add(shelfGroup);
  };

  buildOpenShopDisplayCase(-9.6, -12.85, 8.6, 0);
  buildOpenShopDisplayCase(9.6, -12.85, 8.6, 0);
  addInteriorCollider(-14.2, -5.1, -13.6, -12.15);
  addInteriorCollider(5.1, 14.2, -13.6, -12.15);

  [-5.4, 4.4].forEach((sz) => {
    buildOpenShopDisplayCase(-14.75, sz, 8.6, Math.PI / 2);
    buildOpenShopDisplayCase(14.75, sz, 8.6, -Math.PI / 2);
    addInteriorCollider(-15.6, -14.0, sz - 4.4, sz + 4.4);
    addInteriorCollider(14.0, 15.6, sz - 4.4, sz + 4.4);
  });

  // ============================================================================
  // 2. SHOP CREST BANNER / MENU HEADER ABOVE THE STAFF COUNTER
  // ============================================================================
  if (buildingId !== 'town_cinema') {
    const crestGroup = new THREE.Group();
    crestGroup.position.set(0, 4.65, -13.35);
    const crestPlaque = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 0.22), shopPrimaryMat);
    const crestFrame = new THREE.Mesh(new THREE.BoxGeometry(7.45, 1.55, 0.16), goldBrassMat);
    crestFrame.position.z = -0.04;

    const signCanvas = document.createElement('canvas');
    signCanvas.width = 768;
    signCanvas.height = 160;
    const sctx = signCanvas.getContext('2d')!;
    sctx.fillStyle = buildingId === 'town_cafe' ? '#1c1917' : cfg.primaryColorHex;
    sctx.fillRect(0, 0, 768, 160);
    sctx.strokeStyle = '#f59e0b';
    sctx.lineWidth = 8;
    sctx.strokeRect(10, 10, 748, 140);
    sctx.fillStyle = '#fef08a';
    sctx.font = '900 44px "Plus Jakarta Sans", system-ui, sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(
      buildingId === 'town_cafe'
        ? '☕ ERA CAFÉ • ESPRESSO & PATISSERIE BAR'
        : `${cfg.emoji} ${cfg.shortSign}`,
      384,
      62
    );
    sctx.fillStyle = '#ffffff';
    sctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    sctx.fillText(cfg.tagline, 384, 115);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;

    const crestFace = new THREE.Mesh(
      new THREE.PlaneGeometry(7.0, 1.2),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    crestFace.position.z = 0.12;
    crestGroup.add(crestFrame, crestPlaque, crestFace);
    interiorGroup.add(crestGroup);
  }

  // ============================================================================
  // 3. MAIN SERVICE / BARISTA / CONCESSION COUNTER & WELCOMING STAFF NPC
  // ============================================================================
  const counterGroup = new THREE.Group();
  counterGroup.position.set(0, 0, -9.8);

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.15, 1.35), shopPrimaryMat);
  counterBody.position.y = 0.575;
  counterBody.castShadow = true;
  counterBody.userData = { isBookshopStaff: true };
  clickableBoardMeshes.push(counterBody);

  [-1.35, 0, 1.35].forEach((px) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.06), shopSecondaryMat);
    panel.position.set(px, 0.58, 0.68);
    counterGroup.add(panel);
  });

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.14, 1.56),
    buildingId === 'town_cafe' || buildingId === 'town_bakery' || buildingId === 'town_bank'
      ? marbleMat
      : walnutMat
  );
  counterTop.position.y = 1.22;
  counterTop.userData = { isBookshopStaff: true };
  clickableBoardMeshes.push(counterTop);

  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.09, 1.42), goldBrassMat);
  counterTrim.position.y = 1.1;
  counterGroup.add(counterBody, counterTop, counterTrim);

  // Venue-specific equipment on the main service counter
  if (buildingId === 'town_cafe') {
    const mainEspresso = buildCommercialEspressoMachine3D(chromeMat, goldBrassMat, shopPrimaryMat);
    mainEspresso.position.set(-1.45, 1.29, 0.05);
    const pastryDomeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.06, 18), goldBrassMat);
    pastryDomeBase.position.set(1.55, 1.32, 0.08);
    const pastryDomeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      glassCaseMat
    );
    pastryDomeGlass.position.set(1.55, 1.35, 0.08);
    counterGroup.add(mainEspresso, pastryDomeBase, pastryDomeGlass);
  } else if (buildingId === 'town_cinema') {
    // Glowing Glass Popcorn Kettle Machine on Concession Counter
    const popBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.68), glassCaseMat);
    popBox.position.set(-1.55, 1.76, 0.05);
    const popRoof = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.16, 0.74),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    popRoof.position.set(-1.55, 2.28, 0.05);
    const popPile = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.28, 0.58),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 })
    );
    popPile.position.set(-1.55, 1.44, 0.05);
    counterGroup.add(popBox, popRoof, popPile);
  }

  const regBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.42), goldBrassMat);
  regBox.position.set(buildingId === 'town_cafe' ? 0.35 : 1.65, 1.46, 0.05);
  const regScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.24, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
  );
  regScreen.position.set(buildingId === 'town_cafe' ? 0.35 : 1.65, 1.72, 0.05);
  counterGroup.add(regBox, regScreen);

  staffRig.root.position.set(0, 0, -1.2);
  staffRig.root.rotation.y = 0;

  let staffBubbleSprite: THREE.Sprite | null = createSpeechBubbleSprite(
    cfg.staff.name,
    `Welcome to ${cfg.shopName}! Can you find 10 objects?`,
    false
  );
  staffBubbleSprite.position.y = 4.4;
  staffBubbleSprite.userData = { isBookshopStaff: true };
  clickableBoardMeshes.push(staffBubbleSprite);
  staffRig.root.add(staffBubbleSprite);

  const staffHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 3.3, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  staffHitbox.position.set(0, 1.65, -1.1);
  staffHitbox.userData = { isBookshopStaff: true };
  counterGroup.add(staffHitbox);
  clickableBoardMeshes.push(staffHitbox);

  counterGroup.add(staffRig.root);
  interiorGroup.add(counterGroup);
  addInteriorCollider(-2.65, 2.65, -10.7, -8.9);
  addInteriorPerson(0, -11.0, 0.82);

  // ============================================================================
  // 4. FOUR CENTRAL VENUE FURNISHINGS (Slots 0–3 sit naturally at y = 0.93)
  // ============================================================================
  const centerPositions: Array<{ x: number; z: number }> = [
    { x: -6.2, z: -3.6 },
    { x: 6.2, z: -3.6 },
    { x: -6.2, z: 3.6 },
    { x: 6.2, z: 3.6 }
  ];

  centerPositions.forEach((pos, tIdx) => {
    const tGrp = new THREE.Group();
    tGrp.position.set(pos.x, 0, pos.z);

    if (
      buildingId === 'town_cafe' ||
      buildingId === 'town_bakery' ||
      buildingId === 'town_restaurant' ||
      buildingId === 'town_ice_cream_shop'
    ) {
      // ROUND BISTRO / PATISSERIE / FINE-DINING / PARLOR TABLE WITH 4 SURROUNDING CHAIRS
      const tableRadius = buildingId === 'town_restaurant' ? 1.28 : 1.18;
      const topMat =
        buildingId === 'town_restaurant'
          ? new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.55 })
          : marbleMat;
      const roundTop = new THREE.Mesh(
        new THREE.CylinderGeometry(tableRadius, tableRadius, 0.1, 28),
        topMat
      );
      roundTop.position.y = 0.88;
      roundTop.castShadow = true;
      roundTop.receiveShadow = true;

      const brassRim = new THREE.Mesh(
        new THREE.TorusGeometry(tableRadius, 0.035, 10, 28),
        goldBrassMat
      );
      brassRim.rotation.x = Math.PI / 2;
      brassRim.position.y = 0.88;

      const centerMat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.65, 0.02, 24),
        tIdx % 2 === 0 ? shopPrimaryMat : shopSecondaryMat
      );
      centerMat.position.y = 0.93;

      const pedCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.14, 0.82, 14),
        buildingId === 'town_ice_cream_shop' ? chromeMat : walnutMat
      );
      pedCol.position.y = 0.42;
      const pedFoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 0.08, 20),
        goldBrassMat
      );
      pedFoot.position.y = 0.04;
      tGrp.add(roundTop, brassRim, centerMat, pedCol, pedFoot);

      // Offset tabletop accent prop (menu stand / candle lamp / parlor umbrella) leaving (0, 0.93, 0) clear
      if (buildingId === 'town_cafe' || buildingId === 'town_bakery') {
        const menuStand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.08), goldBrassMat);
        menuStand.position.set(0.68, 1.06, -0.52);
        menuStand.rotation.y = -0.5;
        const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 12), shopPrimaryMat);
        vase.position.set(-0.68, 1.02, -0.52);
        const flower = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 })
        );
        flower.position.set(-0.68, 1.18, -0.52);
        tGrp.add(menuStand, vase, flower);
      } else if (buildingId === 'town_restaurant') {
        const candleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), goldBrassMat);
        candleBase.position.set(0.72, 0.98, -0.52);
        const lampShade = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.15, 0.22, 14),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
        );
        lampShade.position.set(0.72, 1.14, -0.52);
        tGrp.add(candleBase, lampShade);
      } else if (buildingId === 'town_ice_cream_shop') {
        // Offset striped parlor umbrella high overhead
        const umbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.15, 10), chromeMat);
        umbPole.position.set(0.75, 1.95, -0.65);
        const umbCanopy = new THREE.Mesh(
          new THREE.ConeGeometry(1.35, 0.52, 16),
          new THREE.MeshStandardMaterial({
            map: createShopStripedAwningTexture(cfg.awningStripeA, cfg.awningStripeB),
            roughness: 0.45
          })
        );
        umbCanopy.position.set(0.75, 3.05, -0.65);
        tGrp.add(umbPole, umbCanopy);
      }

      // 4 Cushioned Chairs / Parlor Stools tucked around the round table
      const chairAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
      const chairDist = 1.48;
      chairAngles.forEach((ang, cIdx) => {
        const chair = new THREE.Group();
        chair.position.set(Math.cos(ang) * chairDist, 0, Math.sin(ang) * chairDist);
        chair.rotation.y = -ang + Math.PI / 2;

        const seat = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18),
          cIdx % 2 === 0 ? shopPrimaryMat : shopSecondaryMat
        );
        seat.position.y = 0.5;
        const chairLeg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.22, 0.48, 12),
          buildingId === 'town_ice_cream_shop' ? chromeMat : walnutMat
        );
        chairLeg.position.y = 0.24;
        chair.add(seat, chairLeg);

        if (buildingId !== 'town_ice_cream_shop') {
          const backrest = new THREE.Mesh(
            new THREE.BoxGeometry(0.52, 0.56, 0.08),
            buildingId === 'town_restaurant' ? shopPrimaryMat : walnutMat
          );
          backrest.position.set(0, 0.82, 0.28);
          chair.add(backrest);
        }
        tGrp.add(chair);
      });

      interiorGroup.add(tGrp);
      addInteriorCollider(pos.x - 1.75, pos.x + 1.75, pos.z - 1.75, pos.z + 1.75);
    } else if (buildingId === 'town_cinema') {
      // VIP RED-VELVET CINEMA AUDITORIUM SEATING PAIR WITH CENTER SNACK CONSOLE TABLE (y = 0.93)
      const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 1.15), walnutMat);
      consoleBase.position.y = 0.44;
      const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 1.25), goldBrassMat);
      consoleTop.position.y = 0.9;
      tGrp.add(consoleBase, consoleTop);

      [-1.18, 1.18].forEach((sx) => {
        const seatGrp = new THREE.Group();
        seatGrp.position.set(sx, 0, 0);
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.82), shopPrimaryMat);
        cushion.position.y = 0.24;
        const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.2), shopPrimaryMat);
        backrest.position.set(0, 0.62, 0.34);
        const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.22), goldBrassMat);
        headrest.position.set(0, 1.18, 0.34);
        seatGrp.add(cushion, backrest, headrest);
        tGrp.add(seatGrp);
      });

      interiorGroup.add(tGrp);
      addInteriorCollider(pos.x - 1.75, pos.x + 1.75, pos.z - 0.95, pos.z + 0.95);
    } else if (buildingId === 'town_clothing_store') {
      // BOUTIQUE APPAREL DISPLAY ISLAND WITH FEATURE MANNEQUIN & FOLDED GARMENTS
      const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.86, 28), marbleMat);
      islandBase.position.y = 0.43;
      const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.07, 28), goldBrassMat);
      goldBand.position.y = 0.89;
      const velvetPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.75, 0.03, 24),
        tIdx % 2 === 0 ? shopPrimaryMat : shopSecondaryMat
      );
      velvetPad.position.y = 0.925;

      // Offset boutique half-mannequin on brass stand
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 10), goldBrassMat);
      pole.position.set(0.88, 1.25, -0.45);
      const bust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.17, 0.62, 14),
        tIdx % 2 === 0 ? shopPrimaryMat : shopSecondaryMat
      );
      bust.position.set(0.88, 1.62, -0.45);
      tGrp.add(islandBase, goldBand, velvetPad, pole, bust);
      interiorGroup.add(tGrp);
      addInteriorCollider(pos.x - 1.6, pos.x + 1.6, pos.z - 1.6, pos.z + 1.6);
    } else if (buildingId === 'town_supermarket') {
      // FRESH PRODUCE & GROCERY MARKET ISLAND WITH SLANTED PRODUCE CRATES
      const islandBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.86, 1.7), marbleMat);
      islandBody.position.y = 0.43;
      const greenTrim = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.12, 1.76), shopPrimaryMat);
      greenTrim.position.y = 0.86;
      const centerDeck = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 1.4), oakMat);
      centerDeck.position.y = 0.91;

      [-1.08, 1.08].forEach((cx, ci) => {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 1.35), shopPrimaryMat);
        crate.position.set(cx, 1.0, 0);
        crate.rotation.z = ci === 0 ? 0.14 : -0.14;
        tGrp.add(crate);
      });
      tGrp.add(islandBody, greenTrim, centerDeck);
      interiorGroup.add(tGrp);
      addInteriorCollider(pos.x - 1.75, pos.x + 1.75, pos.z - 1.0, pos.z + 1.0);
    } else {
      // TOY SHOP, GIFT SHOP, PET SHOP, FLOWER SHOP, PHARMACY, POST OFFICE, BANK
      const isRoundIsland =
        buildingId === 'town_gift_shop' ||
        buildingId === 'town_pet_shop' ||
        buildingId === 'town_toy_shop';
      if (isRoundIsland) {
        const pod = new THREE.Mesh(
          new THREE.CylinderGeometry(1.35, 1.42, 0.88, 26),
          buildingId === 'town_toy_shop' ? shopSecondaryMat : marbleMat
        );
        pod.position.y = 0.44;
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 1.4, 0.06, 26),
          buildingId === 'town_toy_shop' ? shopPrimaryMat : goldBrassMat
        );
        rim.position.y = 0.9;
        tGrp.add(pod, rim);
        interiorGroup.add(tGrp);
        addInteriorCollider(pos.x - 1.55, pos.x + 1.55, pos.z - 1.55, pos.z + 1.55);
      } else {
        // Flower Shop Potting Bench / Pharmacy Consultation Island / Post Office Desk / Bank Desk
        const deskW = 3.1;
        const deskD = 1.65;
        const baseMesh = new THREE.Mesh(
          new THREE.BoxGeometry(deskW, 0.86, deskD),
          buildingId === 'town_flower_shop'
            ? oakMat
            : buildingId === 'town_pharmacy' || buildingId === 'town_bank'
            ? marbleMat
            : shopPrimaryMat
        );
        baseMesh.position.y = 0.43;
        const topMesh = new THREE.Mesh(
          new THREE.BoxGeometry(deskW + 0.12, 0.08, deskD + 0.12),
          buildingId === 'town_flower_shop' ? oakMat : goldBrassMat
        );
        topMesh.position.y = 0.89;
        tGrp.add(baseMesh, topMesh);

        if (buildingId === 'town_bank' || buildingId === 'town_post_office') {
          // Executive Banker's Green Lamp at corner
          const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.34, 10), goldBrassMat);
          lampStem.position.set(1.05, 1.08, -0.45);
          const greenShade = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.14, 0.2),
            new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.65 })
          );
          greenShade.position.set(1.05, 1.26, -0.45);
          tGrp.add(lampStem, greenShade);
        }
        interiorGroup.add(tGrp);
        addInteriorCollider(
          pos.x - deskW / 2 - 0.15,
          pos.x + deskW / 2 + 0.15,
          pos.z - deskD / 2 - 0.15,
          pos.z + deskD / 2 + 0.15
        );
      }
    }
  });

  // 4B. BESPOKE SHOP-SPECIFIC 3D INTERIOR ARCHITECTURAL ZONES & FURNISHINGS
  buildShopSpecificInteriorDecor(params.buildingId, cfg, interiorGroup, addInteriorCollider, clickableBoardMeshes);

  // 5. PLACE ALL 20 INTERACTIVE 3D SHOP OBJECTS ON THE SHELVES & TABLES
  interface ObjectVisualNode {
    item: BookshopVocabItem;
    sculptGroup: THREE.Group;
    baseRingMat: THREE.MeshBasicMaterial;
    hintGroup: THREE.Group;
    badgeSprite: THREE.Sprite;
    badgeMat: THREE.SpriteMaterial;
    foundTexture: THREE.CanvasTexture;
    peekTexture: THREE.CanvasTexture;
    peekTimer: number;
    isFound: boolean;
  }

  const objectNodes = new Map<string, ObjectVisualNode>();

  cfg.items.forEach((item) => {
    const holder = new THREE.Group();
    holder.position.set(item.x, item.y, item.z);
    holder.rotation.y = item.rotY;

    const padRadius = item.onShelf ? 0.38 : 0.5;
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(padRadius, padRadius + 0.03, 0.04, 20),
      creamMat
    );
    pad.position.y = 0.02;
    pad.userData = { isBookshopVocabItem: true, vocabId: item.id };
    clickableBoardMeshes.push(pad);

    const baseRingMat = new THREE.MeshBasicMaterial({ color: item.accentColor });
    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius + 0.015, 0.028, 10, 24),
      baseRingMat
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.042;
    holder.add(pad, baseRing);

    const sculptGroup = sculptTownShopObject3D(item.id, item.accentColor);
    sculptGroup.position.y = 0.04;
    sculptGroup.scale.setScalar(item.onShelf ? 0.92 : 1.24);
    sculptGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.userData = { isBookshopVocabItem: true, vocabId: item.id };
        clickableBoardMeshes.push(child);
      }
    });
    holder.add(sculptGroup);

    const hitRadius = item.onShelf ? 0.72 : 1.05;
    const hitHeight = item.onShelf ? 0.95 : 1.85;
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(hitRadius, hitRadius, hitHeight, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    hitbox.position.y = hitHeight / 2;
    hitbox.userData = { isBookshopVocabItem: true, vocabId: item.id };
    holder.add(hitbox);
    clickableBoardMeshes.push(hitbox);

    const hintGroup = new THREE.Group();
    const hintRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius + 0.14, 0.05, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    hintRing.rotation.x = Math.PI / 2;
    hintRing.position.y = 0.06;
    const hintBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(padRadius * 0.85, padRadius + 0.12, item.onShelf ? 0.95 : 2.2, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    hintBeam.position.y = item.onShelf ? 0.5 : 1.15;
    hintGroup.add(hintRing, hintBeam);
    hintGroup.visible = false;
    holder.add(hintGroup);

    const foundTexture = createShopFloatingBadgeTexture(item.word, true);
    const peekTexture = createShopFloatingBadgeTexture(item.word, false);
    const badgeMat = new THREE.SpriteMaterial({
      map: foundTexture,
      transparent: true,
      depthTest: false
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(item.onShelf ? 1.7 : 2.1, item.onShelf ? 0.46 : 0.58, 1);
    badgeSprite.position.set(0, item.onShelf ? 0.88 : 1.65, item.onShelf ? 0.25 : 0);
    badgeSprite.visible = false;
    holder.add(badgeSprite);

    interiorGroup.add(holder);

    objectNodes.set(item.id, {
      item,
      sculptGroup,
      baseRingMat,
      hintGroup,
      badgeSprite,
      badgeMat,
      foundTexture,
      peekTexture,
      peekTimer: 0,
      isFound: false
    });
  });

  // 6. DYNAMIC SESSION UPDATER & ANIMATION LOOP
  let staffWaveTimer = 2.5;
  let activeHintTargetId: string | null = null;

  const updateSessionVisuals = (
    targetItem: BookshopVocabItem | null,
    currentIndex: number,
    totalCount: number,
    foundIds: string[],
    hintActive: boolean,
    staffSpeechLine: string,
    completedAll: boolean
  ) => {
    const foundSet = new Set(foundIds);
    activeHintTargetId = hintActive && targetItem && !completedAll ? targetItem.id : null;

    objectNodes.forEach((node, id) => {
      const found = foundSet.has(id);
      node.isFound = found;
      if (found) {
        node.baseRingMat.color.setHex(0x10b981);
        node.badgeMat.map = node.foundTexture;
        node.badgeMat.needsUpdate = true;
        node.badgeSprite.visible = true;
      } else if (node.peekTimer <= 0) {
        node.baseRingMat.color.setHex(node.item.accentColor);
        node.badgeSprite.visible = false;
      }
      node.hintGroup.visible = activeHintTargetId === id;
    });

    if (staffBubbleSprite) {
      staffRig.root.remove(staffBubbleSprite);
      const idx = clickableBoardMeshes.indexOf(staffBubbleSprite);
      if (idx >= 0) clickableBoardMeshes.splice(idx, 1);
    }
    const bubbleLine = completedAll
      ? `Great job! You found all 10 / 10 objects in ${cfg.shopName}!`
      : targetItem
      ? `(${currentIndex + 1}/${totalCount}) Can you find the ${targetItem.word}? Where's the ${targetItem.word}?`
      : staffSpeechLine;
    staffBubbleSprite = createSpeechBubbleSprite(cfg.staff.name, bubbleLine, false);
    staffBubbleSprite.position.y = 4.4;
    staffBubbleSprite.userData = { isBookshopStaff: true };
    clickableBoardMeshes.push(staffBubbleSprite);
    staffRig.root.add(staffBubbleSprite);
  };

  const flashWrongClickedItem = (vocabId: string) => {
    const node = objectNodes.get(vocabId);
    if (!node || node.isFound) return;
    node.peekTimer = 2.4;
    node.badgeMat.map = node.peekTexture;
    node.badgeMat.needsUpdate = true;
    node.badgeSprite.visible = true;
    node.baseRingMat.color.setHex(0xfbbf24);
  };

  const triggerStaffWave = () => {
    staffWaveTimer = 2.4;
  };

  const updateAnimation = (elapsed: number, dt: number) => {
    objectNodes.forEach((node) => {
      node.sculptGroup.rotation.y = Math.sin(elapsed * 0.9 + node.item.number) * 0.28;
      node.sculptGroup.position.y = 0.04 + Math.sin(elapsed * 2.1 + node.item.number * 0.7) * 0.015;

      if (node.hintGroup.visible) {
        const s = 1 + Math.sin(elapsed * 5.5) * 0.14;
        node.hintGroup.scale.set(s, 1, s);
      }

      if (!node.isFound && node.peekTimer > 0) {
        node.peekTimer = Math.max(0, node.peekTimer - dt);
        if (node.peekTimer <= 0) {
          node.badgeSprite.visible = false;
          node.baseRingMat.color.setHex(node.item.accentColor);
        }
      }
    });

    if (staffWaveTimer > 0) {
      staffWaveTimer = Math.max(0, staffWaveTimer - dt);
      staffRig.rightArm.rotation.x = -2.45 + Math.sin(elapsed * 9.5) * 0.35;
      staffRig.rightArm.rotation.z = -0.35 + Math.cos(elapsed * 9.5) * 0.25;
      staffRig.leftArm.rotation.x = Math.sin(elapsed * 2.0) * 0.08;
    } else {
      staffRig.rightArm.rotation.x = Math.sin(elapsed * 1.8) * 0.08;
      staffRig.rightArm.rotation.z = 0;
      staffRig.leftArm.rotation.x = -Math.sin(elapsed * 1.8) * 0.08;
    }
  };

  return {
    updateSessionVisuals,
    flashWrongClickedItem,
    triggerStaffWave,
    updateAnimation
  };
}
