import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';
import { Search, Headphones, Book, Pen, Mic, Clock, BarChart, Users, Star, ArrowRight, LayoutDashboard, Edit3, X, Check, User } from 'lucide-react';

const generateMockTests = (courseName: string) => {
  if (courseName === 'PET') {
    return [
      {
        id: 'PET-READING-001',
        title: 'B1 Preliminary Reading - Test 1',
        skill: 'Reading',
        month: 'January',
        attempts: 2450,
        difficulty: 'Medium',
        duration: '45 mins',
        image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
        createdAt: new Date(2026, 0, 1).getTime(),
        externalLink: '/PET_Reading/test_1/index.html'
      },
      {
        id: 'PET-LISTENING-001',
        title: 'B1 Preliminary Listening - Test 1',
        skill: 'Listening',
        month: 'January',
        attempts: 1820,
        difficulty: 'Medium',
        duration: '30 mins',
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
        createdAt: new Date(2026, 0, 1).getTime(),
        externalLink: '#'
      },
      {
        id: 'PET-WRITING-001',
        title: 'B1 Preliminary Writing - Test 1',
        skill: 'Writing',
        month: 'January',
        attempts: 1200,
        difficulty: 'Medium',
        duration: '45 mins',
        image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=600&q=80',
        createdAt: new Date(2026, 0, 1).getTime(),
        externalLink: '#'
      },
      {
        id: 'PET-SPEAKING-001',
        title: 'B1 Preliminary Speaking - Test 1',
        skill: 'Speaking',
        month: 'January',
        attempts: 950,
        difficulty: 'Medium',
        duration: '15 mins',
        image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80',
        createdAt: new Date(2026, 0, 1).getTime(),
        externalLink: '#'
      }
    ];
  }

  if (courseName === 'Starters') {
    return [
      {
        id: 'STARTERS-SPEAKING-001',
        title: 'Starters Speaking Practice Test 1',
        skill: 'Speaking',
        month: 'Test 1',
        attempts: 1420,
        difficulty: 'Easy',
        duration: '10 mins',
        image: '/assets/aistudio/image_a95ff9e1.png',
        createdAt: new Date(2026, 0, 1).getTime(),
        externalLink: '/starters_speaking/test_1/index.html'
      }
    ];
  }

  if (courseName !== 'IELTS') {
    return [];
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const skills = [
    { name: 'Reading', duration: '60 mins', image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80' },
    { name: 'Listening', duration: '40 mins', image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80' },
    { name: 'Writing', duration: '60 mins', image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=600&q=80' },
    { name: 'Speaking', duration: '15 mins', image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80' },
  ];

  let idCounter = 1;
  const tests: any[] = [];
  
  // Seed random predictably for attempts so they don't jump around
  const randomAttempts = (id: number) => {
    const min = 1000;
    const max = 50000;
    // Pseudo-random based on id
    const rand = Math.abs(Math.sin(id * 100)) * (max - min) + min;
    return Math.floor(rand);
  };

  const getDifficulty = (id: number) => {
    const difficulties = ['Easy', 'Medium', 'Hard'];
    return difficulties[id % 3];
  };

  const readingTestImages: Record<number, string> = {
    1: '/src/assets/images/reading_test_1_lucy_1796391064967.jpg', // Test 1: What Lucy Taught Us
    5: 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=600&q=80', // Test 2: The return of monkey life
    9: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80', // Test 3: The development of the silk industry
    13: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80', // Test 4: The Dugong: Sea Cow
    17: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80', // Test 5: A Wonder Plant-Bamboo
    21: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80', // Test 6: The Impact of the Potato
    25: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80', // Test 7: Why we need silence
    29: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=600&q=80', // Test 8: Artificial Intelligence
    33: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=80', // Test 9: Seaweeds of New Zealand
    37: 'https://images.unsplash.com/photo-1568430462989-44163eb1752f?auto=format&fit=crop&w=600&q=80', // Test 10: Whale Culture
    41: '/src/assets/images/reading_test_11_saiga_1796391066060.jpg', // Test 11: Saving the saiga
    45: '/src/assets/images/reading_test_12_hyacinth_1796391067704.jpg', // Test 12: Water hyacinth in Kenya
    49: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80', // Test 13: Satellite Technology
    53: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=600&q=80', // Test 14: The History of the Chicken
    57: '/src/assets/images/reading_test_15_mansfield_1796391068971.jpg', // Test 15: Katherine Mansfield
    61: '/src/assets/images/reading_test_16_magnetism_1796391070474.jpg', // Test 16: William Gilbert and Magnetism
    65: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80', // Test 17: Making Documentary Films
    69: '/src/assets/images/reading_test_18_nz_tourism_1796391071495.jpg', // Test 18: Case Study: Tourism New Zealand website
    73: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80', // Test 19: Nutmeg - a valuable spice
    77: 'https://images.unsplash.com/photo-1507842229356-51c61504d3ab?auto=format&fit=crop&w=600&q=80', // Test 20: Academic Reading Collection
    81: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80', // Test 21: Academic Reading Collection
  };

  const listeningTestImages: Record<number, string> = {
    2: '/src/assets/images/listening_test_1_sailing_1796399157629.jpg', // Test 1: Oyster Bay Sailing Club Courses
    6: '/src/assets/images/listening_test_2_dolphins_1796399157941.jpg', // Test 2: Dolphin Intelligence
    10: '/src/assets/images/listening_test_3_ecofarm_1796399157526.jpg', // Test 3: Eco-Farm
    14: '/src/assets/images/listening_test_4_japan_museum_1796399160469.jpg', // Test 4: A museum in Japan
    18: '/src/assets/images/listening_test_5_cruise_1796399160188.jpg', // Test 5: Challenges facing the cruise ship industry
    22: '/src/assets/images/listening_test_6_shetland_ferry_1796399160706.jpg', // Test 6: Ferry to Shetland Islands
    26: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', // Test 7: Music therapy for surgical patients
    30: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=600&q=80', // Test 8: The Emporium's production of Romeo and Juliet
    34: 'https://images.unsplash.com/photo-1565034946487-077786996e27?auto=format&fit=crop&w=600&q=80', // Test 9: Information on museum building and areas / Victor Hugo
    38: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', // Test 10: Listening Practice Collection
    42: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80', // Test 11: Map of Fitchton Railway Station
    46: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80', // Test 12: History of nursing in Australia
  };

  const writingTestImages: Record<number, string> = {
    3: '/src/assets/images/writing_test_1_books_digital_1796410945706.jpg', // Test 1: Printed books vs digital storage
    7: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80', // Test 2: Prehistoric stone cutting tools & family history
    11: '/src/assets/images/writing_test_3_stadium_sports_1796410946842.jpg', // Test 3: Hosting an international sports event
    15: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', // Test 4: US employment sectors & tall apartment blocks
    19: '/src/assets/images/writing_test_5_college_cafe_1796410949780.jpg', // Test 5: College café redesign
    23: '/src/assets/images/writing_test_6_youth_sports_1796410950942.jpg', // Test 6: Youth sports competitions
    27: '/src/assets/images/writing_test_7_wild_animals_1796410950225.jpg', // Test 7: Protecting wild animals
    31: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80', // Test 8: Imported food vs local food
    35: '/src/assets/images/writing_test_9_carbonated_drinks_1796410951516.jpg', // Test 9: Process of making carbonated drinks
    39: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80', // Test 10: Student expenditure abroad & credit cards
    43: 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?auto=format&fit=crop&w=600&q=80', // Test 11: Life cycle of a salmon & environmental issues
    47: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80', // Test 12: Student accommodation building & wealth gap
  };

  const speakingTestImages: Record<number, string> = {
    4: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80', // Test 1: Hometown, Studies & Important Career Decision
    8: '/src/assets/images/speaking_test_2_skyscraper_1796411600429.jpg', // Test 2: Landmark 81 Tall Building & Skyscrapers
    12: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', // Test 3: Headphones, Scenery & School/Work Rules
    16: '/src/assets/images/speaking_test_4_train_conversation_1796411602639.jpg', // Test 4: Conversation with a Stranger on a Train
    20: '/src/assets/images/speaking_test_5_shinkansen_fuji_1796411604619.jpg', // Test 5: Journey by Public Transport (Shinkansen & Mt. Fuji)
    24: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', // Test 6: Sports & Exciting Football Match
    28: '/src/assets/images/speaking_test_7_art_gallery_1796411605481.jpg', // Test 7: Art Galleries & Monet's Water Lilies
    32: '/src/assets/images/speaking_test_8_family_meal_1796411605852.jpg', // Test 8: Food, Gatherings & Special Family Meal
    36: '/src/assets/images/speaking_test_9_pottery_wheel_1796411606210.jpg', // Test 9: Hobbies, Music & Ceramic Pottery Skill
    40: 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=600&q=80', // Test 10: Animals, Nature & Wild Primate Encounter
    44: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80', // Test 11: Films, Cinema & Memorable Movie
    48: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80', // Test 12: Technology, Time Management & Digital Workspace
  };

  // Generate ordered lists for skills so when we filter by all we see a mix, but when filtered by skill they're chronological
  months.forEach((month, mIndex) => {
    skills.forEach(skill => {
      
      let testId: any = idCounter;
      let externalLink = undefined;
      if (courseName === 'IELTS') {
        if (testId === 21) {
           externalLink = `/test/reading/21`;
        }
      }

      const cardImage =
        courseName === 'IELTS' && skill.name === 'Reading' && readingTestImages[testId]
          ? readingTestImages[testId]
          : courseName === 'IELTS' && skill.name === 'Listening' && listeningTestImages[testId]
          ? listeningTestImages[testId]
          : courseName === 'IELTS' && skill.name === 'Writing' && writingTestImages[testId]
          ? writingTestImages[testId]
          : courseName === 'IELTS' && skill.name === 'Speaking' && speakingTestImages[testId]
          ? speakingTestImages[testId]
          : skill.image;
      
      tests.push({
        id: testId as any,
        title: courseName === 'IELTS' 
          ? `IELTS ${skill.name} Test ${mIndex + 1}`
          : `${month} ${skill.name} Practice (${courseName})`,
        skill: skill.name,
        month: month,
        attempts: randomAttempts(idCounter),
        difficulty: getDifficulty(idCounter),
        duration: skill.duration,
        image: cardImage,
        externalLink: externalLink,
        createdAt: new Date(2026, mIndex, 1).getTime(), // For sorting by newest
      });
      idCounter++;
    });
  });

  
  if (courseName === 'IELTS') {
    let readingIds = [49, 53, 57, 61, 65, 69, 73, 77, 81];
    for (let i = 13; i <= 21; i++) {
        const rId = readingIds[i - 13];
        tests.push({
            id: rId as any,
            title: `IELTS Reading Test ${i}`,
            skill: 'Reading',
            month: 'Extra', // We can just put empty or 'Extra'
            attempts: randomAttempts(rId),
            difficulty: getDifficulty(rId),
            duration: '60 mins',
            image: readingTestImages[rId] || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
            createdAt: new Date(2026, 11 + i, 1).getTime(),
        });
    }
  }

  return tests;
};

export function PracticeTests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, userCourse, isAdmin } = useAuth();
  const courseId = searchParams.get('course') || 'ielts';
  
  let normalizedUserCourse = userCourse ? userCourse.toLowerCase().replace(/[^a-z0-9-]/g, '') : null;
  if (normalizedUserCourse === 'starter') normalizedUserCourse = 'starters';
  
  const isRestricted = !isAdmin && normalizedUserCourse && courseId && normalizedUserCourse !== courseId.toLowerCase();

  const activeSkill = searchParams.get('skill') || (courseId === 'starters' ? 'Speaking' : 'Listening');


  const courseData: Record<string, { name: string, title: string, desc: string }> = {
    'pre-starter': { name: 'Pre-Starter', title: 'Pre-Starter Practice Tests', desc: 'Fun interactive games and tests for early learners.' },
    'starters': { name: 'Starters', title: 'Starters Practice Tests', desc: 'Basic vocabulary and simple sentence tests.' },
    'movers': { name: 'Movers', title: 'Movers Practice Tests', desc: 'Speaking and writing tests for young learners.' },
    'flyers': { name: 'Flyers', title: 'Flyers Practice Tests', desc: 'Advanced everyday communication practice tests.' },
    'ket': { name: 'KET', title: 'KET Practice Tests', desc: 'Essential English real-life situations practice.' },
    'pet': { name: 'PET', title: 'PET Practice Tests', desc: 'Practical English for work, study and travel practice.' },
    'ielts': { name: 'IELTS', title: '2026 Practice Test Collection', desc: 'Choose from over 100 official-style IELTS tests updated for 2026.' }
  };

  const courseInfo = courseData[courseId] || courseData['ielts'];

  const allMockTests = useMemo(() => generateMockTests(courseInfo.name), [courseInfo.name]);

  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Newest');
  const [speakingModeModalTest, setSpeakingModeModalTest] = useState<any | null>(null);
  const [candidateName, setCandidateName] = useState(user?.displayName || '');
  const [speakingIsPublished, setSpeakingIsPublished] = useState(true);

  // Sync candidate name if user logs in or updates
  useEffect(() => {
    if (user?.displayName && !candidateName) {
      setCandidateName(user.displayName);
    }
  }, [user?.displayName]);

  // Load test visibility for the selected speaking test
  useEffect(() => {
    async function checkSpeakingPublished() {
      if (!speakingModeModalTest) return;
      try {
        const docRef = doc(db, 'activity_logs', `speaking_settings_${speakingModeModalTest.id}`);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSpeakingIsPublished(docSnap.data().isPublished !== false);
        } else {
          setSpeakingIsPublished(true);
        }
      } catch (err) {
        console.error('Failed to fetch speaking test settings', err);
        setSpeakingIsPublished(true);
      }
    }
    checkSpeakingPublished();
  }, [speakingModeModalTest]);

  const handleToggleSpeakingPublish = async () => {
    if (!speakingModeModalTest) return;
    const newVal = !speakingIsPublished;
    setSpeakingIsPublished(newVal);
    try {
      await setDoc(doc(db, 'activity_logs', `speaking_settings_${speakingModeModalTest.id}`), { isPublished: newVal }, { merge: true });
    } catch (err) {
      console.error('Failed to update speaking test visibility', err);
    }
  };

  const handleStartSpeakingTest = (mode: 'mock' | 'practice') => {
    if (!speakingModeModalTest || !candidateName.trim()) return;
    const testId = speakingModeModalTest.id;
    const trimmedName = encodeURIComponent(candidateName.trim());
    setSpeakingModeModalTest(null);
    navigate(`/test/speaking/${testId}?mode=${mode}&name=${trimmedName}`);
  };

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('ielts_writing_progress_3');
    }
  }, []);

  const filteredTests = useMemo(() => {
    let result = allMockTests;

    // Filter by Tab (Academic vs General is mocked here since we don't have distinct tags on the generated dataset, let's keep it simple)
    // If you need Academic/General distinct, you'd add tracking to the generator, but standard prompt means just filter by what's possible
    
    // Filter by skill
    result = result.filter(t => t.skill === activeSkill);

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.month.toLowerCase().includes(q) ||
        t.skill.toLowerCase().includes(q)
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'Newest') {
        return a.createdAt - b.createdAt; // Chronological (January to December)
      }
      if (sortBy === 'Most Popular' || sortBy === 'Most Attempted') {
        return b.attempts - a.attempts;
      }
      if (sortBy === 'Difficulty') {
        const rank: any = { 'Hard': 3, 'Medium': 2, 'Easy': 1 };
        return rank[b.difficulty] - rank[a.difficulty];
      }
      return 0;
    });

    return result;
  }, [activeSkill, activeTab, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{courseInfo.title}</h1>
        <p className="text-slate-600 text-lg">{courseInfo.desc}</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="relative w-full lg:w-[300px] ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search tests..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E4DB7] focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        {['Listening', 'Reading', 'Writing', 'Speaking'].map(skill => (
          <button 
            key={skill}
            onClick={() => {
              setSearchParams(prev => {
                prev.set('skill', skill);
                return prev;
              });
            }}
            className={`px-5 py-2 rounded-full font-semibold text-sm transition-all border ${
              activeSkill === skill 
                ? 'bg-[#1E4DB7] border-[#1E4DB7] text-white shadow-md' 
                : 'bg-white border-slate-200 text-slate-600 hover:border-[#1E4DB7] hover:text-[#1E4DB7]'
            }`}
          >
            {skill}
          </button>
        ))}
        
        <div className="ml-auto">
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
          >
            <option>Newest</option>
            <option>Most Popular</option>
            <option>Most Attempted</option>
            <option>Difficulty</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => (
          <div key={test.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
            <div className="relative h-48 overflow-hidden">
              <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-transparent transition-colors z-10"></div>
              <img 
                src={test.image || undefined} 
                alt={test.title} 
                referrerPolicy="no-referrer" 
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://placehold.co/600x400/1E4DB7/ffffff?text=${test.skill}`;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute top-4 left-4 z-20">
                <span className="bg-white/90 backdrop-blur-sm text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                  {test.skill}
                </span>
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold text-slate-900 mb-3 line-clamp-2">{test.title}</h3>
              
              <div className="space-y-2 mb-6">
                {courseInfo.name === 'IELTS' && test.skill === 'Reading' ? (
                  <div className="flex flex-col gap-1.5 text-sm text-slate-600">
{(() => {
                      const readingTitles: Record<number, [string, string, string]> = {
                        1: ['What Lucy Taught Us', 'The history of tea', 'Knowledge in medicine'],
                        5: ['Why good ideas fail', 'The return of monkey life', 'The value of research into mite harvestmen'],
                        9: ['The development of the silk industry', 'The culture of Chimpanzees', 'History of telegraph in communication'],
                        13: ['Thomas Young The Last True Know-it-all', 'The Dugong: Sea Cow', 'Can Scientists Tell Us: What happiness is?'],
                        17: ['A Wonder Plant-Bamboo', 'Finding Our Way', 'Designed to Last'],
                        21: ['The Impact of the Potato', 'Public Libraries', 'Blind to Change'],
                        25: ['The Davies Sisters', 'Why we need silence', 'Book review: The World of Sugar by Ulbe Bosma'],
                        29: ['Do animals dream?', 'Mapungubwe', 'Artificial Intelligence'],
                        33: ['Seaweeds of New Zealand', 'The art of deception', 'Mapping the Mind'],
                        37: ['River Management and Flood Control', 'Whale Culture', 'Non-verbal Communication'],
                        41: ['Saving the saiga', 'The problems of getting around the city of Dar es Salaam', 'Rethinking the Past'],
                        45: ['The problems and benefits created by the spread of the water hyacinth in Kenya', "How could multilingualism benefit India's poorest schoolchildren?", 'The Globemakers: The Curious Story of an Ancient Craft'],
                        49: ['Satellite Technology', 'A Brief History of Humans and Food', 'Jellyfish: A Remarkable Marine Life Form'],
                        53: ['The History of the Chicken', 'A study of introvert and extrovert characters', 'Seeing the colour of sounds, hearing the colour of numbers'],
                        57: ['Katherine Mansfield', 'Click more for less: Satellite technology is helping farmers boost crop yields.', 'Information Theory- the Big Idea'],
                        61: ['William Gilbert and Magnetism', 'Tasmanian Tiger', 'Endangered Languages'],
                        65: ['Rural transport plan of “Practical action”', 'Making Documentary Films', 'Passage 3'],
                        69: ['Case Study: Tourism New Zealand website', 'Why being bored is stimulating – and useful, too', 'Artificial artists: Can computers really create works of art?'],
                        73: ['Nutmeg - a valuable spice', 'Driverless cars', 'What is exploration?'],
                        77: ['Passage 1', 'Passage 2', 'Passage 3'],
                        81: ['Passage 1', 'Passage 2', 'Passage 3']
                      };
                      const titles = readingTitles[test.id] || ['Passage 1', 'Passage 2', 'Passage 3'];
                      return (
                        <>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Passage 1:</span> {titles[0]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Passage 2:</span> {titles[1]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Passage 3:</span> {titles[2]}</span></div>
                        </>
                      );
                    })()}
                  </div>
                ) : courseInfo.name === 'IELTS' && test.skill === 'Listening' ? (
                  <div className="flex flex-col gap-1.5 text-sm text-slate-600">
                    {(() => {
                      const listeningTitles: Record<number, [string, string, string, string]> = {
                        2: ['Oyster Bay Sailing Club Courses', 'Working as a makeup trainee', 'Ocean biodiversity', 'Sources of rubber'],
                        6: ['Lifeguard Application', 'Cycling on the Elmsden Way', 'Presentation on types of volcanoes', 'Dolphin Intelligence'],
                        10: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of nursing in Australia', 'Road congestion and market failure'],
                        14: ['Student Accommodation', 'Hobson Park', 'Business and IT career advice', 'A museum in Japan'],
                        18: ['One-day classes at Steynford College', 'Marsden Coastal Walk and Melby Coal Mine', 'Food safety and developing a new food product', 'Challenges facing the cruise ship industry'],
                        22: ['Ferry to Shetland Islands', 'Starting a street food business', 'Ethical and sustainable fashion', 'Invasive species'],
                        26: ['Survey about shopping in Broadbeach', 'Business exhibition and speaker topics', 'Urban housing presentation', 'Music therapy for surgical patients'],
                        30: ['Opportunities for voluntary work in Southoe village', 'Oniton Hall', "The Emporium's production of Romeo and Juliet", 'The impact of digital technology on the Icelandic language'],
                        34: ['Job details from employment agency', 'Information on museum building and areas', 'Children doing origami', 'Victor Hugo'],
                        38: ['Part 1', 'Part 2', 'Part 3', 'Part 4'],
                        42: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of nursing in Australia', 'Road congestion and market failure'],
                        46: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of nursing in Australia', 'Road congestion and market failure']
                      };
                      const titles = listeningTitles[test.id] || ['Part 1', 'Part 2', 'Part 3', 'Part 4'];
                      return (
                        <>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 1:</span> {titles[0]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 2:</span> {titles[1]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 3:</span> {titles[2]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 4:</span> {titles[3]}</span></div>
                        </>
                      );
                    })()}
                  </div>
                ) : courseInfo.name === 'IELTS' && test.skill === 'Writing' ? (
                  <div className="flex flex-col gap-1.5 text-sm text-slate-600">
                    {(() => {
                      const writingTitles: Record<number, [string, string]> = {
                        3: [
                          'Table – Weekly food consumption per person in Europe',
                          'Discuss Both Views – Printed books vs digital storage'
                        ],
                        7: [
                          'Diagram – Prehistoric stone cutting tools (Tool A & B)',
                          'Positive/Negative – Researching family history'
                        ],
                        11: [
                          'Diagram – Typical American and Japanese office layouts',
                          'Discuss Both Views – Hosting an international sports event'
                        ],
                        15: [
                          'Line Graph – US employment in four economic sectors',
                          'Agree/Disagree – Building tall apartment blocks in cities'
                        ],
                        19: [
                          'Map – College café before and after redesign',
                          'Discuss Both Views – Theatres and cinemas vs online media'
                        ],
                        23: [
                          'Map – Student common room five years ago and now',
                          'Agree/Disagree – Banning youth from sports competitions'
                        ],
                        27: [
                          'Line Graph – Birth and death rates in New Zealand',
                          'Discuss Both Views – Protecting all wild animals vs a few'
                        ],
                        31: [
                          'Bar & Pie Charts – Electronic game players in South Korea',
                          'Causes & Solutions – Buying imported food vs local food'
                        ],
                        35: [
                          'Process Diagram – Manufacturing carbonated drinks',
                          'Agree/Disagree – Punishing parents when children break rules'
                        ],
                        39: [
                          'Table & Bar Chart – Student expenditure studying abroad',
                          'Advantages/Disadvantages – Credit cards and debt problems'
                        ],
                        43: [
                          'Process Diagram – Life cycle of a salmon',
                          'Agree/Disagree – Solving global environmental problems'
                        ],
                        47: [
                          'Map – Student accommodation building in 2010 and now',
                          'Problems & Solutions – Growing gap between rich and poor'
                        ]
                      };
                      const titles = writingTitles[test.id] || ['Task 1', 'Task 2'];
                      return (
                        <>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Task 1:</span> {titles[0]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Task 2:</span> {titles[1]}</span></div>
                        </>
                      );
                    })()}
                  </div>
                ) : courseInfo.name === 'IELTS' && test.skill === 'Speaking' ? (
                  <div className="flex flex-col gap-1.5 text-sm text-slate-600">
                    {(() => {
                      const speakingTitles: Record<number, [string, string, string]> = {
                        4: [
                          'Hometown & Work and Studies',
                          'Cue Card – An important life decision',
                          'Decision Making & Technology in Choices'
                        ],
                        8: [
                          'Where You Live, Study & Singing',
                          'Cue Card – A tall building you like or dislike',
                          'Skyscrapers & Urban Architecture'
                        ],
                        12: [
                          'Headphones & Beautiful Scenery',
                          'Cue Card – A rule at school or work you dislike',
                          'Rules, Laws & Society'
                        ],
                        16: [
                          'Weather, Seasons & Reading Books',
                          'Cue Card – An interesting conversation with a stranger',
                          'Communication & Generational Differences'
                        ],
                        20: [
                          'Travel Habits & Morning Routines',
                          'Cue Card – A memorable journey by public transport',
                          'Public Transport & Urban Mobility'
                        ],
                        24: [
                          'Sports, Exercise & Shopping Habits',
                          'Cue Card – An exciting sports event you watched',
                          'Sports in Society & Youth Fitness Culture'
                        ],
                        28: [
                          'Art Galleries, Drawing & Weekends',
                          'Cue Card – A captivating piece of art',
                          'Art Education, Culture & Public Art'
                        ],
                        32: [
                          'Food, Cooking & Social Gatherings',
                          'Cue Card – A special meal with family or friends',
                          'Culinary Traditions, Sustainability & Food Waste'
                        ],
                        36: [
                          'Spare-time Hobbies & Musical Tastes',
                          'Cue Card – A hobby or skill you want to learn',
                          'Lifelong Learning, Traditional Crafts & Wellbeing'
                        ],
                        40: [
                          'Animals, Pets & Green Spaces',
                          'Cue Card – An encounter with a wild animal',
                          'Wildlife Conservation, Zoos & Biodiversity'
                        ],
                        44: [
                          'Films, Cinema & Ways to Relax',
                          'Cue Card – A movie that left a strong impression',
                          'Cinema vs Streaming, Film Culture & Censorship'
                        ],
                        48: [
                          'Daily Technology & Time Management',
                          'Cue Card – An indispensable piece of technology',
                          'Artificial Intelligence, Digital Wellbeing & Privacy'
                        ]
                      };
                      const titles = speakingTitles[test.id] || ['Part 1', 'Part 2', 'Part 3'];
                      return (
                        <>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 1:</span> {titles[0]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 2:</span> {titles[1]}</span></div>
                          <div className="flex items-start gap-2"><Book className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /> <span><span className="font-semibold">Part 3:</span> {titles[2]}</span></div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Users className="w-4 h-4 text-slate-400" /> {test.attempts.toLocaleString()} attempts
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BarChart className="w-4 h-4 text-[#F4A340]" /> Difficulty: <span className="font-semibold text-slate-800">{test.difficulty}</span>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-[#1E4DB7]" /> {test.duration}
                </div>
              </div>
              
              <div className="mt-auto flex flex-col gap-2">
                {test.skill === 'Speaking' && isAdmin && (
                  <Link 
                    to={`/test/speaking/${test.id}?lobby=true`}
                    className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold rounded-xl border border-slate-300 transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
                  >
                    <Edit3 className="w-4 h-4 text-[#1E4DB7]" /> Edit Speaking Test
                  </Link>
                )}

                {test.skill === 'Speaking' ? (
                  <button 
                    type="button"
                    onClick={() => {
                      setCandidateName(user?.displayName || '');
                      setSpeakingModeModalTest(test);
                    }}
                    className="w-full py-3 bg-[#1E4DB7] hover:bg-blue-800 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-900/10"
                  >
                    Start Test <ArrowRight className="w-4 h-4" />
                  </button>
                ) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 53, 57, 61, 65, 69, 73, 77, 81, 'IELTS-READING-JAN2026-001'].includes(test.id) ? (
                  <Link 
                    to={`/test/${test.skill.toLowerCase()}/${test.id}`}
                    className="w-full py-3 bg-[#1E4DB7] text-white font-bold rounded-xl hover:bg-blue-800 transition-colors flex items-center justify-center gap-2"
                  >
                    Start Test <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : test.externalLink && test.externalLink !== '#' ? (
                  <Link 
                    to={`/test/embed?src=${encodeURIComponent(test.externalLink)}`}
                    className="w-full py-3 bg-[#1E4DB7] text-white font-bold rounded-xl hover:bg-blue-800 transition-colors flex items-center justify-center gap-2"
                  >
                    Start Test <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button 
                    disabled
                    className="w-full py-3 bg-slate-200 text-slate-500 font-bold rounded-xl cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    Coming Soon
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredTests.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
          <Book className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No tests available</h3>
          <p className="text-slate-600">
            {courseId !== 'ielts' && courseId !== 'pet' && courseId !== 'starters'
              ? 'Practice tests are currently only available for IELTS, PET, and Starters courses.'
              : courseId === 'starters' && activeSkill !== 'Speaking'
              ? 'Speaking test is currently available for Starters. Select the "Speaking" tab above to start Practice Test 1.'
              : 'Try adjusting your search criteria or filters.'}
          </p>
        </div>
      )}

      {/* CHOOSE SPEAKING TEST MODE MODAL (SIMPLE DESIGN LIKE READING) */}
      {speakingModeModalTest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 md:p-10 shadow-2xl border border-gray-200 animate-in zoom-in-95 duration-200 text-left relative">
            <button
              type="button"
              onClick={() => setSpeakingModeModalTest(null)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex justify-center mb-6">
              <div className="bg-blue-900 p-4 rounded-2xl text-white shadow-lg">
                <Mic size={36} />
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-blue-900 mb-2 text-center tracking-tight">
              {speakingModeModalTest.title || 'IELTS Speaking Test'}
            </h1>
            <p className="text-gray-500 text-center mb-8 font-medium">
              11–14 Minutes • 3 Parts • Face-to-Face Simulation
            </p>

            <div className="space-y-6">
              <div>
                <label htmlFor="modal-candidate-name" className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">
                  Candidate Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="modal-candidate-name"
                    required
                    className="block w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all bg-gray-50 font-medium"
                    placeholder="e.g. John Doe"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                  />
                </div>
              </div>

              {isAdmin && (
                <div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-xl mb-2">
                    <div>
                      <div className="font-bold text-gray-800 text-sm">Test Visibility (Admin Only)</div>
                      <div className="text-xs text-gray-500 mt-1">Control whether students can take this test.</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={speakingIsPublished} 
                        onChange={handleToggleSpeakingPublish} 
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              )}

              {!isAdmin && !speakingIsPublished ? (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-center font-medium text-sm">
                  Test is currently unpublished. Please ask your administrator for permission to access this test.
                </div>
              ) : (
                <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    disabled={!candidateName.trim()}
                    onClick={() => handleStartSpeakingTest('mock')}
                    className="group flex flex-col items-center justify-center gap-3 p-6 border-2 border-red-500 rounded-2xl bg-red-50 text-red-800 hover:bg-red-600 hover:text-white disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 transition-all text-center relative overflow-hidden font-extrabold text-xl cursor-pointer"
                  >
                    Mock Test Mode
                  </button>

                  <button
                    disabled={!candidateName.trim()}
                    onClick={() => handleStartSpeakingTest('practice')}
                    className="group flex flex-col items-center justify-center gap-3 p-6 border-2 border-purple-500 rounded-2xl bg-purple-50 text-purple-800 hover:bg-purple-600 hover:text-white disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 transition-all text-center relative overflow-hidden font-extrabold text-xl cursor-pointer"
                  >
                    Practice Study Mode
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
