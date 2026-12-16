import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { doc, getDoc, setDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useParentLang } from '../lib/parentLocale';
import { Submission, Assignment } from '../types';
import { format } from 'date-fns';
import {
  ArrowLeft,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  FileText,
  Clock,
  Calendar,
  Award,
  Play,
  ExternalLink,
  AlertCircle,
  Printer,
  Globe,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cleanTeacherFeedback, OrganizedTeacherFeedbackView } from '../components/SpeakingPerformanceReport';
import { SpeakingRecordingsReview } from '../components/SpeakingRecordingsReview';
import { WritingExaminerReportCard } from '../components/WritingPerformanceReport';
import {
  getListeningAnswerKey,
  getReadingAnswerKey,
  checkIeltsObjectiveAnswer,
  parseObjectiveAnswers,
  parseWritingSubmission,
  parseWritingReports,
} from '../lib/ieltsAnswerKeys';

const getFallbackTitle = (id: any) => {
  const strId = String(id);
  if (!/^\d+$/.test(strId)) return null;
  const numId = parseInt(strId, 10);
  if (!isNaN(numId) && numId >= 1 && numId <= 100) {
    const testNum = Math.ceil(numId / 4);
    let skill = 'Practice';
    if (numId % 4 === 1) skill = 'Reading';
    if (numId % 4 === 2) skill = 'Listening';
    if (numId % 4 === 3) skill = 'Writing';
    if (numId % 4 === 0) skill = 'Speaking';
    return `IELTS ${skill} Test ${testNum}`;
  }
  return null;
};

function getCefrFromBand(band: number | null): string | null {
  if (band === null || isNaN(band)) return null;
  if (band >= 8.5) return 'C2';
  if (band >= 7.0) return 'C1';
  if (band >= 5.5) return 'B2';
  if (band >= 4.0) return 'B1';
  return 'A2';
}

function getEmbedPreviewUrl(url?: string) {
  if (!url || typeof url !== 'string') return null;
  const clean = url.trim();
  if (!clean) return null;
  if (clean.includes('youtube.com/watch')) {
    try {
      const v = new URL(clean).searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    } catch {
      return null;
    }
  }
  if (clean.includes('youtu.be/')) {
    const match = clean.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  }
  if (clean.includes('drive.google.com')) {
    const dMatch = clean.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (dMatch) return `https://drive.google.com/file/d/${dMatch[1]}/preview`;
    const idMatch = clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch) return `https://drive.google.com/file/d/${idMatch[1]}/preview`;
    return clean.replace(/\/view.*$/, '/preview');
  }
  return null;
}

export function ParentTestResult() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const parentKey = searchParams.get('key') || '';
  const studentIdParam = searchParams.get('student') || '';

  // Parent View language selector: defaults to English ('en')
  const [lang, setLang] = useParentLang(true);
  const isVi = lang === 'vi';

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [accessDeniedCode, setAccessDeniedCode] = useState<'paused' | 'expired' | 'missing' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResult() {
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const subDoc = await getDoc(doc(db, 'submissions', id));
        if (!subDoc.exists()) {
          setLoading(false);
          return;
        }
        const raw = subDoc.data();
        const subData = {
          id: subDoc.id,
          ...raw,
          createdAt: raw.createdAt?.toMillis
            ? raw.createdAt.toMillis()
            : typeof raw.createdAt === 'number'
            ? raw.createdAt
            : Date.now(),
        } as Submission;

        const targetUid = studentIdParam || subData.userId;
        if (targetUid) {
          const userSnap = await getDoc(doc(db, 'users', targetUid));
          if (userSnap.exists()) {
            const uData = userSnap.data();
            setStudentProfile(uData);
            if (uData.parentAccess?.enabled === false) {
              setAccessDeniedCode('paused');
              setLoading(false);
              return;
            }
            if (
              uData.parentAccess?.token &&
              parentKey &&
              parentKey !== uData.parentAccess.token
            ) {
              setAccessDeniedCode('expired');
              setLoading(false);
              return;
            }
            if (
              uData.parentAccess?.token &&
              !parentKey &&
              location.pathname.startsWith('/parent/')
            ) {
              setAccessDeniedCode('missing');
              setLoading(false);
              return;
            }

            if (!isAdmin && typeof sessionStorage !== 'undefined') {
              const visitKey = `parent_viewed_${targetUid}`;
              if (!sessionStorage.getItem(visitKey)) {
                sessionStorage.setItem(visitKey, '1');
                setDoc(
                  doc(db, 'users', targetUid),
                  {
                    parentAccess: {
                      ...uData.parentAccess,
                      lastViewedAt: Date.now(),
                      viewCount: increment(1),
                    },
                  },
                  { merge: true }
                ).catch(() => {});
              }
            }
          }
        }

        setSubmission(subData);

        if (subData.assignmentId) {
          try {
            const assignDoc = await getDoc(doc(db, 'assignments', subData.assignmentId));
            if (assignDoc.exists()) {
              setAssignment({ id: assignDoc.id, ...assignDoc.data() } as Assignment);
            }
          } catch {
            // Optional assignment metadata
          }
        }
      } catch (err) {
        console.error('Error loading parent test result:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchResult();
  }, [id, studentIdParam, parentKey, location.pathname, isAdmin]);

  const handleBackToDashboard = () => {
    const uid = studentIdParam || submission?.userId;
    if (uid) {
      const course = (studentProfile?.course || '').toLowerCase();
      let dashBase = `/parent/dashboard/${uid}`;
      if (course === 'pet') dashBase = `/parent/pet/dashboard/${uid}`;
      else if (course === 'ket') dashBase = `/parent/ket/dashboard/${uid}`;
      else if (course === 'flyers' || course === 'flyer') dashBase = `/parent/flyers/dashboard/${uid}`;
      navigate(`${dashBase}${parentKey ? `?key=${encodeURIComponent(parentKey)}` : ''}`);
    } else {
      navigate(-1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-[#1E4DB7] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-400">
          {isVi ? 'Đang tải kết quả học tập...' : 'Loading result...'}
        </p>
      </div>
    );
  }

  if (accessDeniedCode) {
    const deniedMsg =
      accessDeniedCode === 'paused'
        ? isVi
          ? 'Liên kết xem kết quả tạm thời đang đóng. Quý Phụ huynh vui lòng liên hệ Giáo viên phụ trách.'
          : 'Parent access is currently paused. Please contact your teacher.'
        : accessDeniedCode === 'expired'
        ? isVi
          ? 'Mã QR hoặc liên kết này đã được đổi mới. Quý Phụ huynh vui lòng sử dụng mã QR mới nhất từ Giáo viên.'
          : 'This QR code or link has been reset. Please use the latest link from your teacher.'
        : isVi
        ? 'Vui lòng mở đường dẫn hoặc quét mã QR chính thức từ Giáo viên để xem kết quả.'
        : 'Please use a valid Parent QR code or link from your teacher.';

    return (
      <div className="max-w-md mx-auto my-10 bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 text-center shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3 border border-amber-200">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900 mb-1.5">
          {isVi ? 'Liên kết tạm ngưng' : 'Access Unavailable'}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">{deniedMsg}</p>
      </div>
    );
  }

  if (!submission || submission.isDeleted) {
    return (
      <div className="max-w-md mx-auto my-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-1.5">
          {isVi ? 'Không tìm thấy bài làm' : 'Result Not Found'}
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {isVi
            ? 'Kết quả bài kiểm tra này hiện không khả dụng.'
            : 'This test result is currently unavailable.'}
        </p>
        <button
          type="button"
          onClick={handleBackToDashboard}
          className="min-h-[42px] px-5 py-2.5 bg-[#1E4DB7] text-white font-bold rounded-xl text-sm cursor-pointer"
        >
          {isVi ? 'Quay lại Bảng tổng hợp' : 'Back to Dashboard'}
        </button>
      </div>
    );
  }

  const title =
    submission.assignmentTitle ||
    getFallbackTitle(submission.assignmentId) ||
    assignment?.title ||
    'IELTS Practice Test';

  let type = (submission.assignmentType || assignment?.type || '').toLowerCase();
  if (!type || type === 'unknown') {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('reading')) type = 'reading';
    else if (lowerTitle.includes('listening')) type = 'listening';
    else if (lowerTitle.includes('writing')) type = 'writing';
    else if (lowerTitle.includes('speaking')) type = 'speaking';
  }

  const candidateName =
    studentProfile?.nickname ||
    studentProfile?.name ||
    studentProfile?.displayName ||
    (submission as any).studentName ||
    'Student';

  const rubricScores = (submission as any).rubricScores;

  const teacherSummaryComment =
    submission.teacherComment ||
    (submission as any).feedback ||
    (submission.answers as any)?.teacherComment ||
    (submission.answers as any)?.feedback ||
    '';

  const teacherSummaryVi =
    submission.vietnameseTranslation ||
    submission.teacherCommentVi ||
    (submission.answers as any)?.vietnameseTranslation ||
    (submission.answers as any)?.teacherCommentVi ||
    '';

  const isSpeakingEvaluated = Boolean(
    submission.isEvaluated === true ||
      submission.evaluatedBy === 'admin' ||
      Boolean(rubricScores) ||
      ((submission.assignmentId === 'offline_speaking' ||
        title.toLowerCase().includes('offline') ||
        Boolean(teacherSummaryComment) ||
        Boolean(submission.aiFeedback)) &&
        submission.bandScore !== undefined &&
        submission.bandScore !== null)
  );

  // Objective (Listening / Reading) Answer Sheet Data
  const isObjectiveSkill = type === 'reading' || type === 'listening';
  const parsedObjectiveAnswers = isObjectiveSkill
    ? parseObjectiveAnswers(submission.answers)
    : null;
  const objectiveAnswerKey = isObjectiveSkill
    ? type === 'listening'
      ? getListeningAnswerKey(submission.assignmentId, title, assignment)
      : getReadingAnswerKey(submission.assignmentId, title, assignment)
    : null;

  const totalObjectiveQuestions = objectiveAnswerKey
    ? Math.max(40, Object.keys(objectiveAnswerKey).length)
    : 40;

  const computedObjectiveStats =
    isObjectiveSkill && parsedObjectiveAnswers && objectiveAnswerKey
      ? (() => {
          const rows = Array.from({ length: totalObjectiveQuestions }, (_, i) => {
            const qNum = i + 1;
            const userAns = (parsedObjectiveAnswers[qNum] ?? '').toString().trim();
            const correctAns = objectiveAnswerKey[qNum] ?? '';
            const isCorrect = checkIeltsObjectiveAnswer(userAns, correctAns);
            return { qNum, userAns, correctAns, isCorrect };
          });
          const correctCount = rows.filter((r) => r.isCorrect).length;
          return { rows, correctCount, incorrectCount: rows.length - correctCount };
        })()
      : null;

  const rawCorrectCount =
    submission.score !== undefined && submission.score !== null
      ? Number(submission.score)
      : computedObjectiveStats !== null
      ? computedObjectiveStats.correctCount
      : submission.percentage !== undefined && submission.percentage !== null
      ? Math.round((submission.percentage / 100) * totalObjectiveQuestions)
      : null;

  const accuracyPercent =
    rawCorrectCount !== null
      ? Math.round((Number(rawCorrectCount) / totalObjectiveQuestions) * 100)
      : null;

  // Writing Data
  const parsedWriting =
    type === 'writing' ? parseWritingSubmission(submission.answers, isVi) : null;
  const writingOutputs = parsedWriting?.outputs ?? [];
  const writingWordCount = parsedWriting?.totalWordCount ?? 0;
  const writingReports =
    type === 'writing' ? parseWritingReports((submission as any).aiFeedbackRaw) : { part1: null, part2: null };
  const hasStructuredWritingReports = Boolean(writingReports.part1 || writingReports.part2);

  // Speaking Data
  const isOfflineSpeaking =
    type === 'speaking' &&
    (submission.assignmentId === 'offline_speaking' ||
      title.toLowerCase().includes('offline') ||
      Boolean(
        submission.audioUrl &&
          (submission.audioUrl.includes('drive.google.com') ||
            submission.audioUrl.includes('youtube.com') ||
            submission.audioUrl.includes('youtu.be'))
      ));

  const parsedSpeakingAnswers =
    type === 'speaking' && submission.answers
      ? (() => {
          if (typeof submission.answers === 'object' && !Array.isArray(submission.answers)) {
            return submission.answers;
          }
          if (typeof submission.answers === 'string') {
            try {
              const obj = JSON.parse(submission.answers);
              if (obj && typeof obj === 'object') return obj;
            } catch {
              return null;
            }
          }
          return null;
        })()
      : null;

  const hasOnlineSpeakingRecordings = Boolean(
    type === 'speaking' &&
      !isOfflineSpeaking &&
      parsedSpeakingAnswers &&
      Object.keys(parsedSpeakingAnswers).length > 0
  );

  const numericBand =
    type === 'speaking' && !isSpeakingEvaluated
      ? null
      : submission.bandScore !== undefined && submission.bandScore !== null
      ? Number(submission.bandScore)
      : null;

  const displayBandScore =
    numericBand !== null && !isNaN(numericBand) ? numericBand.toFixed(1) : null;
  const cefrBadge = getCefrFromBand(numericBand);

  const completedDate = submission.createdAt
    ? format(submission.createdAt, 'MMM d, yyyy')
    : 'N/A';

  const timeSpentStr = submission.timeSpent
    ? `${Math.floor(submission.timeSpent / 60)}m ${submission.timeSpent % 60}s`
    : null;

  const embedVideoUrl = getEmbedPreviewUrl(submission.audioUrl);
  const correctedFileEmbedUrl = getEmbedPreviewUrl(submission.correctedFileUrl);
  const studentFileEmbedUrl = getEmbedPreviewUrl(submission.fileUrl);

  const effectiveSpeakingFeedback =
    teacherSummaryComment || (type === 'speaking' ? submission.aiFeedback || '' : '');

  const skillMeta =
    type === 'reading'
      ? { Icon: BookOpen, color: 'text-[#1E4DB7]', label: isVi ? 'Kỹ năng Đọc' : 'Reading' }
      : type === 'listening'
      ? { Icon: Headphones, color: 'text-emerald-700', label: isVi ? 'Kỹ năng Nghe' : 'Listening' }
      : type === 'writing'
      ? { Icon: PenTool, color: 'text-orange-700', label: isVi ? 'Kỹ năng Viết' : 'Writing' }
      : type === 'speaking'
      ? { Icon: Mic, color: 'text-purple-700', label: isVi ? 'Kỹ năng Nói' : 'Speaking' }
      : { Icon: FileText, color: 'text-slate-700', label: isVi ? 'Bài kiểm tra' : 'Assessment' };

  const SkillIcon = skillMeta.Icon;

  const renderObjectiveAnswerRow = (row: {
    qNum: number;
    userAns: string;
    correctAns: string;
    isCorrect: boolean;
  }) => {
    const displayUserAns = row.userAns ? row.userAns.toUpperCase() : '';
    return (
      <div
        key={row.qNum}
        className={`w-full text-left flex border min-h-[44px] rounded-lg overflow-hidden shadow-2xs ${
          row.isCorrect ? 'border-green-300' : 'border-red-300'
        }`}
      >
        <div
          className={`w-10 flex items-center justify-center font-bold text-sm sm:text-base border-r shrink-0 tabular-nums ${
            row.isCorrect
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {row.qNum}
        </div>
        <div
          className={`flex-1 flex flex-col justify-center px-3.5 py-2 font-medium text-sm bg-white min-w-0 ${
            row.isCorrect ? 'text-green-900' : 'text-slate-900'
          }`}
        >
          <span
            className={
              row.isCorrect
                ? 'font-semibold break-words'
                : displayUserAns
                ? 'text-red-600 line-through opacity-85 break-words'
                : 'text-slate-400 italic text-xs'
            }
          >
            {displayUserAns || (isVi ? 'Chưa trả lời' : 'No Answer')}
          </span>
          {!row.isCorrect && row.correctAns && (
            <span className="text-xs font-bold mt-1 flex items-center gap-1 text-green-600 break-words">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{row.correctAns}</span>
            </span>
          )}
        </div>
        <div
          className={`w-11 border-l flex items-center justify-center font-bold text-lg shrink-0 ${
            row.isCorrect
              ? 'border-green-200 bg-green-100 text-green-600'
              : 'border-red-200 bg-red-100 text-red-600'
          }`}
        >
          {row.isCorrect ? '✓' : '✗'}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto py-1 sm:py-4 space-y-4 sm:space-y-6 pb-16">
      {/* Compact Mobile-Optimized Top Action Bar */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={handleBackToDashboard}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1E4DB7] hover:border-blue-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isVi ? 'Quay lại' : 'Back'}</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {/* Parent Language Selector: English (default) | Tiếng Việt */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[32px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('vi')}
              className={`min-h-[32px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'vi' ? 'bg-white text-[#1E4DB7] shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tiếng Việt
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            title={isVi ? 'In phiếu điểm' : 'Print Report'}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1E4DB7] hover:border-blue-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">{isVi ? 'In phiếu điểm' : 'Print'}</span>
          </button>
        </div>
      </div>

      {/* Official Score Report Card */}
      <div className="bg-white rounded-3xl sm:rounded-[2rem] border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-8 md:p-10 border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
          {/* Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500 mb-2.5 tabular-nums">
            <span className={`inline-flex items-center gap-1.5 font-bold ${skillMeta.color}`}>
              <SkillIcon className="w-3.5 h-3.5" />
              {skillMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {completedDate}
            </span>
            {timeSpentStr && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {timeSpentStr}
                </span>
              </>
            )}
            {cefrBadge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-slate-700">CEFR {cefrBadge}</span>
              </>
            )}
          </div>

          <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mb-5 sm:mb-6">
            {title}
          </h1>

          {/* Candidate Name + Score Summary */}
          <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 sm:gap-6 p-4 sm:p-6 rounded-2xl bg-blue-50/60 border border-blue-100">
            <div className="flex-1 min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isVi ? 'Họ và tên Học viên' : 'Candidate Name'}
              </span>
              <div className="bg-white border border-blue-100 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl text-base sm:text-lg font-black text-blue-950 uppercase tracking-wide truncate">
                {candidateName}
              </div>
            </div>

            <div
              className={`grid gap-3 shrink-0 tabular-nums ${
                (isObjectiveSkill && rawCorrectCount !== null) ||
                (type === 'writing' && writingWordCount > 0)
                  ? 'grid-cols-2 sm:flex'
                  : 'grid-cols-1 sm:flex'
              }`}
            >
              {isObjectiveSkill && rawCorrectCount !== null && (
                <div className="text-center px-3.5 py-3 sm:px-6 sm:py-4 rounded-2xl bg-white border border-blue-100 sm:min-w-[135px] flex flex-col justify-center">
                  <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                    {isVi ? 'Số câu đúng' : 'Raw Score'}
                  </span>
                  <span className="text-3xl sm:text-4xl font-black text-[#1E4DB7]">
                    {rawCorrectCount}
                    <span className="text-base sm:text-lg font-bold text-slate-400">
                      /{totalObjectiveQuestions}
                    </span>
                  </span>
                  {accuracyPercent !== null && (
                    <span className="block text-[10px] sm:text-[11px] font-semibold text-slate-400 mt-0.5">
                      {isVi ? `Đạt ${accuracyPercent}%` : `${accuracyPercent}% accuracy`}
                    </span>
                  )}
                </div>
              )}

              {type === 'writing' && writingWordCount > 0 && (
                <div className="text-center px-3.5 py-3 sm:px-6 sm:py-4 rounded-2xl bg-white border border-orange-200 sm:min-w-[130px] flex flex-col justify-center">
                  <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                    {isVi ? 'Tổng số từ' : 'Word Count'}
                  </span>
                  <span className="text-3xl sm:text-4xl font-black text-orange-600">
                    {writingWordCount}
                  </span>
                </div>
              )}

              <div className="text-center px-3.5 py-3 sm:px-6 sm:py-4 rounded-2xl bg-emerald-50 border border-emerald-300 sm:min-w-[135px] flex flex-col justify-center">
                <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-0.5">
                  {isVi ? 'Điểm Band' : 'Band Score'}
                </span>
                <span className="text-3xl sm:text-4xl font-black text-emerald-600">
                  {displayBandScore ?? (isVi ? 'Chờ chấm' : 'Pending')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Body Content by Skill */}
        <div className="p-4 sm:p-8 md:p-10 space-y-8">
          {/* ============================================================== */}
          {/* LISTENING & READING: OFFICIAL 1-40 ANSWER SHEET                */}
          {/* ============================================================== */}
          {isObjectiveSkill && computedObjectiveStats && (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#183473]" />
                  {isVi
                    ? type === 'listening'
                      ? 'Chi tiết Phiếu trả lời Kỹ năng Nghe (Câu 1–40)'
                      : 'Chi tiết Phiếu trả lời Kỹ năng Đọc (Câu 1–40)'
                    : type === 'listening'
                    ? 'Listening Answer Sheet Breakdown (Q1–Q40)'
                    : 'Reading Answer Sheet Breakdown (Q1–Q40)'}
                </h2>
                <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 text-green-700 border border-green-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {computedObjectiveStats.correctCount}{' '}
                    {isVi ? 'Đúng' : 'Correct'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200">
                    <XCircle className="w-3.5 h-3.5" />
                    {computedObjectiveStats.incorrectCount}{' '}
                    {isVi ? 'Sai' : 'Incorrect'}
                  </span>
                </div>
              </div>

              {/* Official IELTS Navy Banner */}
              <div className="font-bold text-sm sm:text-lg py-2.5 sm:py-3 px-4 sm:px-6 flex justify-between rounded-xl shadow-sm uppercase tracking-widest bg-[#183473] text-white select-none">
                <span>{type === 'listening' ? 'Listening' : 'Reading'}</span>
                <span>{type === 'listening' ? 'Listening' : 'Reading'}</span>
                <span className="hidden sm:inline">
                  {type === 'listening' ? 'Listening' : 'Reading'}
                </span>
                <span className="hidden md:inline">
                  {type === 'listening' ? 'Listening' : 'Reading'}
                </span>
              </div>

              {/* 2-Column 1-20 & 21-40 Answer Sheet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-10 gap-y-3">
                <div className="flex flex-col gap-2.5">
                  {computedObjectiveStats.rows
                    .slice(0, Math.ceil(computedObjectiveStats.rows.length / 2))
                    .map(renderObjectiveAnswerRow)}
                </div>
                <div className="flex flex-col gap-2.5">
                  {computedObjectiveStats.rows
                    .slice(Math.ceil(computedObjectiveStats.rows.length / 2))
                    .map(renderObjectiveAnswerRow)}
                </div>
              </div>
            </div>
          )}

          {/* Offline Objective Note if no digital 1-40 answers */}
          {isObjectiveSkill && !computedObjectiveStats && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">
                {isVi
                  ? 'Bài kiểm tra này được thực hiện trên giấy tại lớp. Điểm số đã được Giáo viên cập nhật trực tiếp theo thang điểm IELTS chuẩn.'
                  : 'This assessment was completed on paper in class. Official results were recorded by the teacher on the standard IELTS Band scale.'}
              </p>
              {(submission.fileUrl || submission.correctedFileUrl) && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {submission.correctedFileUrl && (
                    <a
                      href={submission.correctedFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs sm:text-sm border border-emerald-200 transition-colors"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>{isVi ? 'Xem bài đã chấm' : 'View Corrected Sheet'}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}
                  {submission.fileUrl && (
                    <a
                      href={submission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1E4DB7] font-bold text-xs sm:text-sm border border-blue-200 transition-colors"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>{isVi ? 'Xem bài làm học viên' : 'View Student File'}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* SPEAKING: RUBRIC + VIDEO/RECORDINGS + FEEDBACK                 */}
          {/* ============================================================== */}
          {type === 'speaking' && isSpeakingEvaluated && rubricScores && (
            <div className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600" />
                {isVi ? 'Điểm thành phần Kỹ năng Nói' : 'Speaking Criteria Breakdown'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 tabular-nums">
                {[
                  {
                    label: isVi ? 'Độ trôi chảy' : 'Fluency & Coherence',
                    val: rubricScores.FC ?? rubricScores.fluency,
                  },
                  {
                    label: isVi ? 'Vốn từ vựng' : 'Lexical Resource',
                    val: rubricScores.LR ?? rubricScores.lexical,
                  },
                  {
                    label: isVi ? 'Ngữ pháp' : 'Grammar Range',
                    val: rubricScores.GRA ?? rubricScores.grammar,
                  },
                  {
                    label: isVi ? 'Phát âm' : 'Pronunciation',
                    val: rubricScores.PR ?? rubricScores.pronunciation,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 sm:p-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-center"
                  >
                    <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                      {item.label}
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-purple-700">
                      {item.val !== undefined && item.val !== null ? Number(item.val).toFixed(1) : '-'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Speaking Offline Video / Single Audio Recording */}
          {type === 'speaking' && submission.audioUrl && (
            <div className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Play className="w-4 h-4 text-purple-600" />
                {isVi ? 'Phần thi Nói của Học viên' : 'Student Speaking Recording'}
              </h2>
              {embedVideoUrl ? (
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
                  <iframe
                    src={embedVideoUrl}
                    title={title}
                    className="absolute inset-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>
              ) : (
                <a
                  href={submission.audioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-sm border border-purple-200 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span>{isVi ? 'Mở bài nói của học viên' : 'Open Student Recording'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Speaking Online Per-Question Audio Recordings */}
          {hasOnlineSpeakingRecordings && (
            <div className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Mic className="w-4 h-4 text-purple-600" />
                {isVi ? 'Ghi âm từng phần thi Nói (Part 1–3)' : 'Speaking Question Recordings (Parts 1–3)'}
              </h2>
              <div className="p-4 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80">
                <SpeakingRecordingsReview
                  testId={submission.assignmentTitle || submission.assignmentId}
                  providedAudioUrl={submission.audioUrl}
                  providedAnswers={parsedSpeakingAnswers}
                  submissionId={submission.id}
                  readOnly={true}
                  embedded={true}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* WRITING: ESSAYS + FILES + EXAMINER REPORT + FEEDBACK           */}
          {/* ============================================================== */}
          {type === 'writing' && (
            <div className="space-y-6">
              {/* Student Written Essays */}
              {writingOutputs.length > 0 && (
                <div className="space-y-3.5">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-orange-500" />
                    {isVi ? 'Bài viết của Học viên' : 'Student Written Response'}
                  </h2>
                  {writingOutputs.map((out) => (
                    <div
                      key={out.key}
                      className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70 tabular-nums">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-orange-700">
                          {out.label}
                        </span>
                        <span className="text-xs font-bold text-slate-500 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                          {out.wordCount} {isVi ? 'từ' : 'words'}
                        </span>
                      </div>
                      <p className="text-slate-800 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                        {out.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Attached Writing Files (Always visible for both Online & Offline Writing) */}
              {(submission.correctedFileUrl || submission.fileUrl) && (
                <div className="space-y-3">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    {isVi ? 'Tài liệu & Bài chấm đính kèm' : 'Attached Writing Files'}
                  </h2>

                  <div className="flex flex-wrap gap-3">
                    {submission.correctedFileUrl && (
                      <a
                        href={submission.correctedFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs sm:text-sm border border-emerald-200 transition-colors"
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span>
                          {isVi
                            ? 'Xem bài viết đã được Giáo viên chấm sửa'
                            : 'View Teacher Corrected Writing'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                    {submission.fileUrl && (
                      <a
                        href={submission.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs sm:text-sm border border-orange-200 transition-colors"
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span>
                          {isVi ? 'Xem bài viết gốc của học viên' : 'View Original Student File'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>

                  {/* Embedded preview for Google Drive corrected writing or student file */}
                  {(correctedFileEmbedUrl || studentFileEmbedUrl) && (
                    <div className="relative w-full aspect-[4/3] sm:aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                      <iframe
                        src={(correctedFileEmbedUrl || studentFileEmbedUrl) as string}
                        title={title}
                        className="absolute inset-0 w-full h-full border-0"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Official IELTS Examiner Report Card(s) for Writing */}
              {hasStructuredWritingReports && (
                <div className="space-y-6">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-orange-600" />
                    {isVi
                      ? 'Phiếu chấm chi tiết Kỹ năng Viết (4 Tiêu chí IELTS)'
                      : 'Detailed Writing Examiner Report'}
                  </h2>
                  {writingReports.part1 && (
                    <WritingExaminerReportCard
                      taskNum={1}
                      text={parsedWriting?.task1Text || ''}
                      report={writingReports.part1}
                      readOnly={true}
                    />
                  )}
                  {writingReports.part2 && (
                    <WritingExaminerReportCard
                      taskNum={2}
                      text={parsedWriting?.task2Text || ''}
                      report={writingReports.part2}
                      readOnly={true}
                    />
                  )}
                </div>
              )}

              {/* Markdown Writing Evaluation Fallback if aiFeedback exists without aiFeedbackRaw */}
              {!hasStructuredWritingReports && submission.aiFeedback && (
                <div className="space-y-3">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Award className="w-4 h-4 text-orange-600" />
                    {isVi ? 'Đánh giá chi tiết bài Viết' : 'Detailed Writing Evaluation'}
                  </h2>
                  <div className="p-4 sm:p-6 rounded-2xl bg-orange-50/40 border border-orange-200/70 prose prose-slate max-w-none text-sm sm:text-base">
                    <Markdown>{submission.aiFeedback}</Markdown>
                  </div>
                </div>
              )}

              {/* Clean Offline Writing Notice if no essay text, no file, and no evaluation report yet */}
              {writingOutputs.length === 0 &&
                !submission.correctedFileUrl &&
                !submission.fileUrl &&
                !hasStructuredWritingReports &&
                !submission.aiFeedback &&
                !teacherSummaryComment &&
                !teacherSummaryVi && (
                  <div className="p-5 rounded-2xl bg-orange-50/50 border border-orange-200/70 text-center space-y-1.5">
                    <p className="text-sm font-bold text-slate-800">
                      {isVi
                        ? 'Bài viết thực hành trên giấy tại lớp'
                        : 'Offline Paper Writing Assignment'}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {isVi
                        ? 'Điểm Band đã được Giáo viên chấm và ghi nhận. Bài viết bản giấy đã được trao trực tiếp cho học viên tại lớp.'
                        : 'Band score has been graded and recorded by the teacher. Written paper work was reviewed directly in class.'}
                    </p>
                  </div>
                )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TEACHER FEEDBACK SUMMARY (ALL SKILLS)                          */}
          {/* ============================================================== */}
          {effectiveSpeakingFeedback || teacherSummaryVi ? (
            <div className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#1E4DB7]" />
                {isVi ? 'Nhận xét & Đánh giá của Giáo viên' : 'Teacher Evaluation'}
              </h2>
              <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
                {isVi && teacherSummaryVi ? (
                  <>
                    <div className="prose prose-slate max-w-none text-sm sm:text-base">
                      <Markdown>{teacherSummaryVi}</Markdown>
                    </div>
                    {effectiveSpeakingFeedback && (
                      <div className="pt-4 border-t border-slate-200">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Nhận xét gốc (Tiếng Anh)
                        </h4>
                        {type === 'speaking' ? (
                          <OrganizedTeacherFeedbackView
                            feedback={cleanTeacherFeedback(effectiveSpeakingFeedback)}
                          />
                        ) : (
                          <div className="prose prose-slate max-w-none text-sm">
                            <Markdown>{effectiveSpeakingFeedback}</Markdown>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {effectiveSpeakingFeedback &&
                      (type === 'speaking' ? (
                        <OrganizedTeacherFeedbackView
                          feedback={cleanTeacherFeedback(effectiveSpeakingFeedback)}
                        />
                      ) : (
                        <div className="prose prose-slate max-w-none text-sm sm:text-base">
                          <Markdown>{effectiveSpeakingFeedback}</Markdown>
                        </div>
                      ))}
                    {teacherSummaryVi && (
                      <div className="pt-4 border-t border-slate-200">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">
                          Bản dịch Tiếng Việt
                        </h4>
                        <div className="prose prose-slate max-w-none text-sm">
                          <Markdown>{teacherSummaryVi}</Markdown>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : (
            isObjectiveSkill &&
            computedObjectiveStats && (
              <p className="text-xs sm:text-sm text-slate-500 text-center pt-2">
                {isVi
                  ? 'Kết quả chấm tự động theo thang điểm IELTS chuẩn.'
                  : 'Official score calculated on the standard IELTS Band scale.'}
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
