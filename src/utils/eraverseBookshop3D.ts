import * as THREE from 'three';

export interface BookshopVocabItem {
  id: string;
  number: number;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  category: string;
  definition: string;
  example: string;
  locationHint: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  onShelf: boolean;
  accentHex: string;
  accentColor: number;
}

// ============================================================================
// 52 VOCABULARY OBJECTS PLACED ON OPEN BOOKSHOP SHELVES & DISPLAY TABLES
// ============================================================================
export const BOOKSHOP_VOCAB_CATALOG: BookshopVocabItem[] = [
  // --- 4 CENTERPIECE TABLE OBJECTS (y = 0.93) ---
  {
    id: 'globe',
    number: 1,
    word: 'globe',
    phonetic: '/ɡloʊb/',
    partOfSpeech: 'Noun',
    category: 'Geography',
    definition: 'A spherical model of the Earth showing continents and oceans.',
    example: 'She spun the globe to find the Pacific Ocean.',
    locationHint: 'Front-Left Center Display Table',
    x: -6.2,
    y: 0.93,
    z: -3.6,
    rotY: 0,
    onShelf: false,
    accentHex: '#0ea5e9',
    accentColor: 0x0ea5e9
  },
  {
    id: 'telescope',
    number: 2,
    word: 'telescope',
    phonetic: '/ˈtɛlɪskoʊp/',
    partOfSpeech: 'Noun',
    category: 'Astronomy',
    definition: 'An optical instrument on a tripod for observing distant stars.',
    example: 'He looked through the telescope at the moon.',
    locationHint: 'Front-Right Center Display Table',
    x: 6.2,
    y: 0.93,
    z: -3.6,
    rotY: 0,
    onShelf: false,
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b
  },
  {
    id: 'guitar',
    number: 3,
    word: 'guitar',
    phonetic: '/ɡɪˈtɑːr/',
    partOfSpeech: 'Noun',
    category: 'Music',
    definition: 'A six-stringed wooden musical instrument played by strumming.',
    example: 'He played a melody on his acoustic guitar.',
    locationHint: 'South-Left Center Display Table',
    x: -6.2,
    y: 0.93,
    z: 3.6,
    rotY: 0,
    onShelf: false,
    accentHex: '#d97706',
    accentColor: 0xd97706
  },
  {
    id: 'treasure_chest',
    number: 4,
    word: 'treasure chest',
    phonetic: '/ˈtrɛʒər tʃɛst/',
    partOfSpeech: 'Noun',
    category: 'Adventure',
    definition: 'A wooden trunk bound with brass straps for storing gold coins.',
    example: 'The sailors unlocked an ancient treasure chest.',
    locationHint: 'South-Right Center Display Table',
    x: 6.2,
    y: 0.93,
    z: 3.6,
    rotY: 0,
    onShelf: false,
    accentHex: '#eab308',
    accentColor: 0xeab308
  },

  // --- BACK-LEFT WALL SHELF (8 OBJECTS: 4 LOWER TIER y=0.96, 4 UPPER TIER y=1.96, z=-12.68) ---
  {
    id: 'microscope',
    number: 5,
    word: 'microscope',
    phonetic: '/ˈmaɪkrəskoʊp/',
    partOfSpeech: 'Noun',
    category: 'Science',
    definition: 'A laboratory instrument used to magnify tiny objects and cells.',
    example: 'We examined a leaf cell under the microscope.',
    locationHint: 'Back-Left Shelf (Lower Tier, Left)',
    x: -12.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#38bdf8',
    accentColor: 0x38bdf8
  },
  {
    id: 'hourglass',
    number: 6,
    word: 'hourglass',
    phonetic: '/ˈaʊərɡlæs/',
    partOfSpeech: 'Noun',
    category: 'Time',
    definition: 'A glass timer with two bulbs that measures time with trickling sand.',
    example: 'Flip the hourglass to start the game.',
    locationHint: 'Back-Left Shelf (Lower Tier)',
    x: -10.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#fbbf24',
    accentColor: 0xfbbf24
  },
  {
    id: 'dictionary',
    number: 7,
    word: 'dictionary',
    phonetic: '/ˈdɪkʃəˌnɛri/',
    partOfSpeech: 'Noun',
    category: 'Language',
    definition: 'A thick reference book listing words and their meanings.',
    example: 'Look up the new word in the dictionary.',
    locationHint: 'Back-Left Shelf (Lower Tier)',
    x: -8.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#ef4444',
    accentColor: 0xef4444
  },
  {
    id: 'desk_lamp',
    number: 8,
    word: 'desk lamp',
    phonetic: '/dɛsk læmp/',
    partOfSpeech: 'Noun',
    category: 'Study',
    definition: 'A table light with a green shade that illuminates a desk.',
    example: 'She turned on the desk lamp while reading.',
    locationHint: 'Back-Left Shelf (Lower Tier, Right)',
    x: -6.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#10b981',
    accentColor: 0x10b981
  },
  {
    id: 'magnifying_glass',
    number: 9,
    word: 'magnifying glass',
    phonetic: '/ˈmæɡnɪfaɪɪŋ ɡlæs/',
    partOfSpeech: 'Noun',
    category: 'Discovery',
    definition: 'A handheld lens in a round frame that makes small details look larger.',
    example: 'The detective used a magnifying glass.',
    locationHint: 'Back-Left Shelf (Upper Tier, Left)',
    x: -12.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#06b6d4',
    accentColor: 0x06b6d4
  },
  {
    id: 'compass',
    number: 10,
    word: 'compass',
    phonetic: '/ˈkʌmpəs/',
    partOfSpeech: 'Noun',
    category: 'Navigation',
    definition: 'A round navigation instrument with a magnetic needle pointing North.',
    example: 'Use a compass to find your way.',
    locationHint: 'Back-Left Shelf (Upper Tier)',
    x: -10.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#f97316',
    accentColor: 0xf97316
  },
  {
    id: 'binoculars',
    number: 11,
    word: 'binoculars',
    phonetic: '/bɪˈnɒkjʊlərz/',
    partOfSpeech: 'Noun',
    category: 'Exploration',
    definition: 'A pair of side-by-side optical tubes for seeing distant objects.',
    example: 'We used binoculars to watch birds.',
    locationHint: 'Back-Left Shelf (Upper Tier)',
    x: -8.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#14b8a6',
    accentColor: 0x14b8a6
  },
  {
    id: 'abacus',
    number: 12,
    word: 'abacus',
    phonetic: '/ˈæbəkəs/',
    partOfSpeech: 'Noun',
    category: 'Math',
    definition: 'A wooden counting frame with rows of colorful sliding beads.',
    example: 'She counted to one hundred on the abacus.',
    locationHint: 'Back-Left Shelf (Upper Tier, Right)',
    x: -6.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#10b981',
    accentColor: 0x10b981
  },

  // --- BACK-RIGHT WALL SHELF (8 OBJECTS: 4 LOWER TIER y=0.96, 4 UPPER TIER y=1.96, z=-12.68) ---
  {
    id: 'trophy',
    number: 13,
    word: 'trophy',
    phonetic: '/ˈtroʊfi/',
    partOfSpeech: 'Noun',
    category: 'Award',
    definition: 'A golden cup with handles awarded for winning a competition.',
    example: 'Our team won the golden trophy!',
    locationHint: 'Back-Right Shelf (Lower Tier, Left)',
    x: 6.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#eab308',
    accentColor: 0xeab308
  },
  {
    id: 'paint_palette',
    number: 14,
    word: 'paint palette',
    phonetic: '/peɪnt ˈpælɪt/',
    partOfSpeech: 'Noun',
    category: 'Art',
    definition: 'A wooden artist board with colorful dabs of paint and a brush.',
    example: 'The artist mixed colors on her paint palette.',
    locationHint: 'Back-Right Shelf (Lower Tier)',
    x: 8.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#ec4899',
    accentColor: 0xec4899
  },
  {
    id: 'camera',
    number: 15,
    word: 'camera',
    phonetic: '/ˈkæmərə/',
    partOfSpeech: 'Noun',
    category: 'Photography',
    definition: 'A device with a lens and shutter button used to take photos.',
    example: 'Bring your camera to take pictures.',
    locationHint: 'Back-Right Shelf (Lower Tier)',
    x: 10.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#6366f1',
    accentColor: 0x6366f1
  },
  {
    id: 'headphones',
    number: 16,
    word: 'headphones',
    phonetic: '/ˈhɛdfoʊnz/',
    partOfSpeech: 'Noun',
    category: 'Audio',
    definition: 'Cushioned speakers worn over the ears to listen to audio or music.',
    example: 'Put on your headphones for the listening lesson.',
    locationHint: 'Back-Right Shelf (Lower Tier, Right)',
    x: 12.6,
    y: 0.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#8b5cf6',
    accentColor: 0x8b5cf6
  },
  {
    id: 'alarm_clock',
    number: 17,
    word: 'alarm clock',
    phonetic: '/əˈlɑːrm klɒk/',
    partOfSpeech: 'Noun',
    category: 'Time',
    definition: 'A clock with twin metal bells on top that rings to wake you up.',
    example: 'He set his red alarm clock for seven.',
    locationHint: 'Back-Right Shelf (Upper Tier, Left)',
    x: 6.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#f43f5e',
    accentColor: 0xf43f5e
  },
  {
    id: 'graduation_cap',
    number: 18,
    word: 'graduation cap',
    phonetic: '/ˌɡrædʒuˈeɪʃən kæp/',
    partOfSpeech: 'Noun',
    category: 'School',
    definition: 'A flat square academic cap with a gold tassel worn by graduates.',
    example: 'Every graduate wore a navy graduation cap.',
    locationHint: 'Back-Right Shelf (Upper Tier)',
    x: 8.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#3b82f6',
    accentColor: 0x3b82f6
  },
  {
    id: 'calculator',
    number: 19,
    word: 'calculator',
    phonetic: '/ˈkælkjʊleɪtər/',
    partOfSpeech: 'Noun',
    category: 'Math',
    definition: 'A keypad device with a screen used to solve math calculations.',
    example: 'Use a calculator to check the answer.',
    locationHint: 'Back-Right Shelf (Upper Tier)',
    x: 10.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#0284c7',
    accentColor: 0x0284c7
  },
  {
    id: 'backpack',
    number: 20,
    word: 'backpack',
    phonetic: '/ˈbækpæk/',
    partOfSpeech: 'Noun',
    category: 'School',
    definition: 'A cloth bag with shoulder straps carried on the back for books.',
    example: 'Put your notebook inside your backpack.',
    locationHint: 'Back-Right Shelf (Upper Tier, Right)',
    x: 12.6,
    y: 1.96,
    z: -12.68,
    rotY: 0,
    onShelf: true,
    accentHex: '#f97316',
    accentColor: 0xf97316
  },

  // --- LEFT (WEST) NORTH SHELF (8 OBJECTS: x=-14.62, z=-8.4..-2.4, rotY=Math.PI/2) ---
  {
    id: 'laptop',
    number: 21,
    word: 'laptop',
    phonetic: '/ˈlæptɒp/',
    partOfSpeech: 'Noun',
    category: 'Technology',
    definition: 'A portable personal computer with a folding screen and keyboard.',
    example: 'She typed her essay on a laptop.',
    locationHint: 'Left Wall Back Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: -8.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#38bdf8',
    accentColor: 0x38bdf8
  },
  {
    id: 'microphone',
    number: 22,
    word: 'microphone',
    phonetic: '/ˈmaɪkrəfoʊn/',
    partOfSpeech: 'Noun',
    category: 'Audio',
    definition: 'A studio device on a stand used to record or amplify your voice.',
    example: 'Speak clearly into the microphone.',
    locationHint: 'Left Wall Back Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: -6.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#a855f7',
    accentColor: 0xa855f7
  },
  {
    id: 'violin',
    number: 23,
    word: 'violin',
    phonetic: '/ˌvaɪəˈlɪn/',
    partOfSpeech: 'Noun',
    category: 'Music',
    definition: 'A four-stringed wooden instrument played with a horsehair bow.',
    example: 'She practiced a classical piece on the violin.',
    locationHint: 'Left Wall Back Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: -4.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#d97706',
    accentColor: 0xd97706
  },
  {
    id: 'drum',
    number: 24,
    word: 'drum',
    phonetic: '/drʌm/',
    partOfSpeech: 'Noun',
    category: 'Music',
    definition: 'A cylindrical percussion instrument struck with wooden drumsticks.',
    example: 'He beat a steady rhythm on the drum.',
    locationHint: 'Left Wall Back Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: -2.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#ef4444',
    accentColor: 0xef4444
  },
  {
    id: 'saxophone',
    number: 25,
    word: 'saxophone',
    phonetic: '/ˈsæksəfoʊn/',
    partOfSpeech: 'Noun',
    category: 'Music',
    definition: 'A curved golden brass wind instrument with a flared bell.',
    example: 'The jazz musician played a golden saxophone.',
    locationHint: 'Left Wall Back Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: -8.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b
  },
  {
    id: 'teapot',
    number: 26,
    word: 'teapot',
    phonetic: '/ˈtiːpɒt/',
    partOfSpeech: 'Noun',
    category: 'Kitchen',
    definition: 'A round pot with a handle, lid, and curved spout for pouring tea.',
    example: 'She poured warm tea from the porcelain teapot.',
    locationHint: 'Left Wall Back Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: -6.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#14b8a6',
    accentColor: 0x14b8a6
  },
  {
    id: 'coffee_mug',
    number: 27,
    word: 'coffee mug',
    phonetic: '/ˈkɒfi mʌɡ/',
    partOfSpeech: 'Noun',
    category: 'Kitchen',
    definition: 'A sturdy ceramic cup with a side handle for hot drinks.',
    example: 'He held a warm red coffee mug.',
    locationHint: 'Left Wall Back Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: -4.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#f43f5e',
    accentColor: 0xf43f5e
  },
  {
    id: 'water_bottle',
    number: 28,
    word: 'water bottle',
    phonetic: '/ˈwɔːtər ˈbɒtəl/',
    partOfSpeech: 'Noun',
    category: 'Daily Item',
    definition: 'A reusable cylindrical bottle with a cap for carrying drinking water.',
    example: 'Always bring a water bottle to sports practice.',
    locationHint: 'Left Wall Back Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: -2.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#0ea5e9',
    accentColor: 0x0ea5e9
  },

  // --- LEFT (WEST) SOUTH SHELF (8 OBJECTS: x=-14.62, z=1.4..7.4, rotY=Math.PI/2) ---
  {
    id: 'umbrella',
    number: 29,
    word: 'umbrella',
    phonetic: '/ʌmˈbrɛlə/',
    partOfSpeech: 'Noun',
    category: 'Weather',
    definition: 'A folding canopy on a handle with a curved hook to block rain.',
    example: 'Take an umbrella in case it rains today.',
    locationHint: 'Left Wall Front Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: 1.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#ec4899',
    accentColor: 0xec4899
  },
  {
    id: 'lantern',
    number: 30,
    word: 'lantern',
    phonetic: '/ˈlæntərn/',
    partOfSpeech: 'Noun',
    category: 'Lighting',
    definition: 'A portable lamp with a glowing glass chamber and metal carry handle.',
    example: 'They carried a glowing lantern through the camp.',
    locationHint: 'Left Wall Front Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: 3.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#fbbf24',
    accentColor: 0xfbbf24
  },
  {
    id: 'flashlight',
    number: 31,
    word: 'flashlight',
    phonetic: '/ˈflæʃlaɪt/',
    partOfSpeech: 'Noun',
    category: 'Tools',
    definition: 'A handheld battery-powered tube that shines a bright beam of light.',
    example: 'He used a flashlight to look under the sofa.',
    locationHint: 'Left Wall Front Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: 5.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#eab308',
    accentColor: 0xeab308
  },
  {
    id: 'typewriter',
    number: 32,
    word: 'typewriter',
    phonetic: '/ˈtaɪpraɪtər/',
    partOfSpeech: 'Noun',
    category: 'Writing',
    definition: 'A classic mechanical machine with keys that print letters onto paper.',
    example: 'The author wrote stories on a vintage typewriter.',
    locationHint: 'Left Wall Front Shelf (Lower Tier)',
    x: -14.62,
    y: 0.96,
    z: 7.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#06b6d4',
    accentColor: 0x06b6d4
  },
  {
    id: 'chessboard',
    number: 33,
    word: 'chessboard',
    phonetic: '/ˈtʃɛsbɔːrd/',
    partOfSpeech: 'Noun',
    category: 'Games',
    definition: 'A square board with black and white squares for playing chess.',
    example: 'They set up the wooden pieces on the chessboard.',
    locationHint: 'Left Wall Front Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: 1.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b
  },
  {
    id: 'rubiks_cube',
    number: 34,
    word: 'puzzle cube',
    phonetic: '/ˈpʌzəl kjuːb/',
    partOfSpeech: 'Noun',
    category: 'Games',
    definition: 'A 3D colorful rotating block puzzle with six different colored faces.',
    example: 'He solved the colorful puzzle cube in one minute.',
    locationHint: 'Left Wall Front Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: 3.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#ef4444',
    accentColor: 0xef4444
  },
  {
    id: 'soccer_ball',
    number: 35,
    word: 'soccer ball',
    phonetic: '/ˈsɒkər bɔːl/',
    partOfSpeech: 'Noun',
    category: 'Sports',
    definition: 'A round black-and-white patterned ball kicked in football matches.',
    example: 'She kicked the soccer ball into the goal.',
    locationHint: 'Left Wall Front Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: 5.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#10b981',
    accentColor: 0x10b981
  },
  {
    id: 'basketball',
    number: 36,
    word: 'basketball',
    phonetic: '/ˈbæskɪtbɔːl/',
    partOfSpeech: 'Noun',
    category: 'Sports',
    definition: 'An orange spherical ball with black ribs used for shooting hoops.',
    example: 'He bounced the orange basketball on the court.',
    locationHint: 'Left Wall Front Shelf (Upper Tier)',
    x: -14.62,
    y: 1.96,
    z: 7.4,
    rotY: Math.PI / 2,
    onShelf: true,
    accentHex: '#f97316',
    accentColor: 0xf97316
  },

  // --- RIGHT (EAST) NORTH SHELF (8 OBJECTS: x=14.62, z=-8.4..-2.4, rotY=-Math.PI/2) ---
  {
    id: 'tennis_racket',
    number: 37,
    word: 'tennis racket',
    phonetic: '/ˈtɛnɪs ˈrækɪt/',
    partOfSpeech: 'Noun',
    category: 'Sports',
    definition: 'A handled oval frame strung with tight netting for hitting tennis balls.',
    example: 'She swung her tennis racket across the net.',
    locationHint: 'Right Wall Back Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: -8.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#84cc16',
    accentColor: 0x84cc16
  },
  {
    id: 'skateboard',
    number: 38,
    word: 'skateboard',
    phonetic: '/ˈskeɪtbɔːrd/',
    partOfSpeech: 'Noun',
    category: 'Sports',
    definition: 'A narrow wooden board mounted on four small wheels for riding.',
    example: 'He rode his skateboard along the campus path.',
    locationHint: 'Right Wall Back Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: -6.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#f43f5e',
    accentColor: 0xf43f5e
  },
  {
    id: 'bicycle_helmet',
    number: 39,
    word: 'helmet',
    phonetic: '/ˈhɛlmɪt/',
    partOfSpeech: 'Noun',
    category: 'Safety',
    definition: 'A hard protective head cover worn while riding a bicycle.',
    example: 'Always wear a safety helmet when cycling.',
    locationHint: 'Right Wall Back Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: -4.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#0ea5e9',
    accentColor: 0x0ea5e9
  },
  {
    id: 'crown',
    number: 40,
    word: 'crown',
    phonetic: '/kraʊn/',
    partOfSpeech: 'Noun',
    category: 'History',
    definition: 'A golden jeweled circlet worn on the head by a king or queen.',
    example: 'The museum displayed a royal golden crown.',
    locationHint: 'Right Wall Back Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: -2.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#eab308',
    accentColor: 0xeab308
  },
  {
    id: 'eyeglasses',
    number: 41,
    word: 'eyeglasses',
    phonetic: '/ˈaɪˌɡlæsɪz/',
    partOfSpeech: 'Noun',
    category: 'Daily Item',
    definition: 'A pair of lenses set in a frame worn on the nose to see clearly.',
    example: 'He put on his eyeglasses to read the board.',
    locationHint: 'Right Wall Back Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: -8.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#38bdf8',
    accentColor: 0x38bdf8
  },
  {
    id: 'wristwatch',
    number: 42,
    word: 'wristwatch',
    phonetic: '/ˈrɪstwɒtʃ/',
    partOfSpeech: 'Noun',
    category: 'Time',
    definition: 'A small timepiece on a strap worn around the wrist.',
    example: 'She checked the time on her gold wristwatch.',
    locationHint: 'Right Wall Back Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: -6.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b
  },
  {
    id: 'key',
    number: 43,
    word: 'key',
    phonetic: '/kiː/',
    partOfSpeech: 'Noun',
    category: 'Objects',
    definition: 'A shaped metal instrument used to open a lock or door.',
    example: 'Use this brass key to unlock the cabinet.',
    locationHint: 'Right Wall Back Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: -4.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#fbbf24',
    accentColor: 0xfbbf24
  },
  {
    id: 'padlock',
    number: 44,
    word: 'padlock',
    phonetic: '/ˈpædlɒk/',
    partOfSpeech: 'Noun',
    category: 'Security',
    definition: 'A detachable metal lock with a curved U-shaped shackle.',
    example: 'He secured his school locker with a brass padlock.',
    locationHint: 'Right Wall Back Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: -2.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#d97706',
    accentColor: 0xd97706
  },

  // --- RIGHT (EAST) SOUTH SHELF (8 OBJECTS: x=14.62, z=1.4..7.4, rotY=-Math.PI/2) ---
  {
    id: 'scissors',
    number: 45,
    word: 'scissors',
    phonetic: '/ˈsɪzərz/',
    partOfSpeech: 'Noun',
    category: 'Stationery',
    definition: 'A handheld cutting tool with two crossed metal blades and finger loops.',
    example: 'Cut along the dotted line with scissors.',
    locationHint: 'Right Wall Front Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: 1.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#ef4444',
    accentColor: 0xef4444
  },
  {
    id: 'stapler',
    number: 46,
    word: 'stapler',
    phonetic: '/ˈsteɪplər/',
    partOfSpeech: 'Noun',
    category: 'Stationery',
    definition: 'A desk tool that fastens sheets of paper together with metal staples.',
    example: 'Fasten your worksheet pages with the stapler.',
    locationHint: 'Right Wall Front Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: 3.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#3b82f6',
    accentColor: 0x3b82f6
  },
  {
    id: 'pencil_holder',
    number: 47,
    word: 'pencil holder',
    phonetic: '/ˈpɛnsəl ˈhoʊldər/',
    partOfSpeech: 'Noun',
    category: 'Stationery',
    definition: 'A desk cup filled with colorful pencils, pens, and markers.',
    example: 'Keep your colored pencils in the pencil holder.',
    locationHint: 'Right Wall Front Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: 5.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#10b981',
    accentColor: 0x10b981
  },
  {
    id: 'ruler',
    number: 48,
    word: 'ruler',
    phonetic: '/ˈruːlər/',
    partOfSpeech: 'Noun',
    category: 'Stationery',
    definition: 'A straight measuring strip marked with centimeters and inches.',
    example: 'Draw a straight line using a wooden ruler.',
    locationHint: 'Right Wall Front Shelf (Lower Tier)',
    x: 14.62,
    y: 0.96,
    z: 7.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#eab308',
    accentColor: 0xeab308
  },
  {
    id: 'bell',
    number: 49,
    word: 'handbell',
    phonetic: '/ˈhændbɛl/',
    partOfSpeech: 'Noun',
    category: 'Objects',
    definition: 'A brass bell with a wooden handle rung by hand to make a chime.',
    example: 'The teacher rang the brass handbell.',
    locationHint: 'Right Wall Front Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: 1.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#f59e0b',
    accentColor: 0xf59e0b
  },
  {
    id: 'sailboat',
    number: 50,
    word: 'sailboat',
    phonetic: '/ˈseɪlboʊt/',
    partOfSpeech: 'Noun',
    category: 'Transport',
    definition: 'A wooden boat model with a tall mast and white triangular sails.',
    example: 'A miniature wooden sailboat stood on the shelf.',
    locationHint: 'Right Wall Front Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: 3.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#0284c7',
    accentColor: 0x0284c7
  },
  {
    id: 'watering_can',
    number: 51,
    word: 'watering can',
    phonetic: '/ˈwɔːtərɪŋ kæn/',
    partOfSpeech: 'Noun',
    category: 'Garden',
    definition: 'A portable container with a handle and long spout for watering plants.',
    example: 'She watered the flowers with a green watering can.',
    locationHint: 'Right Wall Front Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: 5.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#22c55e',
    accentColor: 0x22c55e
  },
  {
    id: 'first_aid_kit',
    number: 52,
    word: 'first aid kit',
    phonetic: '/fɜːrst eɪd kɪt/',
    partOfSpeech: 'Noun',
    category: 'Health',
    definition: 'A white medical box with a red cross containing bandages and supplies.',
    example: 'Keep a first aid kit ready for emergencies.',
    locationHint: 'Right Wall Front Shelf (Upper Tier)',
    x: 14.62,
    y: 1.96,
    z: 7.4,
    rotY: -Math.PI / 2,
    onShelf: true,
    accentHex: '#ef4444',
    accentColor: 0xef4444
  }
];

export function pickTenBookshopVocabWords(): BookshopVocabItem[] {
  const copy = [...BOOKSHOP_VOCAB_CATALOG];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, 10);
}

// ============================================================================
// HIGH-CLARITY 2D PICTURE GENERATOR FOR ALL 52 VOCABULARY OBJECTS
// ============================================================================
const vocabPictureDataUrlCache = new Map<string, string>();

export function getBookshopVocabPictureDataUrl(vocabId: string): string {
  const cached = vocabPictureDataUrlCache.get(vocabId);
  if (cached) return cached;

  const item = BOOKSHOP_VOCAB_CATALOG.find((it) => it.id === vocabId);
  const accent = item ? item.accentHex : '#f59e0b';

  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  // Soft warm spotlight card background
  const bg = ctx.createRadialGradient(80, 76, 12, 80, 80, 82);
  bg.addColorStop(0, '#fffbeb');
  bg.addColorStop(1, '#fde68a');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, 152, 152, 26);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(4, 4, 152, 152, 26);
  ctx.stroke();

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (vocabId) {
    case 'globe': {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(80, 70, 40, -Math.PI * 0.45, Math.PI * 0.55);
      ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(80, 70, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(68, 60, 11, 0, Math.PI * 2);
      ctx.arc(92, 74, 12, 0, Math.PI * 2);
      ctx.arc(75, 84, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(76, 110, 8, 18);
      ctx.fillRect(58, 126, 44, 9);
      break;
    }
    case 'microscope': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(52, 124, 56, 10);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(92, 92, 28, -Math.PI * 0.4, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(54, 92, 42, 7);
      ctx.save();
      ctx.translate(76, 62);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.fillRect(-10, -26, 20, 44);
      ctx.strokeRect(-10, -26, 20, 44);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-7, -38, 14, 12);
      ctx.restore();
      break;
    }
    case 'telescope': {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(80, 82);
      ctx.lineTo(54, 134);
      ctx.moveTo(80, 82);
      ctx.lineTo(80, 136);
      ctx.moveTo(80, 82);
      ctx.lineTo(106, 134);
      ctx.stroke();
      ctx.save();
      ctx.translate(80, 70);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.fillRect(-44, -11, 84, 22);
      ctx.strokeRect(-44, -11, 84, 22);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(32, -13, 14, 26);
      ctx.restore();
      break;
    }
    case 'hourglass': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(48, 30, 64, 10);
      ctx.fillRect(48, 120, 64, 10);
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(56, 40);
      ctx.lineTo(104, 40);
      ctx.lineTo(84, 80);
      ctx.lineTo(104, 120);
      ctx.lineTo(56, 120);
      ctx.lineTo(76, 80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(62, 118);
      ctx.lineTo(98, 118);
      ctx.lineTo(80, 94);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'dictionary': {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(44, 30, 72, 100, 8);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(52, 36, 58, 88);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(56, 30, 60, 94);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('A-Z', 86, 84);
      break;
    }
    case 'desk_lamp': {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(56, 122, 48, 10);
      ctx.fillRect(76, 68, 8, 56);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(44, 72);
      ctx.lineTo(116, 72);
      ctx.lineTo(98, 42);
      ctx.lineTo(62, 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(80, 75, 11, 0, Math.PI);
      ctx.fill();
      break;
    }
    case 'trophy': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(58, 118, 44, 14);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(74, 94, 12, 24);
      ctx.beginPath();
      ctx.arc(80, 62, 28, 0, Math.PI);
      ctx.fillRect(52, 38, 56, 26);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(52, 58, 14, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(108, 58, 14, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      break;
    }
    case 'guitar':
    case 'violin': {
      const isViolin = vocabId === 'violin';
      ctx.fillStyle = isViolin ? '#b45309' : '#d97706';
      ctx.beginPath();
      ctx.arc(80, 104, 26, 0, Math.PI * 2);
      ctx.arc(80, 74, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.fillRect(75, 22, 10, 48);
      ctx.beginPath();
      ctx.arc(80, 86, 8, 0, Math.PI * 2);
      ctx.fill();
      if (isViolin) {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(42, 110);
        ctx.lineTo(118, 58);
        ctx.stroke();
      }
      break;
    }
    case 'paint_palette': {
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(80, 82, 46, 36, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(102, 92, 9, 0, Math.PI * 2);
      ctx.fill();
      const dots: Array<[number, number, string]> = [
        [54, 76, '#ef4444'],
        [66, 58, '#3b82f6'],
        [88, 56, '#10b981'],
        [104, 68, '#a855f7'],
        [68, 98, '#facc15']
      ];
      dots.forEach(([dx, dy, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(dx, dy, 8, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'camera': {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(36, 52, 88, 64, 12);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(48, 42, 18, 10);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(80, 84, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(80, 84, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'magnifying_glass': {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(96, 96);
      ctx.lineTo(126, 126);
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(68, 68, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'compass': {
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(80, 84, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(80, 84, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(80, 52);
      ctx.lineTo(90, 84);
      ctx.lineTo(70, 84);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(80, 116);
      ctx.lineTo(90, 84);
      ctx.lineTo(70, 84);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'binoculars': {
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.roundRect(38, 44, 32, 74, 10);
      ctx.roundRect(90, 44, 32, 74, 10);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(66, 68, 28, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(54, 114, 12, 0, Math.PI * 2);
      ctx.arc(106, 114, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'headphones': {
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(80, 82, 38, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#5b21b6';
      ctx.beginPath();
      ctx.roundRect(32, 76, 22, 42, 10);
      ctx.roundRect(106, 76, 22, 42, 10);
      ctx.fill();
      break;
    }
    case 'alarm_clock': {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(50, 44, 16, 0, Math.PI * 2);
      ctx.arc(110, 44, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(80, 86, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(80, 86, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(80, 86);
      ctx.lineTo(80, 64);
      ctx.moveTo(80, 86);
      ctx.lineTo(98, 86);
      ctx.stroke();
      break;
    }
    case 'graduation_cap': {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(80, 42);
      ctx.lineTo(134, 68);
      ctx.lineTo(80, 94);
      ctx.lineTo(26, 68);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(54, 86, 52, 26);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(80, 68);
      ctx.lineTo(118, 82);
      ctx.lineTo(118, 114);
      ctx.stroke();
      break;
    }
    case 'abacus': {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 8;
      ctx.strokeRect(36, 40, 88, 80);
      const cols = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];
      for (let r = 0; r < 4; r++) {
        const y = 54 + r * 18;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(120, y);
        ctx.stroke();
        for (let b = 0; b < 4; b++) {
          ctx.fillStyle = cols[r];
          ctx.beginPath();
          ctx.arc(52 + b * 18, y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'calculator': {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(44, 28, 72, 104, 12);
      ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.fillRect(54, 40, 52, 22);
      for (let r = 0; r < 3; r++) {
        for (let cIdx = 0; cIdx < 3; cIdx++) {
          ctx.fillStyle = r === 2 && cIdx === 2 ? '#f97316' : '#cbd5e1';
          ctx.fillRect(54 + cIdx * 19, 72 + r * 18, 14, 12);
        }
      }
      break;
    }
    case 'backpack': {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.roundRect(44, 44, 72, 84, 24);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.roundRect(54, 82, 52, 36, 12);
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(80, 44, 14, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'treasure_chest': {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.roundRect(36, 54, 88, 68, 14);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(36, 82, 88, 8);
      ctx.fillRect(50, 54, 10, 68);
      ctx.fillRect(100, 54, 10, 68);
      ctx.fillRect(73, 76, 14, 20);
      break;
    }
    case 'laptop': {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(40, 40, 80, 54, 8);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(46, 46, 68, 42);
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(28, 96);
      ctx.lineTo(132, 96);
      ctx.lineTo(122, 114);
      ctx.lineTo(38, 114);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'microphone': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(58, 122, 44, 10);
      ctx.fillRect(76, 86, 8, 38);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.roundRect(64, 34, 32, 50, 16);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(64, 56, 32, 6);
      break;
    }
    case 'drum': {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(40, 60, 80, 52);
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(80, 60, 40, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(44, 66);
      ctx.lineTo(60, 108);
      ctx.lineTo(80, 66);
      ctx.lineTo(100, 108);
      ctx.lineTo(116, 66);
      ctx.stroke();
      break;
    }
    case 'saxophone': {
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(64, 36);
      ctx.lineTo(76, 104);
      ctx.arc(92, 104, 16, Math.PI, 0, true);
      ctx.stroke();
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.arc(108, 88, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'teapot': {
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.arc(80, 88, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0d9488';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(110, 84);
      ctx.quadraticCurveTo(132, 64, 130, 54);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(48, 86, 16, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(80, 50, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'coffee_mug': {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.roundRect(46, 52, 56, 68, 10);
      ctx.fill();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(102, 86, 18, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      break;
    }
    case 'water_bottle': {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(56, 48, 48, 82, 12);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(66, 30, 28, 18);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(56, 76, 48, 16);
      break;
    }
    case 'umbrella': {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(80, 44);
      ctx.lineTo(80, 118);
      ctx.arc(70, 118, 10, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#db2777';
      ctx.beginPath();
      ctx.arc(80, 76, 46, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'lantern': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(52, 118, 56, 12);
      ctx.fillRect(56, 44, 48, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(60, 54, 40, 64);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 5;
      ctx.strokeRect(60, 54, 40, 64);
      break;
    }
    case 'flashlight': {
      ctx.save();
      ctx.translate(80, 82);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-42, -12, 56, 24);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(14, -18, 22, 36);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(36, -18);
      ctx.lineTo(58, -30);
      ctx.lineTo(58, 30);
      ctx.lineTo(36, 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'typewriter': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(56, 32, 48, 38);
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.roundRect(38, 66, 84, 54, 12);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(48, 96, 64, 16);
      break;
    }
    case 'chessboard': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(36, 36, 88, 88);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#fffbeb' : '#1e293b';
          ctx.fillRect(44 + col * 18, 44 + r * 18, 18, 18);
        }
      }
      break;
    }
    case 'rubiks_cube': {
      const cubeColors = ['#ef4444', '#3b82f6', '#facc15', '#10b981', '#f97316', '#ffffff', '#3b82f6', '#ef4444', '#10b981'];
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(40, 40, 80, 80);
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillStyle = cubeColors[r * 3 + col];
          ctx.fillRect(44 + col * 25, 44 + r * 25, 22, 22);
        }
      }
      break;
    }
    case 'soccer_ball': {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(80, 80, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      [
        [80, 80, 12],
        [80, 48, 8],
        [52, 68, 8],
        [108, 68, 8],
        [62, 104, 8],
        [98, 104, 8]
      ].forEach(([px, py, pr]) => {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'basketball': {
      ctx.fillStyle = '#ea580c';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(80, 80, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(38, 80);
      ctx.lineTo(122, 80);
      ctx.moveTo(80, 38);
      ctx.lineTo(80, 122);
      ctx.stroke();
      break;
    }
    case 'tennis_racket': {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(80, 96);
      ctx.lineTo(80, 134);
      ctx.stroke();
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(80, 62, 28, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(110, 112, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'skateboard': {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.roundRect(26, 70, 108, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(48, 102, 10, 0, Math.PI * 2);
      ctx.arc(112, 102, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bicycle_helmet': {
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(80, 88, 44, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(36, 86, 88, 10);
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(34, 110);
      ctx.lineTo(34, 54);
      ctx.lineTo(58, 78);
      ctx.lineTo(80, 44);
      ctx.lineTo(102, 78);
      ctx.lineTo(126, 54);
      ctx.lineTo(126, 110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(80, 94, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'eyeglasses': {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 7;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(54, 82, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(106, 82, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(76, 82);
      ctx.lineTo(84, 82);
      ctx.stroke();
      break;
    }
    case 'wristwatch': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(66, 26, 28, 108);
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(80, 80, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(80, 80, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, 80);
      ctx.lineTo(80, 66);
      ctx.moveTo(80, 80);
      ctx.lineTo(92, 80);
      ctx.stroke();
      break;
    }
    case 'key': {
      ctx.strokeStyle = '#d97706';
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(54, 80, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(74, 80);
      ctx.lineTo(126, 80);
      ctx.moveTo(108, 80);
      ctx.lineTo(108, 98);
      ctx.moveTo(122, 80);
      ctx.lineTo(122, 98);
      ctx.stroke();
      break;
    }
    case 'padlock': {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(80, 64, 22, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.roundRect(48, 64, 64, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(80, 88, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'scissors': {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(62, 92);
      ctx.lineTo(116, 40);
      ctx.moveTo(98, 92);
      ctx.lineTo(44, 40);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(56, 108, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(104, 108, 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'stapler': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(36, 102, 88, 12);
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(36, 94);
      ctx.lineTo(124, 94);
      ctx.lineTo(124, 68);
      ctx.lineTo(46, 56);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'pencil_holder': {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(58, 34, 10, 50);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(75, 28, 10, 56);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(92, 36, 10, 48);
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.roundRect(50, 72, 60, 58, 8);
      ctx.fill();
      break;
    }
    case 'ruler': {
      ctx.save();
      ctx.translate(80, 80);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 3;
      ctx.fillRect(-54, -16, 108, 32);
      ctx.strokeRect(-54, -16, 108, 32);
      for (let i = -44; i <= 44; i += 11) {
        ctx.beginPath();
        ctx.moveTo(i, -16);
        ctx.lineTo(i, i % 22 === 0 ? 0 : -8);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'bell': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(74, 28, 12, 30);
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(46, 112);
      ctx.lineTo(114, 112);
      ctx.lineTo(98, 56);
      ctx.lineTo(62, 56);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(80, 116, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sailboat': {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(36, 104);
      ctx.lineTo(124, 104);
      ctx.lineTo(106, 126);
      ctx.lineTo(54, 126);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(77, 34, 6, 70);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(83, 36);
      ctx.lineTo(122, 96);
      ctx.lineTo(83, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(75, 46);
      ctx.lineTo(44, 96);
      ctx.lineTo(75, 96);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'watering_can': {
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.roundRect(52, 64, 52, 56, 10);
      ctx.fill();
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(102, 96);
      ctx.lineTo(132, 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(52, 88, 18, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      break;
    }
    case 'first_aid_kit': {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(38, 52, 84, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(72, 66, 16, 40);
      ctx.fillRect(60, 78, 40, 16);
      break;
    }
    default: {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(80, 80, 36, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
  const url = c.toDataURL('image/png');
  vocabPictureDataUrlCache.set(vocabId, url);
  return url;
}

// ============================================================================
// 1. HERITAGE BOOKSHOP EXTERIOR ARCHITECTURAL FACADE (FOR north_bookshop)
// ============================================================================
function createStripedBookshopAwningTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const stripeCount = 12;
  const sw = c.width / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#14532d' : '#fef3c7';
    ctx.fillRect(i * sw, 0, sw + 1, 128);
  }
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 114, 512, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBookshopAFrameChalkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 384, 512);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 356, 484);

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ERA BOOKSHOP', 192, 74);

  ctx.fillStyle = '#34d399';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('50+ VOCAB OBJECTS!', 192, 128);

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 156);
  ctx.lineTo(342, 156);
  ctx.stroke();

  const lines = [
    '1. Step Inside the Shop',
    '2. Meet Staff Ms. Clara',
    '3. "Where’s the globe?"',
    '4. Click 10 Shelf Objects',
    '5. Earn +$150 & XP!'
  ];
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 192, 212 + idx * 52);
  });

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('★ OPEN DAILY • COME IN! ★', 192, 466);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildBookshopExteriorDetails(
  bGroup: THREE.Group,
  b: { id: string; w: number; d: number; h: number; frontDir: 1 | -1 },
  frontZ: number,
  clickableBuildingMeshes: THREE.Object3D[],
  isBackSide = false
) {
  const forestGreenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.42, metalness: 0.15 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.52 });
  const goldBrassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 });
  const creamPageMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.55 });
  const stripedAwningMat = new THREE.MeshStandardMaterial({
    map: createStripedBookshopAwningTexture(),
    roughness: 0.5
  });
  const displayGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.18,
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });
  const bookColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0xdb2777, 0x0284c7];

  const registerClick = (obj: THREE.Object3D) => {
    obj.userData = { buildingId: b.id, entrySide: isBackSide ? 'back' : 'front' };
    clickableBuildingMeshes.push(obj);
  };

  // 1. GRAND 3D SCULPTED OPEN-BOOK & GOLDEN QUILL ROOFTOP MONUMENT + STACKED BOOKS
  if (!isBackSide) {
    const roofCrest = new THREE.Group();
    roofCrest.position.set(0, b.h + 1.95, frontZ - 0.15 * b.frontDir);

    const crestPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 1.35), forestGreenMat);
    const crestTrim = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.48), goldBrassMat);
    crestTrim.position.y = 0.24;
    roofCrest.add(crestPlinth, crestTrim);
    registerClick(crestPlinth);

    [-1, 1].forEach((side) => {
      const coverWing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.35, 0.18), walnutMat);
      coverWing.position.set(side * 1.02, 1.48, 0);
      coverWing.rotation.y = -side * 0.24;
      const pageWing = new THREE.Mesh(new THREE.BoxGeometry(1.98, 2.18, 0.22), creamPageMat);
      pageWing.position.set(side * 0.96, 1.48, 0.12);
      pageWing.rotation.y = -side * 0.24;
      registerClick(coverWing);
      registerClick(pageWing);
      roofCrest.add(coverWing, pageWing);

      for (let ln = 0; ln < 4; ln++) {
        const lineBar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.09, 0.04), goldBrassMat);
        lineBar.position.set(side * 0.96, 1.95 - ln * 0.34, 0.26);
        lineBar.rotation.y = -side * 0.24;
        roofCrest.add(lineBar);
      }
    });

    const centerSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.4, 12), goldBrassMat);
    centerSpine.position.set(0, 1.48, -0.05);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.06), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    ribbon.position.set(0.12, 0.55, 0.28);
    ribbon.rotation.z = 0.15;
    roofCrest.add(centerSpine, ribbon);

    [-5.6, 5.6].forEach((stackX, sIdx) => {
      for (let k = 0; k < 3; k++) {
        const bkW = 2.6 - k * 0.22;
        const bkH = 0.46;
        const bkD = 1.75 - k * 0.12;
        const bkCover = new THREE.Mesh(
          new THREE.BoxGeometry(bkW, bkH, bkD),
          new THREE.MeshStandardMaterial({ color: bookColors[(sIdx * 3 + k) % bookColors.length], roughness: 0.42 })
        );
        bkCover.position.set(stackX, 0.25 + k * 0.48, 0);
        bkCover.rotation.y = (k - 1) * 0.14;
        const bkPages = new THREE.Mesh(new THREE.BoxGeometry(bkW - 0.18, bkH - 0.1, bkD + 0.04), creamPageMat);
        bkPages.position.copy(bkCover.position);
        bkPages.rotation.y = bkCover.rotation.y;
        registerClick(bkCover);
        roofCrest.add(bkCover, bkPages);
      }
    });

    bGroup.add(roofCrest);
  }

  // 2. LEFT & RIGHT STOREFRONT BAY DISPLAY WINDOWS WITH MINIATURE 3D BOOKSHELVES, GLOBE & READING LAMP
  [-5.75, 5.75].forEach((wx, wIdx) => {
    const bayGroup = new THREE.Group();
    bayGroup.position.set(wx, 3.85, frontZ + 0.22 * b.frontDir);
    if (b.frontDir === -1) {
      bayGroup.rotation.y = Math.PI;
    }

    const backBox = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 3.7, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 })
    );
    backBox.position.z = -0.18;
    registerClick(backBox);

    const interiorBack = new THREE.Mesh(
      new THREE.BoxGeometry(3.75, 3.35, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    interiorBack.position.z = -0.12;
    bayGroup.add(backBox, interiorBack);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.26, 0.74), forestGreenMat);
    topBar.position.y = 1.75;
    const botSill = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 0.88), walnutMat);
    botSill.position.y = -1.78;
    const brassSillLip = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.08, 0.92), goldBrassMat);
    brassSillLip.position.y = -1.62;
    [-1.98, 1.98].forEach((sx) => {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.72), forestGreenMat);
      sideBar.position.x = sx;
      bayGroup.add(sideBar);
    });
    bayGroup.add(topBar, botSill, brassSillLip);

    [-0.95, 0.25].forEach((sy, shelfIdx) => {
      const shelfPlank = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.12, 0.48), oakMat);
      shelfPlank.position.set(0, sy, 0.05);
      bayGroup.add(shelfPlank);

      for (let bi = 0; bi < 8; bi++) {
        const bx = -1.45 + bi * 0.41;
        if (shelfIdx === 1 && Math.abs(bx) < 0.55) continue;
        const bh = 0.56 + ((bi + wIdx) % 3) * 0.09;
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, bh, 0.32),
          new THREE.MeshStandardMaterial({
            color: bookColors[(wIdx * 5 + shelfIdx * 3 + bi) % bookColors.length],
            roughness: 0.45
          })
        );
        bk.position.set(bx, sy + 0.06 + bh / 2, 0.08);
        if (bi === 3 || bi === 6) bk.rotation.z = 0.12;
        bayGroup.add(bk);
      }
    });

    if (wIdx === 0) {
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), goldBrassMat);
      lBase.position.set(0, 0.35, 0.08);
      const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 8), goldBrassMat);
      lStem.position.set(0, 0.62, 0.08);
      const lShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.24, 12),
        new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x10b981, emissiveIntensity: 0.6 })
      );
      lShade.position.set(0, 0.88, 0.08);
      bayGroup.add(lBase, lStem, lShade);
    } else {
      const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 12), goldBrassMat);
      gBase.position.set(0, 0.36, 0.08);
      const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 18), goldBrassMat);
      gRing.position.set(0, 0.72, 0.08);
      const gSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      gSphere.position.set(0, 0.72, 0.08);
      bayGroup.add(gBase, gRing, gSphere);
    }

    const frontPane = new THREE.Mesh(new THREE.BoxGeometry(3.75, 3.35, 0.06), displayGlassMat);
    frontPane.position.z = 0.28;
    registerClick(frontPane);
    bayGroup.add(frontPane);

    const awningSlope = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.16, 1.35), stripedAwningMat);
    awningSlope.position.set(0, 2.12, 0.52);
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
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), forestGreenMat);
    cap.position.set(lx, 4.44, frontZ + 0.36 * b.frontDir);
    bGroup.add(bracket, lantern, cap);
  });

  // 4. OUTDOOR SIDEWALK BOOK BROWSING CART (LEFT) & CHALKBOARD A-FRAME SIGN (RIGHT)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(-4.65, 0.42, frontZ + 1.25 * b.frontDir);
  const cartTray = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 1.05), walnutMat);
  cartTray.position.y = 0.65;
  registerClick(cartTray);
  cartGroup.add(cartTray);
  [-0.85, 0.85].forEach((cx) => {
    [-0.4, 0.4].forEach((cz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.45, 8), walnutMat);
      post.position.set(cx, 0.72, cz);
      cartGroup.add(post);
    });
  });
  const cartRoof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 1.18), stripedAwningMat);
  cartRoof.position.y = 1.48;
  cartGroup.add(cartRoof);
  for (let cb = 0; cb < 7; cb++) {
    const cBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.42, 0.56),
      new THREE.MeshStandardMaterial({ color: bookColors[cb % bookColors.length], roughness: 0.48 })
    );
    cBook.position.set(-0.72 + cb * 0.24, 0.94, 0);
    cBook.rotation.z = (cb % 2 === 0 ? 1 : -1) * 0.08;
    registerClick(cBook);
    cartGroup.add(cBook);
  }
  bGroup.add(cartGroup);

  const aFrameGroup = new THREE.Group();
  aFrameGroup.position.set(4.55, 0.42, frontZ + 1.28 * b.frontDir);
  aFrameGroup.rotation.y = b.frontDir === -1 ? Math.PI + 0.22 : -0.22;
  const chalkTex = createBookshopAFrameChalkTexture();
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
}

// ============================================================================
// 2. BOOKSHOP INTERIOR & 52 INTERACTIVE 3D VOCABULARY OBJECTS ON SHELVES
// ============================================================================
export interface BookshopInteriorHandle {
  updateSessionVisuals: (
    targetItem: BookshopVocabItem | null,
    currentIndex: number,
    totalCount: number,
    foundIds: string[],
    hintActive: boolean,
    staffSpeechLine: string,
    completedAll: boolean
  ) => void;
  flashWrongClickedItem: (vocabId: string) => void;
  triggerStaffWave: () => void;
  updateAnimation: (elapsed: number, dt: number) => void;
}

function createVocabFloatingBadgeTexture(
  word: string,
  phonetic: string,
  isFound: boolean
): THREE.CanvasTexture {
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
  ctx.font = '900 42px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${isFound ? '✅ ' : ''}${word.toUpperCase()}`, 256, 70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// CUSTOM 3D SCULPTOR FOR ALL 52 VOCABULARY OBJECTS
// ============================================================================
function sculptVocabularyObject3D(vocabId: string): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.82 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.5 });
  const glassCyanMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.28,
    roughness: 0.1,
    metalness: 0.25,
    transparent: true,
    opacity: 0.72
  });

  switch (vocabId) {
    case 'globe': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.12, 18), brassMat);
      base.position.y = 0.06;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.26, 12), brassMat);
      stem.position.y = 0.22;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 10, 28), brassMat);
      ring.position.y = 0.72;
      ring.rotation.z = 0.32;
      const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 8), brassMat);
      axis.position.y = 0.72;
      axis.rotation.z = 0.32;
      const ocean = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 22, 18),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      ocean.position.y = 0.72;
      const landMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
      [
        [0.24, 0.84, 0.22, 0.17],
        [-0.26, 0.68, 0.24, 0.16],
        [0.12, 0.56, -0.32, 0.18],
        [-0.18, 0.86, -0.24, 0.14]
      ].forEach(([lx, ly, lz, lr]) => {
        const continent = new THREE.Mesh(new THREE.SphereGeometry(lr, 10, 8), landMat);
        continent.position.set(lx, ly, lz);
        g.add(continent);
      });
      g.add(base, stem, ring, axis, ocean);
      break;
    }

    case 'microscope': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.62), darkMetalMat);
      base.position.y = 0.05;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.45, 12), chromeMat);
      pillar.position.set(0, 0.26, -0.18);
      const arm = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 10, 18, Math.PI), chromeMat);
      arm.rotation.y = Math.PI / 2;
      arm.position.set(0, 0.62, -0.12);
      const stage = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), darkMetalMat);
      stage.position.set(0, 0.46, 0.04);
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.12), glassCyanMat);
      slide.position.set(0, 0.5, 0.04);
      const bodyTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.52, 14),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
      );
      bodyTube.position.set(0, 0.88, 0.05);
      bodyTube.rotation.x = 0.26;
      const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 12), darkMetalMat);
      eyepiece.position.set(0, 1.15, 0.12);
      eyepiece.rotation.x = 0.26;
      const lens1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.16, 10), brassMat);
      lens1.position.set(0, 0.62, 0.02);
      g.add(base, pillar, arm, stage, slide, bodyTube, eyepiece, lens1);
      break;
    }

    case 'telescope': {
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.88, 8), woodMat);
        leg.position.set(Math.sin(ang) * 0.22, 0.4, Math.cos(ang) * 0.22);
        leg.rotation.z = -Math.sin(ang) * 0.28;
        leg.rotation.x = Math.cos(ang) * 0.28;
        g.add(leg);
      }
      const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12), brassMat);
      mount.position.y = 0.82;
      const mainTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.135, 1.12, 16),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25 })
      );
      mainTube.position.set(0, 1.02, 0.04);
      mainTube.rotation.x = 1.12;
      const brassHood = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.24, 16), brassMat);
      brassHood.position.set(0, 1.24, 0.48);
      brassHood.rotation.x = 1.12;
      const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.04, 16), glassCyanMat);
      lensGlass.position.set(0, 1.29, 0.58);
      lensGlass.rotation.x = 1.12;
      g.add(mount, mainTube, brassHood, lensGlass);
      break;
    }

    case 'hourglass': {
      const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18), darkWoodMat);
      botCap.position.y = 0.04;
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18), darkWoodMat);
      topCap.position.y = 0.96;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.9, 8), brassMat);
        post.position.set(Math.cos(a) * 0.28, 0.5, Math.sin(a) * 0.28);
        g.add(post);
      }
      const botBulb = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 16), glassCyanMat);
      botBulb.position.y = 0.29;
      const topBulb = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 16), glassCyanMat);
      topBulb.rotation.x = Math.PI;
      topBulb.position.y = 0.71;
      const sandMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.45 });
      const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 14), sandMat);
      sandBot.position.y = 0.21;
      g.add(botCap, topCap, botBulb, topBulb, sandBot);
      break;
    }

    case 'dictionary': {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.54), woodMat);
      stand.position.y = 0.07;
      stand.rotation.x = 0.22;
      const coverMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42 });
      const leftCover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.62), coverMat);
      leftCover.position.set(-0.23, 0.2, 0);
      leftCover.rotation.z = -0.18;
      leftCover.rotation.x = 0.22;
      const rightCover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.62), coverMat);
      rightCover.position.set(0.23, 0.2, 0);
      rightCover.rotation.z = 0.18;
      rightCover.rotation.x = 0.22;
      const leftPages = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.58), creamMat);
      leftPages.position.set(-0.22, 0.27, 0);
      leftPages.rotation.z = -0.18;
      leftPages.rotation.x = 0.22;
      const rightPages = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.58), creamMat);
      rightPages.position.set(0.22, 0.27, 0);
      rightPages.rotation.z = 0.18;
      rightPages.rotation.x = 0.22;
      g.add(stand, leftCover, rightCover, leftPages, rightPages);
      break;
    }

    case 'desk_lamp': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.1, 18), brassMat);
      base.position.y = 0.05;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.68, 12), brassMat);
      stem.position.y = 0.42;
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.34, 0.26, 16, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({
          color: 0x059669,
          emissive: 0x10b981,
          emissiveIntensity: 0.55,
          roughness: 0.22
        })
      );
      shade.rotation.z = Math.PI / 2;
      shade.rotation.y = Math.PI / 2;
      shade.position.set(0, 0.78, 0.06);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      bulb.position.set(0, 0.72, 0.06);
      g.add(base, stem, shade, bulb);
      break;
    }

    case 'trophy': {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.44), darkMetalMat);
      plinth.position.y = 0.11;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.28, 14), brassMat);
      stem.position.y = 0.38;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.14, 0.52, 20), brassMat);
      cup.position.y = 0.78;
      [-0.28, 0.28].forEach((hx) => {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 18), brassMat);
        handle.position.set(hx, 0.8, 0);
        g.add(handle);
      });
      g.add(plinth, stem, cup);
      break;
    }

    case 'guitar':
    case 'violin': {
      const isViolin = vocabId === 'violin';
      const bodyMat = new THREE.MeshStandardMaterial({
        color: isViolin ? 0x9a3412 : 0xd97706,
        roughness: 0.38
      });
      const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 22), bodyMat);
      lowerBout.rotation.x = Math.PI / 2;
      lowerBout.position.set(0, 0.38, 0);
      const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20), bodyMat);
      upperBout.rotation.x = Math.PI / 2;
      upperBout.position.set(0, 0.68, 0);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 16), darkWoodMat);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(0, 0.58, 0.01);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.06), darkWoodMat);
      neck.position.set(0, 1.06, 0.02);
      g.add(lowerBout, upperBout, hole, neck);
      if (isViolin) {
        const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 8), woodMat);
        bow.rotation.z = -0.9;
        bow.position.set(0.08, 0.56, 0.12);
        g.add(bow);
      }
      break;
    }

    case 'paint_palette': {
      const board = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24), woodMat);
      board.position.y = 0.26;
      board.rotation.x = 0.42;
      const dabs: Array<[number, number, number]> = [
        [-0.24, -0.12, 0xef4444],
        [-0.14, -0.28, 0xf97316],
        [0.05, -0.3, 0xfacc15],
        [0.24, -0.2, 0x22c55e],
        [0.28, 0.02, 0x0ea5e9],
        [-0.22, 0.15, 0xa855f7]
      ];
      dabs.forEach(([dx, dz, col]) => {
        const dab = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 12, 10),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.28 })
        );
        dab.position.set(dx, 0.29 - dz * 0.4, dz);
        g.add(dab);
      });
      g.add(board);
      break;
    }

    case 'camera': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.3), darkMetalMat);
      body.position.y = 0.26;
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.3), chromeMat);
      topPlate.position.y = 0.52;
      const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.28, 20), chromeMat);
      lensBarrel.rotation.x = Math.PI / 2;
      lensBarrel.position.set(0, 0.28, 0.24);
      const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 18), glassCyanMat);
      lensGlass.rotation.x = Math.PI / 2;
      lensGlass.position.set(0, 0.28, 0.24);
      const shutterBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
      );
      shutterBtn.position.set(0.22, 0.59, 0.04);
      g.add(body, topPlate, lensBarrel, lensGlass, shutterBtn);
      break;
    }

    case 'magnifying_glass': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.52, 12), darkWoodMat);
      handle.position.set(-0.22, 0.24, 0);
      handle.rotation.z = -0.68;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.042, 12, 28), brassMat);
      rim.position.set(0.14, 0.62, 0);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 24), glassCyanMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0.14, 0.62, 0);
      g.add(handle, rim, lens);
      break;
    }

    case 'compass': {
      const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.14, 24), brassMat);
      caseBody.position.y = 0.18;
      caseBody.rotation.x = 0.35;
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.15, 24), creamMat);
      dial.position.y = 0.19;
      dial.rotation.x = 0.35;
      const northNeedle = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      );
      northNeedle.rotation.x = -Math.PI / 2 + 0.35;
      northNeedle.position.set(0, 0.31, -0.12);
      g.add(caseBody, dial, northNeedle);
      break;
    }

    case 'binoculars': {
      const barrelMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4, metalness: 0.3 });
      [-0.18, 0.18].forEach((bx) => {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.56, 16), barrelMat);
        tube.rotation.x = Math.PI / 2 - 0.18;
        tube.position.set(bx, 0.24, 0);
        const frontGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), glassCyanMat);
        frontGlass.rotation.x = Math.PI / 2 - 0.18;
        frontGlass.position.set(bx, 0.29, 0.28);
        g.add(tube, frontGlass);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.16), darkMetalMat);
      bridge.position.set(0, 0.24, -0.04);
      g.add(bridge);
      break;
    }

    case 'headphones': {
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35, metalness: 0.3 });
      const headband = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 12, 24, Math.PI), bandMat);
      headband.position.y = 0.42;
      [-0.32, 0.32].forEach((ex) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 18), bandMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(ex, 0.34, 0);
        g.add(cup);
      });
      g.add(headband);
      break;
    }

    case 'alarm_clock': {
      const redMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, metalness: 0.25 });
      const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 24), redMat);
      clockBody.rotation.x = Math.PI / 2;
      clockBody.position.y = 0.42;
      const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.19, 24), creamMat);
      clockFace.rotation.x = Math.PI / 2;
      clockFace.position.y = 0.42;
      [-0.24, 0.24].forEach((bx, idx) => {
        const bell = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
          brassMat
        );
        bell.position.set(bx, 0.74, 0);
        bell.rotation.z = idx === 0 ? 0.45 : -0.45;
        g.add(bell);
      });
      g.add(clockBody, clockFace);
      break;
    }

    case 'graduation_cap': {
      const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55 });
      const skullCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.22, 18), navyMat);
      skullCap.position.y = 0.15;
      const mortarboard = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.74), navyMat);
      mortarboard.position.y = 0.28;
      mortarboard.rotation.y = Math.PI / 4;
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.26, 8), brassMat);
      tassel.position.set(0.32, 0.16, 0.18);
      g.add(skullCap, mortarboard, tassel);
      break;
    }

    case 'abacus': {
      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.12), woodMat);
      leftPost.position.set(-0.36, 0.34, 0);
      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.12), woodMat);
      rightPost.position.set(0.36, 0.34, 0);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.12), woodMat);
      topBar.position.set(0, 0.64, 0);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.12), woodMat);
      botBar.position.set(0, 0.04, 0);
      g.add(leftPost, rightPost, topBar, botBar);
      const beadColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6];
      for (let r = 0; r < 4; r++) {
        const ry = 0.18 + r * 0.12;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.68, 8), chromeMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(0, ry, 0);
        g.add(rod);
        for (let b = 0; b < 5; b++) {
          const bead = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 10, 8),
            new THREE.MeshStandardMaterial({ color: beadColors[r], roughness: 0.35 })
          );
          bead.position.set(-0.22 + b * 0.11, ry, 0);
          g.add(bead);
        }
      }
      break;
    }

    case 'calculator': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.72), darkMetalMat);
      body.position.y = 0.18;
      body.rotation.x = 0.35;
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.03, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x86efac, emissive: 0x22c55e, emissiveIntensity: 0.3 })
      );
      screen.position.set(0, 0.29, -0.18);
      screen.rotation.x = 0.35;
      g.add(body, screen);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const isEquals = r === 2 && c === 2;
          const btn = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.04, 0.09),
            new THREE.MeshStandardMaterial({ color: isEquals ? 0xf97316 : 0xe2e8f0 })
          );
          const bz = 0.0 + r * 0.13;
          btn.position.set(-0.14 + c * 0.14, 0.23 - bz * 0.36, bz);
          btn.rotation.x = 0.35;
          g.add(btn);
        }
      }
      break;
    }

    case 'backpack': {
      const packMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
      const pocketMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.55 });
      const mainBag = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.34), packMat);
      mainBag.position.y = 0.34;
      const topDome = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 16), packMat);
      topDome.rotation.x = Math.PI / 2;
      topDome.position.y = 0.65;
      const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.12), pocketMat);
      frontPocket.position.set(0, 0.24, 0.2);
      g.add(mainBag, topDome, frontPocket);
      break;
    }

    case 'treasure_chest': {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.48), woodMat);
      box.position.y = 0.21;
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.72, 16, 1, false, 0, Math.PI),
        woodMat
      );
      lid.rotation.z = Math.PI / 2;
      lid.position.y = 0.42;
      [-0.26, 0.26].forEach((sx) => {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.5), brassMat);
        band.position.set(sx, 0.22, 0);
        g.add(band);
      });
      const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.06), brassMat);
      lockPlate.position.set(0, 0.38, 0.25);
      g.add(box, lid, lockPlate);
      break;
    }

    case 'laptop': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.48), chromeMat);
      base.position.set(0, 0.04, 0.06);
      const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.32), darkMetalMat);
      keyboard.position.set(0, 0.045, 0.04);
      const screenBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.04), darkMetalMat);
      screenBack.position.set(0, 0.27, -0.18);
      screenBack.rotation.x = -0.22;
      const screenGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.4, 0.045),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
      );
      screenGlow.position.set(0, 0.27, -0.175);
      screenGlow.rotation.x = -0.22;
      g.add(base, keyboard, screenBack, screenGlow);
      break;
    }

    case 'microphone': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16), darkMetalMat);
      base.position.y = 0.04;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10), chromeMat);
      stand.position.y = 0.26;
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.16, 10, 16), chromeMat);
      head.position.y = 0.58;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.04, 16), darkMetalMat);
      band.position.y = 0.58;
      g.add(base, stand, head, band);
      break;
    }

    case 'drum': {
      const redShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.42, 20),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
      );
      redShell.position.y = 0.24;
      const topSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.05, 20), creamMat);
      topSkin.position.y = 0.44;
      const botRim = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.05, 20), brassMat);
      botRim.position.y = 0.05;
      [-0.14, 0.14].forEach((sx, idx) => {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), woodMat);
        stick.position.set(sx, 0.52, 0);
        stick.rotation.z = idx === 0 ? 1.15 : -1.15;
        g.add(stick);
      });
      g.add(redShell, topSkin, botRim);
      break;
    }

    case 'saxophone': {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 14), darkMetalMat);
      stand.position.y = 0.04;
      const bodyTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 0.65, 14), brassMat);
      bodyTube.position.set(-0.08, 0.45, 0);
      bodyTube.rotation.z = 0.18;
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.07, 10, 18, Math.PI), brassMat);
      bow.rotation.x = Math.PI;
      bow.position.set(0.06, 0.18, 0);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 16, 1, true), brassMat);
      bell.rotation.x = Math.PI;
      bell.position.set(0.2, 0.32, 0);
      g.add(stand, bodyTube, bow, bell);
      break;
    }

    case 'teapot': {
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.25 });
      const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), tealMat);
      potBody.scale.y = 0.85;
      potBody.position.y = 0.26;
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), brassMat);
      lid.position.y = 0.52;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 18), tealMat);
      handle.position.set(-0.28, 0.28, 0);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.32, 10), tealMat);
      spout.position.set(0.32, 0.32, 0);
      spout.rotation.z = -0.75;
      g.add(potBody, lid, handle, spout);
      break;
    }

    case 'coffee_mug': {
      const mugMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3 });
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.52, 18), mugMat);
      cup.position.y = 0.26;
      const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.53, 16), darkWoodMat);
      coffee.position.y = 0.265;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.038, 10, 18), mugMat);
      handle.position.set(0.24, 0.26, 0);
      g.add(cup, coffee, handle);
      break;
    }

    case 'water_bottle': {
      const bottleMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.3 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.58, 18), bottleMat);
      body.position.y = 0.29;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.14, 16), bottleMat);
      neck.position.y = 0.64;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 14), darkMetalMat);
      cap.position.y = 0.74;
      g.add(body, neck, cap);
      break;
    }

    case 'umbrella': {
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
        new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.45, side: THREE.DoubleSide })
      );
      canopy.position.y = 0.42;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 10), woodMat);
      shaft.position.y = 0.42;
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 14, Math.PI), woodMat);
      hook.rotation.x = Math.PI;
      hook.position.set(0.08, 0.08, 0);
      g.add(canopy, shaft, hook);
      break;
    }

    case 'lantern': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.1, 14), darkMetalMat);
      base.position.y = 0.05;
      const glowGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.46, 14),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
      );
      glowGlass.position.y = 0.33;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 14), darkMetalMat);
      cap.position.y = 0.65;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 16), brassMat);
      ring.position.y = 0.8;
      g.add(base, glowGlass, cap, ring);
      break;
    }

    case 'flashlight': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 16), darkMetalMat);
      handle.rotation.z = -0.95;
      handle.position.set(-0.08, 0.24, 0);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.22, 16), brassMat);
      head.rotation.z = -0.95;
      head.position.set(0.18, 0.42, 0);
      const lens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      lens.rotation.z = -0.95;
      lens.position.set(0.27, 0.49, 0);
      g.add(handle, head, lens);
      break;
    }

    case 'typewriter': {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.26, 0.48),
        new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35 })
      );
      body.position.y = 0.13;
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 12), darkMetalMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, 0.3, -0.14);
      const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.02), creamMat);
      paper.position.set(0, 0.46, -0.16);
      paper.rotation.x = -0.18;
      const keys = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.18), darkMetalMat);
      keys.position.set(0, 0.24, 0.18);
      keys.rotation.x = 0.32;
      g.add(body, roller, paper, keys);
      break;
    }

    case 'chessboard': {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), woodMat);
      board.position.y = 0.04;
      g.add(board);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const sq = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.03, 0.14),
            (r + c) % 2 === 0 ? creamMat : darkMetalMat
          );
          sq.position.set(-0.21 + c * 0.14, 0.09, -0.21 + r * 0.14);
          g.add(sq);
        }
      }
      // 4 Chess Pieces
      [-0.14, 0.14].forEach((px, idx) => {
        const piece = new THREE.Mesh(
          new THREE.ConeGeometry(0.055, 0.22, 10),
          idx === 0 ? creamMat : darkMetalMat
        );
        piece.position.set(px, 0.2, idx === 0 ? 0.14 : -0.14);
        g.add(piece);
      });
      break;
    }

    case 'rubiks_cube': {
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), darkMetalMat);
      core.position.y = 0.26;
      const faceColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xf97316, 0xffffff];
      const stickers = [
        new THREE.BoxGeometry(0.48, 0.4, 0.4),
        new THREE.BoxGeometry(0.4, 0.48, 0.4),
        new THREE.BoxGeometry(0.4, 0.4, 0.48)
      ];
      stickers.forEach((geo, idx) => {
        const m = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ color: faceColors[idx], roughness: 0.3 })
        );
        m.position.y = 0.26;
        g.add(m);
      });
      g.add(core);
      break;
    }

    case 'soccer_ball': {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
      );
      ball.position.y = 0.34;
      [
        [0, 0.34, 0.31],
        [0, 0.34, -0.31],
        [0.31, 0.34, 0],
        [-0.31, 0.34, 0],
        [0, 0.65, 0]
      ].forEach(([px, py, pz]) => {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), darkMetalMat);
        patch.position.set(px, py, pz);
        g.add(patch);
      });
      g.add(ball);
      break;
    }

    case 'basketball': {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 })
      );
      ball.position.y = 0.34;
      const seam1 = new THREE.Mesh(new THREE.TorusGeometry(0.322, 0.015, 8, 24), darkMetalMat);
      seam1.position.y = 0.34;
      const seam2 = seam1.clone();
      seam2.rotation.y = Math.PI / 2;
      g.add(ball, seam1, seam2);
      break;
    }

    case 'tennis_racket': {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.36, 10), woodMat);
      handle.position.set(0, 0.18, 0);
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.032, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.35 })
      );
      hoop.scale.y = 1.22;
      hoop.position.set(0, 0.64, 0);
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 })
      );
      ball.position.set(0.24, 0.1, 0.14);
      g.add(handle, hoop, ball);
      break;
    }

    case 'skateboard': {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.05, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 })
      );
      deck.position.y = 0.14;
      [-0.24, 0.24].forEach((wx) => {
        [-0.11, 0.11].forEach((wz) => {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), darkMetalMat);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(wx, 0.06, wz);
          g.add(wheel);
        });
      });
      g.add(deck);
      break;
    }

    case 'bicycle_helmet': {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
      );
      dome.position.y = 0.12;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.66), darkMetalMat);
      visor.position.y = 0.12;
      g.add(dome, visor);
      break;
    }

    case 'crown': {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.22, 18), brassMat);
      band.position.y = 0.13;
      const cushion = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
      );
      cushion.position.y = 0.22;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 8), brassMat);
        spike.position.set(Math.cos(a) * 0.26, 0.32, Math.sin(a) * 0.26);
        g.add(spike);
      }
      g.add(band, cushion);
      break;
    }

    case 'eyeglasses': {
      [-0.19, 0.19].forEach((lx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 10, 20), darkMetalMat);
        rim.position.set(lx, 0.24, 0.08);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 18), glassCyanMat);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(lx, 0.24, 0.08);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.38), darkMetalMat);
        arm.position.set(lx * 1.65, 0.24, -0.1);
        g.add(rim, lens, arm);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), darkMetalMat);
      bridge.position.set(0, 0.26, 0.08);
      g.add(bridge);
      break;
    }

    case 'wristwatch': {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 22), woodMat);
      strap.position.y = 0.26;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18), brassMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(0, 0.26, 0.22);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 18), creamMat);
      face.rotation.x = Math.PI / 2;
      face.position.set(0, 0.26, 0.22);
      g.add(strap, bezel, face);
      break;
    }

    case 'key': {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 10, 20), brassMat);
      bow.position.set(-0.2, 0.26, 0);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.52, 10), brassMat);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.set(0.16, 0.26, 0);
      const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.05), brassMat);
      tooth1.position.set(0.26, 0.17, 0);
      const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.05), brassMat);
      tooth2.position.set(0.36, 0.17, 0);
      g.add(bow, shaft, tooth1, tooth2);
      break;
    }

    case 'padlock': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.2), brassMat);
      body.position.y = 0.22;
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 10, 18, Math.PI), chromeMat);
      shackle.position.y = 0.44;
      const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12), darkMetalMat);
      keyhole.rotation.x = Math.PI / 2;
      keyhole.position.y = 0.22;
      g.add(body, shackle, keyhole);
      break;
    }

    case 'scissors': {
      const redLoopMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
      [-1, 1].forEach((side) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.03), chromeMat);
        blade.position.set(0, 0.38, 0);
        blade.rotation.z = side * 0.38;
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 18), redLoopMat);
        loop.position.set(side * 0.14, 0.14, 0);
        g.add(blade, loop);
      });
      break;
    }

    case 'stapler': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.2), darkMetalMat);
      base.position.y = 0.04;
      const topArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.14, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
      );
      topArm.position.set(0, 0.22, 0);
      topArm.rotation.z = -0.14;
      g.add(base, topArm);
      break;
    }

    case 'pencil_holder': {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.19, 0.44, 18),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
      );
      cup.position.y = 0.22;
      const penCols = [0xef4444, 0xfacc15, 0x3b82f6, 0xa855f7];
      penCols.forEach((col, idx) => {
        const pen = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 0.38, 10),
          new THREE.MeshStandardMaterial({ color: col })
        );
        pen.position.set(-0.09 + idx * 0.06, 0.46, (idx % 2 === 0 ? 1 : -1) * 0.04);
        pen.rotation.z = (idx - 1.5) * 0.14;
        g.add(pen);
      });
      g.add(cup);
      break;
    }

    case 'ruler': {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.18, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
      );
      bar.position.y = 0.22;
      bar.rotation.z = 0.25;
      for (let i = -3; i <= 3; i++) {
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.07), darkMetalMat);
        tick.position.set(i * 0.1, 0.25 + i * 0.025, 0);
        tick.rotation.z = 0.25;
        g.add(tick);
      }
      g.add(bar);
      break;
    }

    case 'bell': {
      const dome = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 18), brassMat);
      dome.position.y = 0.25;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.28, 12), darkWoodMat);
      handle.position.y = 0.56;
      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brassMat);
      clapper.position.y = 0.08;
      g.add(dome, handle, clapper);
      break;
    }

    case 'sailboat': {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.26), woodMat);
      hull.position.y = 0.09;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8), darkWoodMat);
      mast.position.y = 0.48;
      const sail = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.52, 4),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
      );
      sail.scale.z = 0.2;
      sail.position.set(0.08, 0.52, 0);
      g.add(hull, mast, sail);
      break;
    }

    case 'watering_can': {
      const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 });
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.44, 18), greenMat);
      can.position.y = 0.22;
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.42, 10), greenMat);
      spout.position.set(0.3, 0.3, 0);
      spout.rotation.z = -0.8;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 18), greenMat);
      handle.position.set(-0.22, 0.26, 0);
      g.add(can, spout, handle);
      break;
    }

    case 'first_aid_kit': {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.64, 0.44, 0.26),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      box.position.y = 0.22;
      const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.28), redMat);
      crossV.position.y = 0.22;
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.28), redMat);
      crossH.position.y = 0.22;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 14, Math.PI), redMat);
      handle.position.y = 0.45;
      g.add(box, crossV, crossH, handle);
      break;
    }

    default: {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), brassMat);
      sphere.position.y = 0.3;
      g.add(sphere);
      break;
    }
  }

  return g;
}

// ============================================================================
// MAIN BOOKSHOP INTERIOR BUILDER: OPEN 3D SHELVES STOCKED WITH 52 OBJECTS
// ============================================================================
export function buildBookshopVocabularyInterior(params: {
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
}): BookshopInteriorHandle {
  const {
    interiorGroup,
    clickableBoardMeshes,
    addInteriorCollider,
    addInteriorPerson,
    staffRig,
    createSpeechBubbleSprite
  } = params;

  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.58 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48 });
  const forestGreenMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.42 });
  const goldBrassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.52 });
  const bookColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0xdb2777, 0x0284c7, 0xea580c];

  // --------------------------------------------------------------------------
  // 1. OPEN-BAY HERITAGE MULTI-TIER BOOKSHOP WALL SHELVES
  //    (48 of the 52 3D Vocabulary Objects sit directly on Lower Tier y=0.96 &
  //     Upper Tier y=1.96, interspersed with 3D book clusters & top-shelf books!)
  // --------------------------------------------------------------------------
  const buildOpenDisplayBookcase = (
    cx: number,
    cz: number,
    width: number,
    rotY: number
  ) => {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(cx, 0, cz);
    shelfGroup.rotation.y = rotY;

    // Back warm wooden panel (recessed against the wall)
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(width, 3.85, 0.14), walnutMat);
    backBoard.position.set(0, 1.925, -0.42);
    shelfGroup.add(backBoard);

    // Rich warm mahogany-velvet interior backing board for high visual contrast behind 3D objects (zero white glare)
    const innerPanel = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.36, 3.55, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x3b1d0a, roughness: 0.72 })
    );
    innerPanel.position.set(0, 1.92, -0.33);
    shelfGroup.add(innerPanel);

    // Side pillars & middle vertical dividers
    [-width / 2 + 0.12, -width / 4, 0, width / 4, width / 2 - 0.12].forEach((px, pIdx) => {
      const isOuter = pIdx === 0 || pIdx === 4;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(isOuter ? 0.24 : 0.12, 3.85, 0.92),
        isOuter ? walnutMat : oakMat
      );
      post.position.set(px, 1.925, 0);
      shelfGroup.add(post);
    });

    // Base Plinth & Top Forest-Green/Gold Cornice Header
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.18, 0.98), walnutMat);
    basePlinth.position.set(0, 0.09, 0.02);
    const topCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.28, 1.08), forestGreenMat);
    topCornice.position.set(0, 3.88, 0.05);
    const goldMold = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.07, 1.12), goldBrassMat);
    goldMold.position.set(0, 3.74, 0.05);
    shelfGroup.add(basePlinth, topCornice, goldMold);

    // 3 Open Horizontal Wooden Shelf Tiers:
    // - Tier 1 (y = 0.92m): holds 4 interactive 3D vocabulary objects
    // - Tier 2 (y = 1.92m): holds 4 interactive 3D vocabulary objects
    // - Tier 3 (y = 2.92m): stocked with 3D hardcover book clusters & bookends
    [0.92, 1.92, 2.92].forEach((sy, tierIdx) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.08, 0.9), oakMat);
      plank.position.set(0, sy, 0.02);
      plank.receiveShadow = true;
      const frontLip = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.05, 0.04), goldBrassMat);
      frontLip.position.set(0, sy, 0.47);
      shelfGroup.add(plank, frontLip);

      if (tierIdx < 2) {
        // On Tiers 1 & 2, add small 3D book stacks tucked against the dividers so the shelf feels like a real stocked bookshop while leaving the 4 bay centers wide open for the 4 3D vocabulary objects!
        [-3.68, -1.68, 0.32, 2.32].forEach((bx, bIdx) => {
          for (let k = 0; k < 2; k++) {
            const bk = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, 0.52 + k * 0.06, 0.36),
              new THREE.MeshStandardMaterial({
                color: bookColors[(tierIdx * 5 + bIdx * 2 + k) % bookColors.length],
                roughness: 0.48
              })
            );
            bk.position.set(bx + k * 0.12, sy + 0.04 + (0.52 + k * 0.06) / 2, -0.08);
            shelfGroup.add(bk);
          }
        });
      } else {
        // Tier 3 (Top Gallery Shelf at y = 2.92m): full row of rich 3D books & tilted volumes
        const count = 18;
        for (let b = 0; b < count; b++) {
          const bh = 0.54 + (b % 3) * 0.08;
          const bk = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, bh, 0.38),
            new THREE.MeshStandardMaterial({
              color: bookColors[(b * 3) % bookColors.length],
              roughness: 0.45
            })
          );
          const bx = -width / 2 + 0.55 + b * ((width - 1.1) / (count - 1));
          bk.position.set(bx, sy + 0.04 + bh / 2, 0.02);
          if (b % 5 === 0) bk.rotation.z = 0.1;
          shelfGroup.add(bk);
        }
      }
    });

    interiorGroup.add(shelfGroup);
  };

  // Back-Left & Back-Right Wall Shelf Units (8.6m wide each, flanking the Staff Counter)
  buildOpenDisplayBookcase(-9.6, -12.85, 8.6, 0);
  buildOpenDisplayBookcase(9.6, -12.85, 8.6, 0);
  addInteriorCollider(-14.2, -5.1, -13.6, -12.15);
  addInteriorCollider(5.1, 14.2, -13.6, -12.15);

  // West (Left) & East (Right) Side-Wall Shelf Units (2 units per side = 4 side units, 8.6m wide each)
  [-5.4, 4.4].forEach((sz) => {
    buildOpenDisplayBookcase(-14.75, sz, 8.6, Math.PI / 2);
    buildOpenDisplayBookcase(14.75, sz, 8.6, -Math.PI / 2);
    addInteriorCollider(-15.6, -14.0, sz - 4.4, sz + 4.4);
    addInteriorCollider(14.0, 15.6, sz - 4.4, sz + 4.4);
  });

  // --------------------------------------------------------------------------
  // 2. HERITAGE ARCHWAY CREST ABOVE STAFF COUNTER (NO CLUTTERED TEXT BOARD!)
  // --------------------------------------------------------------------------
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 4.4, -13.35);
  const crestPlaque = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.35, 0.22), forestGreenMat);
  const crestFrame = new THREE.Mesh(new THREE.BoxGeometry(7.05, 1.55, 0.16), goldBrassMat);
  crestFrame.position.z = -0.04;

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 768;
  signCanvas.height = 160;
  const sctx = signCanvas.getContext('2d')!;
  sctx.fillStyle = '#14532d';
  sctx.fillRect(0, 0, 768, 160);
  sctx.strokeStyle = '#f59e0b';
  sctx.lineWidth = 8;
  sctx.strokeRect(10, 10, 748, 140);
  sctx.fillStyle = '#fef08a';
  sctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('📖 ERA BOOKSHOP', 384, 82);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;

  const crestFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 1.2),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  crestFace.position.z = 0.12;
  crestGroup.add(crestFrame, crestPlaque, crestFace);
  interiorGroup.add(crestGroup);

  // --------------------------------------------------------------------------
  // 3. BOOKSHOP STAFF COUNTER & MS. CLARA (BOOKSHOP STAFF)
  // --------------------------------------------------------------------------
  const counterGroup = new THREE.Group();
  counterGroup.position.set(0, 0, -9.8);

  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.15, 1.35), forestGreenMat);
  counterBody.position.y = 0.575;
  counterBody.castShadow = true;
  counterBody.userData = { isBookshopStaff: true };
  clickableBoardMeshes.push(counterBody);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 1.56), walnutMat);
  counterTop.position.y = 1.22;
  counterTop.userData = { isBookshopStaff: true };
  clickableBoardMeshes.push(counterTop);

  const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.09, 1.42), goldBrassMat);
  counterTrim.position.y = 1.1;
  counterGroup.add(counterBody, counterTop, counterTrim);

  // Stack of checkout books & golden service bell on counter
  [-1.65, 1.65].forEach((bx, idx) => {
    for (let k = 0; k < 3; k++) {
      const cb = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.1, 0.32),
        new THREE.MeshStandardMaterial({ color: bookColors[(idx * 3 + k) % bookColors.length] })
      );
      cb.position.set(bx, 1.34 + k * 0.1, 0.08);
      cb.rotation.y = (k - 1) * 0.16;
      counterGroup.add(cb);
    }
  });

  staffRig.root.position.set(0, 0, -1.2);
  staffRig.root.rotation.y = 0;

  let staffBubbleSprite: THREE.Sprite | null = createSpeechBubbleSprite(
    'Ms. Clara • Bookshop Staff',
    "Welcome to ERA Bookshop! (1/10) Can you find the globe? Where's the globe?",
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

  // --------------------------------------------------------------------------
  // 4. FOUR CENTRAL BOOKSHOP OAK DISPLAY TABLES WITH CURATED 3D BOOK STACKS
  // --------------------------------------------------------------------------
  const centerTables: Array<{ x: number; z: number; w: number; d: number }> = [
    { x: -6.2, z: -3.6, w: 3.4, d: 1.8 },
    { x: 6.2, z: -3.6, w: 3.4, d: 1.8 },
    { x: -6.2, z: 3.6, w: 3.4, d: 1.8 },
    { x: 6.2, z: 3.6, w: 3.4, d: 1.8 }
  ];

  centerTables.forEach((tb, tIdx) => {
    const tGrp = new THREE.Group();
    tGrp.position.set(tb.x, 0, tb.z);
    const top = new THREE.Mesh(new THREE.BoxGeometry(tb.w, 0.14, tb.d), oakMat);
    top.position.y = 0.86;
    top.castShadow = true;
    top.receiveShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(tb.w + 0.08, 0.06, tb.d + 0.08), walnutMat);
    trim.position.y = 0.82;
    const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(tb.w - 0.35, 0.1, tb.d - 0.35), walnutMat);
    lowerShelf.position.y = 0.28;
    [-tb.w / 2 + 0.22, tb.w / 2 - 0.22].forEach((lx) => {
      [-tb.d / 2 + 0.2, tb.d / 2 - 0.2].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.84, 0.15), walnutMat);
        leg.position.set(lx, 0.42, lz);
        tGrp.add(leg);
      });
    });

    // Stacks of books flanking the centerpiece object on each display table
    [-1.15, 1.15].forEach((bx, sIdx) => {
      for (let k = 0; k < 3; k++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.09, 0.36),
          new THREE.MeshStandardMaterial({
            color: bookColors[(tIdx * 3 + sIdx * 2 + k) % bookColors.length],
            roughness: 0.48
          })
        );
        bk.position.set(bx, 0.97 + k * 0.095, 0);
        bk.rotation.y = (k - 1) * 0.15;
        tGrp.add(bk);
      }
    });

    tGrp.add(top, trim, lowerShelf);
    interiorGroup.add(tGrp);
    addInteriorCollider(tb.x - tb.w / 2 - 0.15, tb.x + tb.w / 2 + 0.15, tb.z - tb.d / 2 - 0.15, tb.z + tb.d / 2 + 0.15);
  });

  // --------------------------------------------------------------------------
  // 5. PLACE ALL 52 INTERACTIVE 3D VOCABULARY OBJECTS ON SHELVES & TABLES
  // --------------------------------------------------------------------------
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

  BOOKSHOP_VOCAB_CATALOG.forEach((item) => {
    const holder = new THREE.Group();
    holder.position.set(item.x, item.y, item.z);
    holder.rotation.y = item.rotY;

    const padRadius = item.onShelf ? 0.36 : 0.48;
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

    const sculptGroup = sculptVocabularyObject3D(item.id);
    sculptGroup.position.y = 0.04;
    sculptGroup.scale.setScalar(item.onShelf ? 0.88 : 1.18);
    sculptGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.userData = { isBookshopVocabItem: true, vocabId: item.id };
        clickableBoardMeshes.push(child);
      }
    });
    holder.add(sculptGroup);

    // Forgiving Click Hitbox (sized cleanly so shelf tiers don't overlap each other)
    const hitRadius = item.onShelf ? 0.62 : 0.95;
    const hitHeight = item.onShelf ? 0.92 : 1.85;
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(hitRadius, hitRadius, hitHeight, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    hitbox.position.y = hitHeight / 2;
    hitbox.userData = { isBookshopVocabItem: true, vocabId: item.id };
    holder.add(hitbox);
    clickableBoardMeshes.push(hitbox);

    // Pulsing Golden Hint Spotlight Ring & Beacon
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

    // Floating Word Badge Sprite when found or clicked
    const foundTexture = createVocabFloatingBadgeTexture(item.word, item.phonetic, true);
    const peekTexture = createVocabFloatingBadgeTexture(item.word, item.phonetic, false);
    const badgeMat = new THREE.SpriteMaterial({
      map: foundTexture,
      transparent: true,
      depthTest: false
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(item.onShelf ? 1.65 : 2.1, item.onShelf ? 0.45 : 0.58, 1);
    badgeSprite.position.set(0, item.onShelf ? 0.86 : 1.65, item.onShelf ? 0.25 : 0);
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

  // --------------------------------------------------------------------------
  // 6. DYNAMIC SESSION VISUAL UPDATER & ANIMATION LOOP
  // --------------------------------------------------------------------------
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
      ? `Wonderful job! You found all 10 / 10 objects in ERA Bookshop!`
      : targetItem
      ? `(${currentIndex + 1}/${totalCount}) Can you find the ${targetItem.word}? Where's the ${targetItem.word}?`
      : staffSpeechLine;
    staffBubbleSprite = createSpeechBubbleSprite('Ms. Clara • Bookshop Staff', bubbleLine, false);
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
