import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Search, Headphones, Book, Pen, Mic, Clock, BarChart, Users, ArrowRight, Edit3, X, User } from 'lucide-react';
import listeningTest7Img from '../assets/images/listening_test_7_music_therapy_1797850527377.jpg';
import listeningTest8Img from '../assets/images/listening_test_8_theatre_stage_1797850527850.jpg';
import listeningTest9Img from '../assets/images/listening_test_9_victor_hugo_museum_1797850528231.jpg';
import listeningTest10Img from '../assets/images/listening_test_10_polynesian_canoe_1797850530461.jpg';
import listeningTest11Img from '../assets/images/listening_test_11_railway_station_1797850529671.jpg';
import listeningTest12Img from '../assets/images/listening_test_12_australian_heritage_clinic_1797850531277.jpg';

const IELTS_READING_TITLES: Record<number, [string, string, string]> = {
  1: ['What Lucy Taught Us', 'The History of Tea', 'Knowledge in Medicine'],
  5: ['Why Good Ideas Fail', 'The Return of Monkey Life', 'The Value of Research into Mite Harvestmen'],
  9: ['The Development of the Silk Industry', 'The Culture of Chimpanzees', 'History of Telegraph in Communication'],
  13: ['Thomas Young: The Last True Know-It-All', 'The Dugong: Sea Cow', 'Can Scientists Tell Us What Happiness Is?'],
  17: ['A Wonder Plant: Bamboo', 'Finding Our Way', 'Designed to Last'],
  21: ['The Impact of the Potato', 'Public Libraries', 'Blind to Change'],
  25: ['The Davies Sisters', 'Why We Need Silence', 'Book Review: The World of Sugar by Ulbe Bosma'],
  29: ['Do Animals Dream?', 'Mapungubwe', 'Artificial Intelligence'],
  33: ['Seaweeds of New Zealand', 'The Art of Deception', 'Mapping the Mind'],
  37: ['River Management and Flood Control', 'Whale Culture', 'Non-Verbal Communication'],
  41: ['Saving the Saiga', 'Getting Around the City of Dar es Salaam', 'Rethinking the Past'],
  45: ['The Spread of the Water Hyacinth in Kenya', "Multilingualism in India's Poorest Schools", 'The Globemakers: An Ancient Craft'],
  49: ['Satellite Technology', 'A Brief History of Humans and Food', 'Jellyfish: A Remarkable Marine Life Form'],
  53: ['The History of the Chicken', 'Introvert and Extrovert Characters', 'Seeing the Colour of Sounds and Numbers'],
  57: ['Katherine Mansfield', 'Satellite Technology Boosting Crop Yields', 'Information Theory: The Big Idea'],
  61: ['William Gilbert and Magnetism', 'Tasmanian Tiger', 'Endangered Languages'],
  65: ['Rural Transport Plan of "Practical Action"', 'Making Documentary Films', 'Additional Academic Passage'],
  69: ['Case Study: Tourism New Zealand Website', 'Why Being Bored Is Stimulating and Useful', 'Artificial Artists: Can Computers Create Art?'],
  73: ['Nutmeg: A Valuable Spice', 'Driverless Cars', 'What Is Exploration?'],
  77: ['Academic Reading Section 1', 'Academic Reading Section 2', 'Academic Reading Section 3'],
  81: ['Academic Reading Section 1', 'Academic Reading Section 2', 'Academic Reading Section 3'],
};

const IELTS_LISTENING_TITLES: Record<number, [string, string, string, string]> = {
  2: ['Oyster Bay Sailing Club Courses', 'Working as a Makeup Trainee', 'Ocean Biodiversity', 'Sources of Rubber'],
  6: ['Lifeguard Application', 'Cycling on the Elmsden Way', 'Types of Volcanoes Presentation', 'Dolphin Intelligence'],
  10: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of Nursing in Australia', 'Road Congestion and Market Failure'],
  14: ['Student Accommodation', 'Hobson Park', 'Business and IT Career Advice', 'A Museum in Japan'],
  18: ['One-Day Classes at Steynford College', 'Marsden Coastal Walk and Melby Coal Mine', 'Food Safety and Developing a New Product', 'Challenges Facing the Cruise Ship Industry'],
  22: ['Ferry to Shetland Islands', 'Starting a Street Food Business', 'Ethical and Sustainable Fashion', 'Invasive Species'],
  26: ['Survey About Shopping in Broadbeach', 'Business Exhibition and Speaker Topics', 'Urban Housing Presentation', 'Music Therapy for Surgical Patients'],
  30: ['Voluntary Work in Southoe Village', 'Oniton Hall', "The Emporium's Production of Romeo and Juliet", 'Digital Technology and the Icelandic Language'],
  34: ['Job Details from Employment Agency', 'Information on Museum Building and Areas', 'Children Doing Origami', 'Victor Hugo'],
  38: ['Island Transport', 'The Community Garden', 'The Benefits of Playing Video Games', 'Traditional Polynesian Navigation'],
  42: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of Nursing in Australia', 'Road Congestion and Market Failure'],
  46: ['Eco-Farm', 'Map of Fitchton Railway Station', 'History of Nursing in Australia', 'Road Congestion and Market Failure'],
};

const IELTS_WRITING_TITLES: Record<number, [string, string]> = {
  3: ['Table — Weekly Food Consumption per Person in Europe', 'Discuss Both Views — Printed Books vs Digital Storage'],
  7: ['Diagram — Prehistoric Stone Cutting Tools (Tool A & B)', 'Positive/Negative — Researching Family History'],
  11: ['Diagram — Typical American and Japanese Office Layouts', 'Discuss Both Views — Hosting an International Sports Event'],
  15: ['Line Graph — US Employment in Four Economic Sectors', 'Agree/Disagree — Building Tall Apartment Blocks in Cities'],
  19: ['Map — College Café Before and After Redesign', 'Discuss Both Views — Theatres and Cinemas vs Online Media'],
  23: ['Map — Student Common Room Five Years Ago and Now', 'Agree/Disagree — Banning Youth from Sports Competitions'],
  27: ['Line Graph — Birth and Death Rates in New Zealand', 'Discuss Both Views — Protecting All Wild Animals vs a Few'],
  31: ['Bar & Pie Charts — Electronic Game Players in South Korea', 'Causes & Solutions — Buying Imported Food vs Local Food'],
  35: ['Process Diagram — Manufacturing Carbonated Drinks', 'Agree/Disagree — Punishing Parents When Children Break Rules'],
  39: ['Table & Bar Chart — Student Expenditure Studying Abroad', 'Advantages/Disadvantages — Credit Cards and Debt Problems'],
  43: ['Process Diagram — Life Cycle of a Salmon', 'Agree/Disagree — Solving Global Environmental Problems'],
  47: ['Map — Student Accommodation Building in 2010 and Now', 'Problems & Solutions — Growing Gap Between Rich and Poor'],
};

const IELTS_SPEAKING_TITLES: Record<number, [string, string, string]> = {
  4: ['Hometown, Work and Studies', 'Cue Card — An Important Life Decision', 'Decision Making & Technology in Choices'],
  8: ['Where You Live, Study & Singing', 'Cue Card — A Tall Building You Like or Dislike', 'Skyscrapers & Urban Architecture'],
  12: ['Headphones & Beautiful Scenery', 'Cue Card — A Rule at School or Work You Dislike', 'Rules, Laws & Society'],
  16: ['Weather, Seasons & Reading Books', 'Cue Card — An Interesting Conversation with a Stranger', 'Communication & Generational Differences'],
  20: ['Travel Habits & Morning Routines', 'Cue Card — A Memorable Journey by Public Transport', 'Public Transport & Urban Mobility'],
  24: ['Sports, Exercise & Shopping Habits', 'Cue Card — An Exciting Sports Event You Watched', 'Sports in Society & Youth Fitness Culture'],
  28: ['Art Galleries, Drawing & Weekends', 'Cue Card — A Captivating Piece of Art', 'Art Education, Culture & Public Art'],
  32: ['Food, Cooking & Social Gatherings', 'Cue Card — A Special Meal with Family or Friends', 'Culinary Traditions, Sustainability & Food Waste'],
  36: ['Spare-Time Hobbies & Musical Tastes', 'Cue Card — A Hobby or Skill You Want to Learn', 'Lifelong Learning, Traditional Crafts & Wellbeing'],
  40: ['Animals, Pets & Green Spaces', 'Cue Card — An Encounter with a Wild Animal', 'Wildlife Conservation, Zoos & Biodiversity'],
  44: ['Films, Cinema & Ways to Relax', 'Cue Card — A Movie That Left a Strong Impression', 'Cinema vs Streaming, Film Culture & Censorship'],
  48: ['Daily Technology & Time Management', 'Cue Card — An Indispensable Piece of Technology', 'Artificial Intelligence, Digital Wellbeing & Privacy'],
};

const getTestSectionItems = (courseName: string, skill: string, testId: number): { label: string; text: string }[] => {
  if (courseName !== 'IELTS') return [];
  if (skill === 'Reading') {
    const titles = IELTS_READING_TITLES[testId] || ['Academic Reading Section 1', 'Academic Reading Section 2', 'Academic Reading Section 3'];
    return titles.map((text, idx) => ({ label: `Passage ${idx + 1}`, text }));
  }
  if (skill === 'Listening') {
    const titles = IELTS_LISTENING_TITLES[testId] || ['Listening Section 1', 'Listening Section 2', 'Listening Section 3', 'Listening Section 4'];
    return titles.map((text, idx) => ({ label: `Part ${idx + 1}`, text }));
  }
  if (skill === 'Writing') {
    const titles = IELTS_WRITING_TITLES[testId] || ['Writing Task 1', 'Writing Task 2'];
    return titles.map((text, idx) => ({ label: `Task ${idx + 1}`, text }));
  }
  if (skill === 'Speaking') {
    const titles = IELTS_SPEAKING_TITLES[testId] || ['Interview & Introduction', 'Individual Long Turn', 'Two-Way Discussion'];
    return titles.map((text, idx) => ({ label: `Part ${idx + 1}`, text }));
  }
  return [];
};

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
    26: listeningTest7Img, // Test 7: Music Therapy for Surgical Patients
    30: listeningTest8Img, // Test 8: The Emporium's Production of Romeo and Juliet
    34: listeningTest9Img, // Test 9: Victor Hugo & Museum
    38: listeningTest10Img, // Test 10: Traditional Polynesian Navigation / Island Transport
    42: listeningTest11Img, // Test 11: Map of Fitchton Railway Station
    46: listeningTest12Img, // Test 12: History of Nursing in Australia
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

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Newest');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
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

    // Filter by skill
    result = result.filter(t => t.skill === activeSkill);

    // Filter by search (matches title, month, skill, and section/topic titles)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => {
        const sections = getTestSectionItems(courseInfo.name, t.skill, t.id);
        const matchesSection = sections.some(s => s.text.toLowerCase().includes(q));
        return (
          t.title.toLowerCase().includes(q) ||
          t.month.toLowerCase().includes(q) ||
          t.skill.toLowerCase().includes(q) ||
          matchesSection
        );
      });
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'Newest') {
        return a.createdAt - b.createdAt;
      }
      if (sortBy === 'Most Popular' || sortBy === 'Most Attempted') {
        return b.attempts - a.attempts;
      }
      if (sortBy === 'Difficulty') {
        const rank: Record<string, number> = { Hard: 3, Medium: 2, Easy: 1 };
        return (rank[b.difficulty] || 0) - (rank[a.difficulty] || 0);
      }
      return 0;
    });

    return result;
  }, [allMockTests, activeSkill, searchQuery, sortBy, courseInfo.name]);

  const skillMetaIcon = (skill: string) => {
    if (skill === 'Listening') return <Headphones className="w-5 h-5" />;
    if (skill === 'Reading') return <Book className="w-5 h-5" />;
    if (skill === 'Writing') return <Pen className="w-5 h-5" />;
    return <Mic className="w-5 h-5" />;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-7 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {courseInfo.title}
          </h1>
          <p className="text-slate-600 text-[15px] mt-1.5 max-w-2xl">
            {courseInfo.desc}
          </p>
        </div>
        <div className="text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {filteredTests.length} {activeSkill} {filteredTests.length === 1 ? 'test' : 'tests'}
        </div>
      </div>

      {/* Unified Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between bg-white p-3 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto">
          {['Listening', 'Reading', 'Writing', 'Speaking'].map(skill => (
            <button
              key={skill}
              type="button"
              onClick={() => {
                setSearchParams(prev => {
                  prev.set('skill', skill);
                  return prev;
                });
              }}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSkill === skill
                  ? 'bg-white text-[#1E4DB7] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:ml-auto">
          <div className="relative flex-1 sm:w-[270px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tests or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1E4DB7]/25 focus:border-[#1E4DB7] transition-all"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tests"
            className="bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl px-3.5 py-2 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1E4DB7]/25 focus:border-[#1E4DB7] transition-all cursor-pointer"
          >
            <option>Newest</option>
            <option>Most Popular</option>
            <option>Most Attempted</option>
            <option>Difficulty</option>
          </select>
        </div>
      </div>

      {/* Test Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => {
          const sectionItems = getTestSectionItems(courseInfo.name, test.skill, test.id);
          const imageKey = String(test.id);
          const showFallback = !test.image || failedImages[imageKey];
          const sectionCountLabel =
            test.skill === 'Listening'
              ? '4 Parts'
              : test.skill === 'Reading'
              ? '3 Passages'
              : test.skill === 'Writing'
              ? '2 Tasks'
              : '3 Parts';

          return (
            <article
              key={test.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-slate-300/90 hover:-translate-y-0.5 transition-all duration-200 group flex flex-col"
            >
              {/* Cover Artwork */}
              <div className="relative h-48 overflow-hidden bg-slate-100">
                {showFallback ? (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[#1E4DB7] to-slate-900 flex flex-col items-center justify-center p-6 text-white/90 text-center">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-2.5">
                      {skillMetaIcon(test.skill)}
                    </div>
                    <span className="text-sm font-semibold tracking-tight line-clamp-2">{test.title}</span>
                  </div>
                ) : (
                  <>
                    <img
                      src={test.image}
                      alt={test.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages(prev => ({ ...prev, [imageKey]: true }))}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />
                  </>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-1">
                {/* Quiet Unboxed Metadata Line */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5 tabular-nums">
                  <span className="font-semibold text-[#1E4DB7]">{test.skill}</span>
                  <span aria-hidden="true">·</span>
                  <span>{test.duration}</span>
                  {courseInfo.name === 'IELTS' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{sectionCountLabel}</span>
                    </>
                  )}
                </div>

                {/* Test Title */}
                <h3 className="text-[19px] font-bold tracking-tight text-slate-900 leading-snug mb-3.5 text-balance">
                  {test.title}
                </h3>

                {/* Structured Section / Topic List */}
                <div className="mb-5 flex-1">
                  {sectionItems.length > 0 ? (
                    <dl className="divide-y divide-slate-100 border-t border-slate-100">
                      {sectionItems.map((item) => (
                        <div key={item.label} className="py-2 flex items-baseline gap-3 text-[13.5px] leading-snug">
                          <dt className="text-[12px] font-semibold text-slate-400 tabular-nums whitespace-nowrap shrink-0 w-[62px]">
                            {item.label}
                          </dt>
                          <dd className="text-slate-700 font-medium line-clamp-2">
                            {item.text}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <div className="pt-2.5 border-t border-slate-100 flex items-center gap-3 text-sm text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {test.attempts.toLocaleString()} attempts
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <BarChart className="w-3.5 h-3.5 text-slate-400" />
                        {test.difficulty}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="mt-auto pt-1 flex flex-col gap-2">
                  {test.skill === 'Speaking' && isAdmin && (
                    <Link
                      to={`/test/speaking/${test.id}?lobby=true`}
                      className="w-full py-2 px-4 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-2 text-sm whitespace-nowrap"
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
                      className="group/btn w-full py-2.5 px-4 bg-[#1E4DB7] hover:bg-[#173d94] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      Start Test
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
                    </button>
                  ) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 53, 57, 61, 65, 69, 73, 77, 81, 'IELTS-READING-JAN2026-001'].includes(test.id) ? (
                    <Link
                      to={`/test/${test.skill.toLowerCase()}/${test.id}`}
                      className="group/btn w-full py-2.5 px-4 bg-[#1E4DB7] hover:bg-[#173d94] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      Start Test
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
                    </Link>
                  ) : test.externalLink && test.externalLink !== '#' ? (
                    <Link
                      to={`/test/embed?src=${encodeURIComponent(test.externalLink)}`}
                      className="group/btn w-full py-2.5 px-4 bg-[#1E4DB7] hover:bg-[#173d94] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      Start Test
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 bg-slate-100 text-slate-400 font-semibold text-sm rounded-xl cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      Coming Soon
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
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
