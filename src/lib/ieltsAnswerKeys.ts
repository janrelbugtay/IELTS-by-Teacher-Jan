import { ANSWER_KEY as DEFAULT_READING_ANSWER_KEY } from '../pages/ComputerReadingTest';
import { LISTENING_ANSWER_KEY as DEFAULT_LISTENING_ANSWER_KEY } from '../pages/ComputerListeningTest';
import { LISTENING_ANSWER_KEY as JAN_LISTENING_KEY } from '../pages/JanuaryListeningTest';
import { LISTENING_ANSWER_KEY as FEB_LISTENING_KEY } from '../pages/FebruaryListeningTest';
import { LISTENING_ANSWER_KEY as MAR_LISTENING_KEY } from '../pages/MarchListeningTest';
import { LISTENING_ANSWER_KEY as APR_LISTENING_KEY } from '../pages/AprilListeningTest';
import { LISTENING_ANSWER_KEY as MAY_LISTENING_KEY } from '../pages/MayListeningTest';
import { LISTENING_ANSWER_KEY as JUN_LISTENING_KEY } from '../pages/JuneListeningTest';
import { LISTENING_ANSWER_KEY as JUL_LISTENING_KEY } from '../pages/JulyListeningTest';
import { LISTENING_ANSWER_KEY as AUG_LISTENING_KEY } from '../pages/AugustListeningTest';
import { SEPTEMBER_LISTENING_ANSWER_KEY as SEP_LISTENING_KEY } from '../pages/SeptemberListeningTest';
import { OCTOBER_LISTENING_ANSWER_KEY as OCT_LISTENING_KEY } from '../pages/OctoberListeningTest';
import { getReadingTestData } from '../data/readingTestData';

function extractAssignmentAnswerKey(assignment: any): Record<number, string> | null {
  if (!assignment || typeof assignment !== 'object') return null;

  if (assignment.answerKey && typeof assignment.answerKey === 'object') {
    const mapped: Record<number, string> = {};
    for (const [k, v] of Object.entries(assignment.answerKey)) {
      const num = parseInt(k, 10);
      if (!isNaN(num) && v !== undefined && v !== null) {
        mapped[num] = String(v);
      }
    }
    if (Object.keys(mapped).length > 0) return mapped;
  }

  if (Array.isArray(assignment.questions) && assignment.questions.length > 0) {
    const mapped: Record<number, string> = {};
    assignment.questions.forEach((q: any, idx: number) => {
      const qNum = typeof q?.number === 'number' ? q.number : idx + 1;
      const ans = q?.correctAnswer ?? q?.answer;
      if (ans !== undefined && ans !== null && String(ans).trim() !== '') {
        mapped[qNum] = String(ans);
      }
    });
    if (Object.keys(mapped).length > 0) return mapped;
  }

  return null;
}

export function getListeningAnswerKey(
  assignmentId?: string,
  title?: string,
  assignment?: any
): Record<number, string> {
  const customKey = extractAssignmentAnswerKey(assignment);
  if (customKey) return customKey;

  const aId = String(assignmentId || '').trim();
  if (aId === '2') return JAN_LISTENING_KEY;
  if (aId === '6') return FEB_LISTENING_KEY;
  if (aId === '10') return MAR_LISTENING_KEY;
  if (aId === '14') return APR_LISTENING_KEY;
  if (aId === '18') return MAY_LISTENING_KEY;
  if (aId === '22') return JUN_LISTENING_KEY;
  if (aId === '26') return JUL_LISTENING_KEY;
  if (aId === '30') return AUG_LISTENING_KEY;
  if (aId === '34') return SEP_LISTENING_KEY;
  if (aId === '38') return OCT_LISTENING_KEY;

  const lowerTitle = (title || '').toLowerCase();
  if (lowerTitle.includes('january')) return JAN_LISTENING_KEY;
  if (lowerTitle.includes('february')) return FEB_LISTENING_KEY;
  if (lowerTitle.includes('march')) return MAR_LISTENING_KEY;
  if (lowerTitle.includes('april')) return APR_LISTENING_KEY;
  if (lowerTitle.includes('may')) return MAY_LISTENING_KEY;
  if (lowerTitle.includes('june')) return JUN_LISTENING_KEY;
  if (lowerTitle.includes('july')) return JUL_LISTENING_KEY;
  if (lowerTitle.includes('august')) return AUG_LISTENING_KEY;
  if (lowerTitle.includes('september')) return SEP_LISTENING_KEY;
  if (lowerTitle.includes('october')) return OCT_LISTENING_KEY;

  return DEFAULT_LISTENING_ANSWER_KEY;
}

export function getReadingAnswerKey(
  assignmentId?: string,
  title?: string,
  assignment?: any
): Record<number, string> {
  const customKey = extractAssignmentAnswerKey(assignment);
  if (customKey) return customKey;

  const aId = String(assignmentId || '').trim();
  const byId = getReadingTestData(aId);
  if (byId?.answers) return byId.answers;

  const lowerTitle = (title || '').toLowerCase();
  const monthToId: Array<[string, string]> = [
    ['january', '1'],
    ['february', '5'],
    ['march', '9'],
    ['april', '13'],
    ['may', '17'],
    ['june', '21'],
    ['july', '25'],
    ['august', '29'],
    ['september', '33'],
    ['october', '37'],
    ['november', '41'],
    ['december', '45'],
  ];

  for (const [month, mappedId] of monthToId) {
    if (lowerTitle.includes(month)) {
      const data = getReadingTestData(mappedId);
      return data?.answers || DEFAULT_READING_ANSWER_KEY;
    }
  }

  const testNumMatch = lowerTitle.match(/test\s*(\d+)/i);
  if (testNumMatch) {
    const num = parseInt(testNumMatch[1], 10);
    if (!isNaN(num) && num >= 1 && num <= 21) {
      const mappedId = String((num - 1) * 4 + 1);
      const data = getReadingTestData(mappedId);
      if (data?.answers) return data.answers;
    }
  }

  return DEFAULT_READING_ANSWER_KEY;
}

export function checkIeltsObjectiveAnswer(userRaw: unknown, correctRaw: unknown): boolean {
  const userAns = String(userRaw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
  if (!userAns || correctRaw === undefined || correctRaw === null) return false;

  const correctStr = String(correctRaw).trim().toUpperCase();
  if (!correctStr) return false;

  const validAnswers = correctStr
    .split(/\s*\bOR\b\s*|\s*\/\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const ans of validAnswers) {
    if (userAns === ans) return true;
    if (userAns.startsWith(`${ans} `) || userAns.startsWith(`${ans}.`)) return true;
    const cleanUser = userAns.replace(/[^A-Z0-9]/g, '');
    const cleanAns = ans.replace(/[^A-Z0-9]/g, '');
    if (cleanUser === cleanAns && cleanAns.length > 0) return true;
  }

  return false;
}

export function parseObjectiveAnswers(answers: unknown): Record<number, string> | null {
  if (!answers) return null;

  let obj: any = answers;
  if (typeof answers === 'string') {
    const trimmed = answers.trim();
    if (!trimmed || trimmed.toLowerCase() === 'offline submission') return null;
    try {
      obj = JSON.parse(trimmed);
    } catch {
      return null;
    }
  }

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;

  const result: Record<number, string> = {};
  let hasAnyNumberedKey = false;
  for (const [k, v] of Object.entries(obj)) {
    const num = parseInt(k, 10);
    if (!isNaN(num) && num >= 1 && num <= 60) {
      hasAnyNumberedKey = true;
      result[num] = v === null || v === undefined ? '' : String(v);
    }
  }

  return hasAnyNumberedKey ? result : null;
}

export interface ParsedWritingOutput {
  key: string;
  taskNum: number;
  label: string;
  text: string;
  wordCount: number;
}

export function countEssayWords(text?: unknown): number {
  if (typeof text !== 'string') return 0;
  const trimmed = text.trim();
  if (!trimmed || trimmed.toLowerCase() === 'offline submission') return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function parseWritingSubmission(
  answers: unknown,
  isVi = false
): {
  outputs: ParsedWritingOutput[];
  task1Text: string;
  task2Text: string;
  totalWordCount: number;
  isOffline: boolean;
} {
  const outputs: ParsedWritingOutput[] = [];
  let task1Text = '';
  let task2Text = '';
  let isOffline = false;

  if (!answers) {
    return { outputs, task1Text, task2Text, totalWordCount: 0, isOffline: true };
  }

  let parsed: any = answers;
  if (typeof answers === 'string') {
    const trimmed = answers.trim();
    if (!trimmed || trimmed.toLowerCase() === 'offline submission') {
      return { outputs, task1Text, task2Text, totalWordCount: 0, isOffline: true };
    }
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = trimmed;
      }
    } else {
      parsed = trimmed;
    }
  }

  if (typeof parsed === 'string') {
    const wc = countEssayWords(parsed);
    if (wc > 0) {
      task2Text = parsed;
      outputs.push({
        key: 'essay',
        taskNum: 2,
        label: isVi ? 'Bài viết đã nộp' : 'Submitted Essay',
        text: parsed,
        wordCount: wc,
      });
    } else {
      isOffline = true;
    }
  } else if (parsed && typeof parsed === 'object') {
    const t1 = String(parsed.part1 ?? parsed.task1 ?? '').trim();
    const t2 = String(parsed.part2 ?? parsed.task2 ?? parsed.essay ?? parsed.text ?? '').trim();

    if (t1 && t1.toLowerCase() !== 'offline submission') {
      task1Text = t1;
      outputs.push({
        key: 'task1',
        taskNum: 1,
        label: isVi ? 'Bài viết Task 1' : 'Writing Task 1',
        text: t1,
        wordCount: countEssayWords(t1),
      });
    }

    if (t2 && t2.toLowerCase() !== 'offline submission') {
      task2Text = t2;
      outputs.push({
        key: 'task2',
        taskNum: 2,
        label: isVi ? 'Bài luận Task 2' : 'Writing Task 2',
        text: t2,
        wordCount: countEssayWords(t2),
      });
    }

    if (outputs.length === 0) {
      isOffline = true;
    }
  }

  const totalWordCount = outputs.reduce((sum, item) => sum + item.wordCount, 0);
  return { outputs, task1Text, task2Text, totalWordCount, isOffline };
}

export function parseWritingReports(aiFeedbackRaw: unknown): {
  part1: any | null;
  part2: any | null;
} {
  if (!aiFeedbackRaw) return { part1: null, part2: null };

  let parsed: any = aiFeedbackRaw;
  if (typeof aiFeedbackRaw === 'string') {
    try {
      parsed = JSON.parse(aiFeedbackRaw);
    } catch {
      return { part1: null, part2: null };
    }
  }

  if (!parsed || typeof parsed !== 'object') return { part1: null, part2: null };

  if (parsed.part1 || parsed.part2 || parsed.task1 || parsed.task2) {
    return {
      part1: parsed.part1 || parsed.task1 || null,
      part2: parsed.part2 || parsed.task2 || null,
    };
  }

  if (parsed.scores && parsed.feedback) {
    return { part1: null, part2: parsed };
  }

  return { part1: null, part2: null };
}
