export type FlyersPaperKey = 'readingWriting' | 'listening' | 'speaking';

export interface FlyersPaperOverride {
  mode: 'auto' | 'manual';
  shields: number;
  updatedAt?: number;
  updatedBy?: string;
}

export interface FlyersShieldsDoc {
  readingWriting?: FlyersPaperOverride;
  listening?: FlyersPaperOverride;
  speaking?: FlyersPaperOverride;
  teacherNote?: string;
  lastUpdatedAt?: number;
  lastUpdatedBy?: string;
}

export interface FlyersActivityEntry {
  id: string;
  paper: FlyersPaperKey;
  name: string;
  date: string;
  createdAtMs: number;
  rawScore: number;
  maxScore: number;
  shields: number;
  time?: string;
  link?: string;
  feedback?: string;
  source?: 'teacher' | 'submission';
}

export interface FlyersActivitiesMap {
  readingWriting: FlyersActivityEntry[];
  listening: FlyersActivityEntry[];
  speaking: FlyersActivityEntry[];
}

export interface ResolvedPaperShield {
  paper: FlyersPaperKey;
  shields: number;
  autoShields: number;
  bestShields: number;
  mode: 'auto' | 'manual';
  latestEntry: FlyersActivityEntry | null;
  entryCount: number;
  updatedAt: number | null;
  updatedBy: string | null;
}

export interface ResolvedFlyersSummary {
  readingWriting: ResolvedPaperShield;
  listening: ResolvedPaperShield;
  speaking: ResolvedPaperShield;
  totalShields: number;
  maxTotalShields: number;
  papersAssessed: number;
  lastUpdatedAt: number | null;
  lastUpdatedBy: string | null;
  teacherNote: string;
  timeline: Array<{
    label: string;
    date: string;
    readingWriting: number | null;
    listening: number | null;
    speaking: number | null;
    total: number;
  }>;
  mergedActivities: FlyersActivitiesMap;
}

export const FLYERS_PAPER_META: Record<
  FlyersPaperKey,
  {
    key: FlyersPaperKey;
    labelEn: string;
    labelVi: string;
    shortEn: string;
    shortVi: string;
    maxScore: number;
    durationEn: string;
    durationVi: string;
    partsSummaryEn: string;
    partsSummaryVi: string;
    accentColor: string;
    thresholds: [number, number, number, number, number]; // min raw marks for 1, 2, 3, 4, 5 shields
  }
> = {
  readingWriting: {
    key: 'readingWriting',
    labelEn: 'Reading & Writing',
    labelVi: 'Đọc & Viết',
    shortEn: 'R&W',
    shortVi: 'Đọc & Viết',
    maxScore: 50,
    durationEn: '40 mins · 7 parts',
    durationVi: '40 phút · 7 phần',
    partsSummaryEn: '44 questions + picture story writing (50 marks)',
    partsSummaryVi: '44 câu hỏi + viết truyện tranh (50 điểm)',
    accentColor: '#005587',
    thresholds: [1, 18, 26, 34, 42],
  },
  listening: {
    key: 'listening',
    labelEn: 'Listening',
    labelVi: 'Nghe',
    shortEn: 'Listening',
    shortVi: 'Nghe',
    maxScore: 25,
    durationEn: '25 mins · 5 parts',
    durationVi: '25 phút · 5 phần',
    partsSummaryEn: '25 questions across 5 listening parts (25 marks)',
    partsSummaryVi: '25 câu hỏi qua 5 phần nghe (25 điểm)',
    accentColor: '#0F766E',
    thresholds: [1, 9, 13, 17, 21],
  },
  speaking: {
    key: 'speaking',
    labelEn: 'Speaking',
    labelVi: 'Nói',
    shortEn: 'Speaking',
    shortVi: 'Nói',
    maxScore: 15,
    durationEn: '7–9 mins · 4 parts',
    durationVi: '7–9 phút · 4 phần',
    partsSummaryEn: 'Vocabulary & Grammar, Pronunciation, Interaction (15 marks)',
    partsSummaryVi: 'Từ vựng & Ngữ pháp, Phát âm, Tương tác (15 điểm)',
    accentColor: '#B45309',
    thresholds: [1, 4, 7, 10, 13],
  },
};

export const FLYERS_PAPER_ORDER: FlyersPaperKey[] = [
  'readingWriting',
  'listening',
  'speaking',
];

export function clampShields(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(5, Math.round(num)));
}

export function rawScoreToFlyersShields(paper: FlyersPaperKey, rawScore: number): number {
  const meta = FLYERS_PAPER_META[paper];
  const score = Math.max(0, Math.min(meta.maxScore, Number(rawScore) || 0));
  if (score <= 0) return 0;
  const [t1, t2, t3, t4, t5] = meta.thresholds;
  if (score >= t5) return 5;
  if (score >= t4) return 4;
  if (score >= t3) return 3;
  if (score >= t2) return 2;
  if (score >= t1) return 1;
  return 0;
}

export function getMarksToNextShield(
  paper: FlyersPaperKey,
  rawScore: number
): { currentShields: number; nextTargetMarks: number | null; marksNeeded: number } {
  const meta = FLYERS_PAPER_META[paper];
  const score = Math.max(0, Math.min(meta.maxScore, Number(rawScore) || 0));
  const currentShields = rawScoreToFlyersShields(paper, score);
  if (currentShields >= 5) {
    return { currentShields: 5, nextTargetMarks: null, marksNeeded: 0 };
  }
  const nextThreshold = meta.thresholds[currentShields];
  return {
    currentShields,
    nextTargetMarks: nextThreshold,
    marksNeeded: Math.max(1, nextThreshold - score),
  };
}

export function getFlyersReadiness(totalShields: number, papersAssessed: number) {
  if (totalShields <= 0 && papersAssessed === 0) {
    return {
      titleEn: 'Awaiting Assessment',
      titleVi: 'Chưa có bài đánh giá',
      cefr: 'Pre-A2 → A2',
      nextStepEn: 'Complete your first Flyers practice paper to earn your first shields.',
      nextStepVi: 'Hoàn thành bài kiểm tra Flyers đầu tiên để nhận những chiếc khiên đầu tiên.',
      tone: 'neutral' as const,
    };
  }
  if (totalShields >= 13) {
    return {
      titleEn: 'Outstanding A2 · Ready for KET',
      titleVi: 'Xuất sắc A2 · Sẵn sàng lên KET',
      cefr: 'Strong A2',
      nextStepEn: 'Achieved top Cambridge Flyers distinction and ready to advance to A2 Key (KET).',
      nextStepVi: 'Đạt thành tích xuất sắc Cambridge Flyers và sẵn sàng chuyển lên trình độ A2 Key (KET).',
      tone: 'excellent' as const,
    };
  }
  if (totalShields >= 10) {
    return {
      titleEn: 'Achieved A2 Flyers · Ready for KET',
      titleVi: 'Đạt chuẩn A2 Flyers · Sẵn sàng lên KET',
      cefr: 'CEFR A2',
      nextStepEn: 'Solid A2 mastery across papers (10+ shields meets Cambridge KET readiness benchmark).',
      nextStepVi: 'Nắm vững trình độ A2 (từ 10 khiên trở lên đạt chuẩn sẵn sàng thi Cambridge KET).',
      tone: 'strong' as const,
    };
  }
  if (totalShields >= 7) {
    return {
      titleEn: 'Developing A2 Flyers',
      titleVi: 'Đang phát triển A2 Flyers',
      cefr: 'Approaching A2',
      nextStepEn: `Earn ${10 - totalShields} more shield${10 - totalShields === 1 ? '' : 's'} to reach the 10-shield A2 readiness milestone.`,
      nextStepVi: `Cần thêm ${10 - totalShields} khiên nữa để đạt cột mốc 10 khiên chuẩn A2 Flyers.`,
      tone: 'developing' as const,
    };
  }
  return {
    titleEn: 'Building Flyers Foundations',
    titleVi: 'Xây dựng nền tảng Flyers',
    cefr: 'A1 → A2',
    nextStepEn: 'Keep practicing Reading & Writing, Listening, and Speaking to grow your shield tally.',
    nextStepVi: 'Tiếp tục luyện tập Đọc & Viết, Nghe và Nói để tăng số lượng khiên Cambridge.',
    tone: 'foundation' as const,
  };
}

export function getPaperDescriptor(paper: FlyersPaperKey, shields: number, isVi: boolean): string {
  const s = clampShields(shields);
  if (s === 0) {
    return isVi
      ? 'Chưa có điểm bài thi cho kỹ năng này.'
      : 'No score recorded for this paper yet.';
  }

  const map: Record<FlyersPaperKey, Record<number, { en: string; vi: string }>> = {
    readingWriting: {
      1: {
        en: 'Recognises familiar Flyers words and completes simple gapped sentences with support.',
        vi: 'Nhận biết từ vựng Flyers quen thuộc và hoàn thành câu điền từ đơn giản có hỗ trợ.',
      },
      2: {
        en: 'Understands short texts and writes basic phrases about familiar everyday topics.',
        vi: 'Hiểu các đoạn văn ngắn và viết được cụm câu cơ bản về chủ đề hằng ngày.',
      },
      3: {
        en: 'Reads short stories reliably and writes clear sentences describing picture sequences.',
        vi: 'Đọc hiểu truyện ngắn ổn định và viết câu rõ ràng mô tả chuỗi tranh.',
      },
      4: {
        en: 'Strong A2 comprehension with accurate grammar and coherent story writing.',
        vi: 'Đọc hiểu A2 vững chắc, ngữ pháp chính xác và viết câu chuyện mạch lạc.',
      },
      5: {
        en: 'Excellent Flyers mastery — reads longer A2 texts effortlessly and writes expressive stories.',
        vi: 'Thành thạo xuất sắc Flyers — đọc văn bản A2 dài tự tin và viết truyện sinh động.',
      },
    },
    listening: {
      1: {
        en: 'Identifies familiar words, names, and numbers in slow, clear spoken dialogues.',
        vi: 'Nhận diện được từ quen thuộc, tên riêng và chữ số trong hội thoại chậm, rõ.',
      },
      2: {
        en: 'Follows short everyday conversations and captures key factual details.',
        vi: 'Theo dõi được hội thoại ngắn hằng ngày và nắm bắt các chi tiết chính.',
      },
      3: {
        en: 'Understands specific information, times, and locations in A2 listening tasks.',
        vi: 'Hiểu thông tin cụ thể, thời gian và địa điểm trong bài nghe trình độ A2.',
      },
      4: {
        en: 'Accurately catches detail, spelling, and speaker attitudes across all 5 parts.',
        vi: 'Nắm bắt chính xác chi tiết, chính tả và thái độ người nói qua cả 5 phần nghe.',
      },
      5: {
        en: 'Complete A2 listening accuracy across extended conversations and multi-step instructions.',
        vi: 'Độ chính xác nghe A2 vượt trội qua các hội thoại dài và hướng dẫn nhiều bước.',
      },
    },
    speaking: {
      1: {
        en: 'Responds to simple personal questions with short words and phrases.',
        vi: 'Trả lời các câu hỏi cá nhân đơn giản bằng từ và cụm từ ngắn.',
      },
      2: {
        en: 'Describes picture differences and answers everyday questions with occasional prompts.',
        vi: 'Mô tả điểm khác biệt trong tranh và trả lời câu hỏi quen thuộc khi có gợi ý.',
      },
      3: {
        en: 'Speaks clearly in simple sentences to tell a picture story and exchange information.',
        vi: 'Nói rõ ràng bằng câu đơn để kể chuyện theo tranh và trao đổi thông tin.',
      },
      4: {
        en: 'Confident pronunciation, connected A2 sentences, and smooth natural interaction.',
        vi: 'Phát âm tự tin, câu nói A2 liên kết mạch lạc và tương tác tự nhiên.',
      },
      5: {
        en: 'Fluent, expressive Flyers speaker ready for A2 Key (KET) speaking interviews.',
        vi: 'Nói tiếng Anh trôi chảy, biểu cảm — sẵn sàng cho kỳ thi nói A2 Key (KET).',
      },
    },
  };

  return isVi ? map[paper][s].vi : map[paper][s].en;
}

function parseEntryTimestamp(raw: any): number {
  if (typeof raw?.createdAtMs === 'number' && Number.isFinite(raw.createdAtMs)) {
    return raw.createdAtMs;
  }
  if (raw?.createdAt?.toMillis) {
    return raw.createdAt.toMillis();
  }
  if (typeof raw?.createdAt === 'number') {
    return raw.createdAt;
  }
  if (raw?.date) {
    const parsed = Date.parse(raw.date);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

export function formatShortDate(ms: number, isVi: boolean): string {
  try {
    return new Date(ms).toLocaleDateString(isVi ? 'vi-VN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function normalizeManualActivities(rawActivities: any): FlyersActivitiesMap {
  const empty: FlyersActivitiesMap = {
    readingWriting: [],
    listening: [],
    speaking: [],
  };
  if (!rawActivities || typeof rawActivities !== 'object') return empty;

  const normalizeList = (list: any, paper: FlyersPaperKey): FlyersActivityEntry[] => {
    if (!Array.isArray(list)) return [];
    const meta = FLYERS_PAPER_META[paper];
    return list.map((item: any, idx: number) => {
      const maxScore = Number(item?.maxScore) || meta.maxScore;
      const rawScore = Number(item?.rawScore ?? item?.score ?? 0);
      const shields =
        item?.shields !== undefined && item?.shields !== null
          ? clampShields(item.shields)
          : rawScoreToFlyersShields(paper, rawScore);
      const createdAtMs = parseEntryTimestamp(item);
      return {
        id: String(item?.id || `${paper}_${createdAtMs}_${idx}`),
        paper,
        name: String(item?.name || `${meta.labelEn} Practice`),
        date: String(item?.date || formatShortDate(createdAtMs, false)),
        createdAtMs,
        rawScore: Number.isFinite(rawScore) ? rawScore : 0,
        maxScore,
        shields,
        time: item?.time ? String(item.time) : undefined,
        link: item?.link ? String(item.link) : undefined,
        feedback: item?.feedback ? String(item.feedback) : undefined,
        source: 'teacher',
      };
    });
  };

  return {
    readingWriting: normalizeList(rawActivities.readingWriting, 'readingWriting'),
    listening: normalizeList(rawActivities.listening, 'listening'),
    speaking: normalizeList(rawActivities.speaking, 'speaking'),
  };
}

function mapSubmissionToFlyersEntry(sub: any): FlyersActivityEntry | null {
  if (!sub) return null;
  const courseStr = String(sub.course || sub.testCourse || sub.level || '').toLowerCase();
  const titleStr = String(sub.testTitle || sub.assignmentTitle || sub.testId || sub.type || '').toLowerCase();

  let parsedAnswers: any = null;
  if (typeof sub.answers === 'string' && sub.answers.trim().startsWith('{')) {
    try {
      parsedAnswers = JSON.parse(sub.answers);
    } catch {
      parsedAnswers = null;
    }
  }

  const explicitShields =
    sub.shields ?? parsedAnswers?.shields ?? (sub.examType === 'flyers' ? sub.bandScore : null);

  const isFlyersSub =
    courseStr.includes('flyer') ||
    titleStr.includes('flyer') ||
    explicitShields !== null && explicitShields !== undefined;

  if (!isFlyersSub) return null;

  let paper: FlyersPaperKey = 'readingWriting';
  const skillHint = `${sub.type || ''} ${sub.skill || ''} ${titleStr}`.toLowerCase();
  if (skillHint.includes('listen')) {
    paper = 'listening';
  } else if (skillHint.includes('speak')) {
    paper = 'speaking';
  } else {
    paper = 'readingWriting';
  }

  const meta = FLYERS_PAPER_META[paper];
  const rawScore = Number(
    parsedAnswers?.rawScore ?? sub.rawScore ?? sub.score ?? 0
  );
  const maxScore = Number(
    parsedAnswers?.maxScore ?? sub.maxScore ?? meta.maxScore
  );

  let shields = 0;
  if (explicitShields !== null && explicitShields !== undefined) {
    shields = clampShields(explicitShields);
  } else if (maxScore > 0 && rawScore > 0) {
    const scaled = Math.round((rawScore / maxScore) * meta.maxScore);
    shields = rawScoreToFlyersShields(paper, scaled);
  } else if (typeof sub.bandScore === 'number' && sub.bandScore > 0 && sub.bandScore <= 5) {
    shields = clampShields(sub.bandScore);
  }

  const createdAtMs = parseEntryTimestamp(sub);
  return {
    id: `sub_${sub.id || createdAtMs}`,
    paper,
    name: String(sub.testTitle || sub.assignmentTitle || `Online Flyers ${meta.labelEn}`),
    date: formatShortDate(createdAtMs, false),
    createdAtMs,
    rawScore: Number.isFinite(rawScore) ? rawScore : 0,
    maxScore: maxScore > 0 ? maxScore : meta.maxScore,
    shields,
    feedback: sub.aiFeedback || sub.teacherFeedback || sub.feedback || undefined,
    source: 'submission',
  };
}

export function resolveFlyersLiveShields(
  shieldsDoc: FlyersShieldsDoc | null | undefined,
  rawActivities: any,
  submissions: any[] = []
): ResolvedFlyersSummary {
  const baseActivities = normalizeManualActivities(rawActivities);

  const mergedActivities: FlyersActivitiesMap = {
    readingWriting: [...baseActivities.readingWriting],
    listening: [...baseActivities.listening],
    speaking: [...baseActivities.speaking],
  };

  const seenIds = new Set<string>([
    ...mergedActivities.readingWriting.map((e) => e.id),
    ...mergedActivities.listening.map((e) => e.id),
    ...mergedActivities.speaking.map((e) => e.id),
  ]);

  for (const sub of submissions) {
    const mapped = mapSubmissionToFlyersEntry(sub);
    if (mapped && !seenIds.has(mapped.id)) {
      seenIds.add(mapped.id);
      mergedActivities[mapped.paper].push(mapped);
    }
  }

  for (const key of FLYERS_PAPER_ORDER) {
    mergedActivities[key].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }

  const resolvePaper = (paper: FlyersPaperKey): ResolvedPaperShield => {
    const entries = mergedActivities[paper];
    const latestEntry = entries.length > 0 ? entries[0] : null;
    const autoShields = latestEntry ? clampShields(latestEntry.shields) : 0;
    const bestShields = entries.reduce((max, e) => Math.max(max, clampShields(e.shields)), 0);

    const override = shieldsDoc?.[paper];
    const mode: 'auto' | 'manual' = override?.mode === 'manual' ? 'manual' : 'auto';
    const shields = mode === 'manual' ? clampShields(override?.shields) : autoShields;

    const updatedAt =
      mode === 'manual' && override?.updatedAt
        ? override.updatedAt
        : latestEntry?.createdAtMs ?? override?.updatedAt ?? null;

    return {
      paper,
      shields,
      autoShields,
      bestShields,
      mode,
      latestEntry,
      entryCount: entries.length,
      updatedAt,
      updatedBy: override?.updatedBy || null,
    };
  };

  const readingWriting = resolvePaper('readingWriting');
  const listening = resolvePaper('listening');
  const speaking = resolvePaper('speaking');

  const totalShields = readingWriting.shields + listening.shields + speaking.shields;
  const papersAssessed = [readingWriting, listening, speaking].filter(
    (p) => p.shields > 0 || p.entryCount > 0
  ).length;

  const candidateTimestamps = [
    shieldsDoc?.lastUpdatedAt ?? 0,
    readingWriting.updatedAt ?? 0,
    listening.updatedAt ?? 0,
    speaking.updatedAt ?? 0,
  ].filter((t) => t > 0);
  const lastUpdatedAt =
    candidateTimestamps.length > 0 ? Math.max(...candidateTimestamps) : null;

  // Build chronological timeline (oldest -> newest) for progress chart
  const allEntries = [
    ...mergedActivities.readingWriting,
    ...mergedActivities.listening,
    ...mergedActivities.speaking,
  ].sort((a, b) => a.createdAtMs - b.createdAtMs);

  let runningRW = 0;
  let runningL = 0;
  let runningS = 0;
  const timeline = allEntries.slice(-12).map((entry, idx) => {
    if (entry.paper === 'readingWriting') runningRW = entry.shields;
    if (entry.paper === 'listening') runningL = entry.shields;
    if (entry.paper === 'speaking') runningS = entry.shields;
    return {
      label: `#${idx + 1} · ${entry.date.replace(/,\s*\d{4}$/, '')}`,
      date: entry.date,
      readingWriting: runningRW || null,
      listening: runningL || null,
      speaking: runningS || null,
      total: runningRW + runningL + runningS,
    };
  });

  // Append current live state point if teacher overrides diverge from history
  if (
    totalShields > 0 &&
    (timeline.length === 0 ||
      timeline[timeline.length - 1].total !== totalShields ||
      timeline[timeline.length - 1].readingWriting !== (readingWriting.shields || null) ||
      timeline[timeline.length - 1].listening !== (listening.shields || null) ||
      timeline[timeline.length - 1].speaking !== (speaking.shields || null))
  ) {
    timeline.push({
      label: 'Live',
      date: 'Current',
      readingWriting: readingWriting.shields || null,
      listening: listening.shields || null,
      speaking: speaking.shields || null,
      total: totalShields,
    });
  }

  return {
    readingWriting,
    listening,
    speaking,
    totalShields,
    maxTotalShields: 15,
    papersAssessed,
    lastUpdatedAt,
    lastUpdatedBy: shieldsDoc?.lastUpdatedBy || null,
    teacherNote: String(shieldsDoc?.teacherNote || ''),
    timeline,
    mergedActivities,
  };
}
