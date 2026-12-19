import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, Navigate } from 'react-router';
import {
  doc,
  onSnapshot,
  updateDoc,
  setDoc,
  collection,
  query,
  where,
  limit,
  increment,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { isQuotaExceededError } from '../../lib/errorHandler';
import { useParentLang } from '../../lib/parentLocale';
import {
  FLYERS_PAPER_META,
  FLYERS_PAPER_ORDER,
  type FlyersPaperKey,
  type FlyersShieldsDoc,
  type FlyersActivityEntry,
  resolveFlyersLiveShields,
  getFlyersReadiness,
  getPaperDescriptor,
  formatShortDate,
} from '../../utils/flyersShields';
import { CambridgeShieldRow } from '../../components/CambridgeShieldEmblem';
import { FlyersShieldCalculator } from '../../components/FlyersShieldCalculator';
import { ParentAccessModal } from '../../components/ParentAccessModal';
import { StudentCredentialsModal } from '../../components/StudentCredentialsModal';
import { PhysicalMoneyVaultCard } from '../../components/PhysicalMoneyVaultCard';
import {
  QrCode,
  Key,
  Pencil,
  Printer,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  RotateCcw,
  MessageSquare,
  X,
  Check,
  Lock,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Calculator,
  Camera,
  Languages,
} from 'lucide-react';

interface FlyersDashboardProps {
  isShared?: boolean;
  isParentView?: boolean;
}

type FlyersTab = 'overview' | 'readingWriting' | 'listening' | 'speaking' | 'history' | 'calculator';

const PAPER_THEME: Record<
  FlyersPaperKey,
  {
    cardBg: string;
    ambientGlow: string;
    squircleBg: string;
    titleColor: string;
    discBg: string;
    scoreColor: string;
    barColor: string;
    barHover: string;
    textAccent: string;
    tableWrapper: string;
    tableHeader: string;
    headerText: string;
    rowHover: string;
    divider: string;
    badgeBg: string;
    borderSection: string;
  }
> = {
  readingWriting: {
    cardBg:
      'bg-gradient-to-b from-white via-blue-50/35 to-blue-50/75 border-2 border-blue-300/80 shadow-[0_8px_25px_rgba(37,99,235,0.08)] hover:shadow-[0_14px_34px_rgba(37,99,235,0.15)] hover:border-blue-400',
    ambientGlow: 'bg-blue-200/45 group-hover:bg-blue-200/65',
    squircleBg:
      'from-white to-blue-100/90 border border-blue-200 shadow-[0_4px_16px_rgba(37,99,235,0.14)]',
    titleColor: 'text-[#1E4DB7]',
    discBg:
      'from-white via-white to-blue-50/80 border-2 border-blue-200 shadow-[0_4px_16px_rgba(30,77,183,0.10)]',
    scoreColor: 'text-[#1E4DB7]',
    barColor: 'bg-blue-600',
    barHover: 'hover:bg-blue-700',
    textAccent: 'text-blue-600',
    tableWrapper:
      'bg-gradient-to-b from-white via-blue-50/20 to-blue-50/40 rounded-3xl border border-blue-200/80 shadow-[0_10px_30px_rgba(37,99,235,0.07)] overflow-hidden',
    tableHeader: 'bg-gradient-to-r from-blue-50 via-blue-100/50 to-sky-50/40 border-b border-blue-100',
    headerText: 'text-blue-900/75',
    rowHover: 'hover:bg-blue-50/70',
    divider: 'divide-blue-100/70',
    badgeBg: 'bg-blue-100 text-[#1E4DB7]',
    borderSection: 'border-blue-100',
  },
  listening: {
    cardBg:
      'bg-gradient-to-b from-white via-emerald-50/35 to-emerald-50/75 border-2 border-emerald-300/80 shadow-[0_8px_25px_rgba(16,185,129,0.08)] hover:shadow-[0_14px_34px_rgba(16,185,129,0.15)] hover:border-emerald-400',
    ambientGlow: 'bg-emerald-200/45 group-hover:bg-emerald-200/65',
    squircleBg:
      'from-white to-emerald-100/90 border border-emerald-200 shadow-[0_4px_16px_rgba(16,185,129,0.14)]',
    titleColor: 'text-[#059669]',
    discBg:
      'from-white via-white to-emerald-50/80 border-2 border-emerald-200 shadow-[0_4px_16px_rgba(5,150,105,0.10)]',
    scoreColor: 'text-[#047857]',
    barColor: 'bg-emerald-500',
    barHover: 'hover:bg-emerald-600',
    textAccent: 'text-emerald-600',
    tableWrapper:
      'bg-gradient-to-b from-white via-emerald-50/20 to-emerald-50/40 rounded-3xl border border-emerald-200/80 shadow-[0_10px_30px_rgba(16,185,129,0.07)] overflow-hidden',
    tableHeader:
      'bg-gradient-to-r from-emerald-50 via-emerald-100/50 to-teal-50/40 border-b border-emerald-100',
    headerText: 'text-emerald-900/75',
    rowHover: 'hover:bg-emerald-50/70',
    divider: 'divide-emerald-100/70',
    badgeBg: 'bg-emerald-100 text-[#047857]',
    borderSection: 'border-emerald-100',
  },
  speaking: {
    cardBg:
      'bg-gradient-to-b from-white via-purple-50/35 to-purple-50/75 border-2 border-purple-300/80 shadow-[0_8px_25px_rgba(168,85,247,0.08)] hover:shadow-[0_14px_34px_rgba(168,85,247,0.15)] hover:border-purple-400',
    ambientGlow: 'bg-purple-200/45 group-hover:bg-purple-200/65',
    squircleBg:
      'from-white to-purple-100/90 border border-purple-200 shadow-[0_4px_16px_rgba(168,85,247,0.14)]',
    titleColor: 'text-[#9333EA]',
    discBg:
      'from-white via-white to-purple-50/80 border-2 border-purple-200 shadow-[0_4px_16px_rgba(147,51,234,0.10)]',
    scoreColor: 'text-[#7E22CE]',
    barColor: 'bg-purple-500',
    barHover: 'hover:bg-purple-600',
    textAccent: 'text-purple-600',
    tableWrapper:
      'bg-gradient-to-b from-white via-purple-50/20 to-purple-50/40 rounded-3xl border border-purple-200/80 shadow-[0_10px_30px_rgba(168,85,247,0.07)] overflow-hidden',
    tableHeader:
      'bg-gradient-to-r from-purple-50 via-purple-100/50 to-fuchsia-50/40 border-b border-purple-100',
    headerText: 'text-purple-900/75',
    rowHover: 'hover:bg-purple-50/70',
    divider: 'divide-purple-100/70',
    badgeBg: 'bg-purple-100 text-[#7E22CE]',
    borderSection: 'border-purple-100',
  },
};

function SkillArtwork({ paper }: { paper: FlyersPaperKey }) {
  if (paper === 'readingWriting') {
    return (
      <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
        <path
          d="M6 7.5C6 6.39543 6.89543 5.5 8 5.5C10.5 5.5 13.5 6.5 15 8.2V24.5C13.5 23 10.5 22 8 22C6.89543 22 6 22.8954 6 24V7.5Z"
          fill="#1E4DB7"
        />
        <path
          d="M26 7.5C26 6.39543 25.1046 5.5 24 5.5C21.5 5.5 18.5 6.5 17 8.2V24.5C18.5 23 21.5 22 24 22C25.1046 22 26 22.8954 26 24V7.5Z"
          fill="#2563EB"
        />
        <path d="M16 8V24.5" stroke="#1D4ED8" strokeWidth="1" />
        <line x1="19.5" y1="10.5" x2="23.5" y2="10.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="19.5" y1="14" x2="23.5" y2="14" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="19.5" y1="17.5" x2="22.5" y2="17.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (paper === 'listening') {
    return (
      <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
        <path
          d="M6 16C6 10.4772 10.4772 6 16 6C21.5228 6 26 10.4772 26 16V22C26 24.2091 24.2091 26 22 26H21C19.8954 26 19 25.1046 19 24V18C19 16.8954 19.8954 16 21 16H23V16C23 12.134 19.866 9 16 9C12.134 9 9 12.134 9 16V16H11C12.1046 16 13 16.8954 13 18V24C13 25.1046 12.1046 26 11 26H10C7.79086 26 6 24.2091 6 22V16Z"
          fill="#059669"
        />
        <circle cx="21" cy="20" r="1.5" fill="white" />
        <circle cx="11" cy="20" r="1.5" fill="white" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
      <rect x="11.5" y="5" width="9" height="14" rx="4.5" fill="#9333EA" />
      <line x1="14" y1="9" x2="18" y2="9" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="14" y1="12" x2="18" y2="12" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M8 14.5C8 18.9183 11.5817 22.5 16 22.5C20.4183 22.5 24 18.9183 24 14.5"
        stroke="#9333EA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M16 22.5V27M11 27H21" stroke="#9333EA" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Dashboard({ isShared = false, isParentView = false }: FlyersDashboardProps) {
  const { userId: paramUserId } = useParams<{ userId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, isAdmin, userCourse } = useAuth();

  const isParentMode = isParentView || isShared;
  const queryUserId = searchParams.get('userId');
  const accessKey = searchParams.get('key') || '';
  const targetUserId = paramUserId || queryUserId || user?.uid || '';
  const canAdminEdit = Boolean(isAdmin && !isParentMode);
  const canEditProfile = Boolean(
    !isParentMode && user && (isAdmin || user.uid === targetUserId)
  );

  const [lang, setLang] = useParentLang(true);
  const isVi = lang === 'vi';

  const [profile, setProfile] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState(false);

  const [activeTab, setActiveTab] = useState<FlyersTab>('overview');

  // Live shield highlight animation state
  const prevShieldsRef = useRef<Record<FlyersPaperKey, number> | null>(null);
  const [recentlyUpdated, setRecentlyUpdated] = useState<Record<FlyersPaperKey, boolean>>({
    readingWriting: false,
    listening: false,
    speaking: false,
  });
  const [savingPaper, setSavingPaper] = useState<FlyersPaperKey | null>(null);
  const [liveBanner, setLiveBanner] = useState<string | null>(null);

  // Teacher live note editor state
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Ledger filters
  const [historyPaperFilter, setHistoryPaperFilter] = useState<'all' | FlyersPaperKey>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isParentQrOpen, setIsParentQrOpen] = useState(false);
  const [isCredentialsOpen, setIsCredentialsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<FlyersActivityEntry | null>(null);

  // Edit Profile draft
  const [profileDraft, setProfileDraft] = useState({
    name: '',
    nickname: '',
    motto: '',
    photoURL: '',
    username: '',
    password: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Add Test Entry modal draft
  const [entryPaper, setEntryPaper] = useState<FlyersPaperKey>('readingWriting');
  const [entryName, setEntryName] = useState('');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [entryTime, setEntryTime] = useState('');
  const [entryLink, setEntryLink] = useState('');
  const [entryFeedback, setEntryFeedback] = useState('');
  const [entryScoreInfo, setEntryScoreInfo] = useState({
    rawScore: 36,
    maxScore: 50,
    shields: 4,
  });
  const [syncAutoOnSave, setSyncAutoOnSave] = useState(true);
  const [savingEntry, setSavingEntry] = useState(false);

  // Subscribe live to user document & submissions
  useEffect(() => {
    if (!targetUserId) {
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    setErrorBanner(null);
    setPhotoLoadError(false);

    const userRef = doc(db, 'users', targetUserId);
    const unsubUser = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setProfile({ id: snap.id, ...snap.data() });
        } else {
          setProfile(null);
        }
        setLoadingProfile(false);
      },
      (err) => {
        console.error('Flyers user snapshot error:', err);
        setLoadingProfile(false);
        if (isQuotaExceededError(err)) {
          setErrorBanner(
            isVi
              ? 'Hệ thống đang đạt giới hạn truy cập tạm thời. Vui lòng thử lại sau ít phút.'
              : 'Live sync is temporarily paused due to high traffic. Please refresh in a moment.'
          );
        } else {
          setErrorBanner(
            isVi ? 'Không thể tải dữ liệu học sinh lúc này.' : 'Unable to load student record right now.'
          );
        }
      }
    );

    const subsQuery = query(
      collection(db, 'submissions'),
      where('userId', '==', targetUserId),
      limit(40)
    );
    const unsubSubs = onSnapshot(
      subsQuery,
      (snap) => {
        setSubmissions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.warn('Flyers submissions snapshot skipped:', err?.message || err);
      }
    );

    return () => {
      unsubUser();
      unsubSubs();
    };
  }, [targetUserId]);

  // One-time parent visit counter
  useEffect(() => {
    if (!isParentMode || !targetUserId || !profile) return;
    if (profile?.parentAccess?.enabled === false) return;
    const expectedToken = profile?.parentAccess?.token;
    if (expectedToken && accessKey && expectedToken !== accessKey) return;

    const visitKey = `parent_flyers_visit_${targetUserId}`;
    try {
      if (window.sessionStorage.getItem(visitKey)) return;
      window.sessionStorage.setItem(visitKey, '1');
    } catch {
      return;
    }

    setDoc(
      doc(db, 'users', targetUserId),
      {
        parentAccess: {
          viewCount: increment(1),
          lastViewedAt: Date.now(),
        },
      },
      { merge: true }
    ).catch((err) => {
      console.warn('Parent visit count update skipped:', err?.message || err);
    });
  }, [isParentMode, targetUserId, Boolean(profile)]);

  const summary = useMemo(() => {
    const shieldsDoc = (profile?.flyersShields || null) as FlyersShieldsDoc | null;
    return resolveFlyersLiveShields(shieldsDoc, profile?.flyersActivities, submissions);
  }, [profile?.flyersShields, profile?.flyersActivities, submissions]);

  // Detect live shield updates across snapshots
  useEffect(() => {
    if (loadingProfile || !profile) return;
    const current: Record<FlyersPaperKey, number> = {
      readingWriting: summary.readingWriting.shields,
      listening: summary.listening.shields,
      speaking: summary.speaking.shields,
    };

    if (prevShieldsRef.current) {
      const changed: FlyersPaperKey[] = [];
      for (const paper of FLYERS_PAPER_ORDER) {
        if (prevShieldsRef.current[paper] !== current[paper]) {
          changed.push(paper);
        }
      }
      if (changed.length > 0) {
        setRecentlyUpdated((prev) => {
          const next = { ...prev };
          changed.forEach((p) => {
            next[p] = true;
          });
          return next;
        });
        const labelList = changed
          .map((p) => (isVi ? FLYERS_PAPER_META[p].labelVi : FLYERS_PAPER_META[p].labelEn))
          .join(', ');
        setLiveBanner(
          isVi ? `Đã cập nhật khiên: ${labelList}` : `Updated shields: ${labelList}`
        );

        const timer = window.setTimeout(() => {
          setRecentlyUpdated({
            readingWriting: false,
            listening: false,
            speaking: false,
          });
        }, 2200);
        const bannerTimer = window.setTimeout(() => {
          setLiveBanner(null);
        }, 3800);

        prevShieldsRef.current = current;
        return () => {
          window.clearTimeout(timer);
          window.clearTimeout(bannerTimer);
        };
      }
    }

    prevShieldsRef.current = current;
  }, [
    loadingProfile,
    Boolean(profile),
    summary.readingWriting.shields,
    summary.listening.shields,
    summary.speaking.shields,
  ]);

  useEffect(() => {
    if (!editingNote) {
      setNoteDraft(summary.teacherNote || '');
    }
  }, [summary.teacherNote, editingNote]);

  const allActivitiesChrono = useMemo(
    () =>
      [
        ...summary.mergedActivities.readingWriting,
        ...summary.mergedActivities.listening,
        ...summary.mergedActivities.speaking,
      ].sort((a, b) => b.createdAtMs - a.createdAtMs),
    [summary.mergedActivities]
  );

  const filteredEntries = useMemo(() => {
    const base =
      historyPaperFilter === 'all'
        ? allActivitiesChrono
        : summary.mergedActivities[historyPaperFilter];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q) ||
        (entry.feedback && entry.feedback.toLowerCase().includes(q))
    );
  }, [allActivitiesChrono, summary.mergedActivities, historyPaperFilter, searchTerm]);

  const handleLiveShieldSelect = async (paper: FlyersPaperKey, nextShields: number) => {
    if (!canAdminEdit || !targetUserId) return;
    setSavingPaper(paper);
    setErrorBanner(null);
    const now = Date.now();
    const updaterName = user?.displayName || user?.email || 'Teacher';

    try {
      await updateDoc(doc(db, 'users', targetUserId), {
        [`flyersShields.${paper}`]: {
          mode: 'manual',
          shields: nextShields,
          updatedAt: now,
          updatedBy: updaterName,
        },
        'flyersShields.lastUpdatedAt': now,
        'flyersShields.lastUpdatedBy': updaterName,
      });
    } catch (err) {
      console.error('Failed to update Flyers shield:', err);
      setErrorBanner(
        isVi
          ? 'Không thể lưu cập nhật khiên. Vui lòng thử lại.'
          : 'Could not save live shield update. Please try again.'
      );
    } finally {
      setSavingPaper(null);
    }
  };

  const handleResetPaperToAuto = async (paper: FlyersPaperKey) => {
    if (!canAdminEdit || !targetUserId) return;
    setSavingPaper(paper);
    setErrorBanner(null);
    const now = Date.now();
    const updaterName = user?.displayName || user?.email || 'Teacher';
    const autoShields = summary[paper].autoShields;

    try {
      await updateDoc(doc(db, 'users', targetUserId), {
        [`flyersShields.${paper}`]: {
          mode: 'auto',
          shields: autoShields,
          updatedAt: now,
          updatedBy: updaterName,
        },
        'flyersShields.lastUpdatedAt': now,
        'flyersShields.lastUpdatedBy': updaterName,
      });
    } catch (err) {
      console.error('Failed to switch paper to auto mode:', err);
      setErrorBanner(
        isVi ? 'Không thể chuyển về chế độ tự động.' : 'Could not reset paper to auto mode.'
      );
    } finally {
      setSavingPaper(null);
    }
  };

  const handleSaveTeacherNote = async () => {
    if (!canAdminEdit || !targetUserId) return;
    setSavingNote(true);
    const now = Date.now();
    const updaterName = user?.displayName || user?.email || 'Teacher';
    try {
      await updateDoc(doc(db, 'users', targetUserId), {
        'flyersShields.teacherNote': noteDraft.trim(),
        'flyersShields.lastUpdatedAt': now,
        'flyersShields.lastUpdatedBy': updaterName,
      });
      setEditingNote(false);
    } catch (err) {
      console.error('Failed to save teacher note:', err);
      setErrorBanner(
        isVi ? 'Không thể lưu nhận xét của giáo viên.' : 'Could not save teacher note.'
      );
    } finally {
      setSavingNote(false);
    }
  };

  const openAddEntryModal = (presetPaper?: FlyersPaperKey) => {
    if (presetPaper) setEntryPaper(presetPaper);
    setIsAddEntryOpen(true);
  };

  const handleAddTestEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdminEdit || !targetUserId) return;
    setSavingEntry(true);
    setErrorBanner(null);

    const meta = FLYERS_PAPER_META[entryPaper];
    const now = Date.now();
    const parsedDateMs = entryDate ? Date.parse(entryDate) : now;
    const createdAtMs = Number.isNaN(parsedDateMs) ? now : parsedDateMs;
    const formattedDate = formatShortDate(createdAtMs, false);

    const newEntry: FlyersActivityEntry = {
      id: `fly_${entryPaper}_${now}`,
      paper: entryPaper,
      name: entryName.trim() || `${meta.labelEn} Practice Test`,
      date: formattedDate,
      createdAtMs,
      rawScore: entryScoreInfo.rawScore,
      maxScore: entryScoreInfo.maxScore,
      shields: entryScoreInfo.shields,
      ...(entryTime.trim() ? { time: entryTime.trim() } : {}),
      ...(entryLink.trim() ? { link: entryLink.trim() } : {}),
      ...(entryFeedback.trim() ? { feedback: entryFeedback.trim() } : {}),
      source: 'teacher',
    };

    const existingList = Array.isArray(profile?.flyersActivities?.[entryPaper])
      ? profile.flyersActivities[entryPaper]
      : [];
    const updatedList = [newEntry, ...existingList];
    const updaterName = user?.displayName || user?.email || 'Teacher';

    const updates: Record<string, any> = {
      [`flyersActivities.${entryPaper}`]: updatedList,
      'flyersShields.lastUpdatedAt': now,
      'flyersShields.lastUpdatedBy': updaterName,
    };

    if (syncAutoOnSave) {
      updates[`flyersShields.${entryPaper}`] = {
        mode: 'auto',
        shields: newEntry.shields,
        updatedAt: now,
        updatedBy: updaterName,
      };
    }

    try {
      await updateDoc(doc(db, 'users', targetUserId), updates);
      setEntryName('');
      setEntryTime('');
      setEntryLink('');
      setEntryFeedback('');
      setIsAddEntryOpen(false);
    } catch (err) {
      console.error('Failed to add Flyers test entry:', err);
      setErrorBanner(
        isVi ? 'Không thể lưu điểm bài kiểm tra.' : 'Could not save practice test entry.'
      );
    } finally {
      setSavingEntry(false);
    }
  };

  const handleDeleteEntry = async (entry: FlyersActivityEntry) => {
    if (!canAdminEdit || !targetUserId || entry.source === 'submission') return;
    const existingList = Array.isArray(profile?.flyersActivities?.[entry.paper])
      ? profile.flyersActivities[entry.paper]
      : [];
    const nextList = existingList.filter((item: any) => String(item.id) !== entry.id);
    const now = Date.now();
    const updaterName = user?.displayName || user?.email || 'Teacher';

    try {
      await updateDoc(doc(db, 'users', targetUserId), {
        [`flyersActivities.${entry.paper}`]: nextList,
        'flyersShields.lastUpdatedAt': now,
        'flyersShields.lastUpdatedBy': updaterName,
      });
      if (selectedEntry?.id === entry.id) setSelectedEntry(null);
    } catch (err) {
      console.error('Failed to delete Flyers test entry:', err);
      setErrorBanner(
        isVi ? 'Không thể xóa mục bài thi này.' : 'Could not delete this test entry.'
      );
    }
  };

  const openEditProfile = () => {
    setProfileDraft({
      name: profile?.name || profile?.displayName || '',
      nickname: profile?.nickname || '',
      motto: profile?.motto || '',
      photoURL: profile?.photoURL || '',
      username: profile?.username || '',
      password: profile?.tempPassword || profile?.password || '',
    });
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditProfile || !targetUserId) return;
    setSavingProfile(true);
    try {
      const payload: Record<string, any> = {
        name: profileDraft.name.trim(),
        nickname: profileDraft.nickname.trim(),
        motto: profileDraft.motto.trim(),
        photoURL: profileDraft.photoURL.trim(),
      };
      if (canAdminEdit) {
        if (profileDraft.username.trim()) payload.username = profileDraft.username.trim();
        if (profileDraft.password.trim()) {
          payload.password = profileDraft.password.trim();
          payload.tempPassword = profileDraft.password.trim();
        }
      }
      await updateDoc(doc(db, 'users', targetUserId), payload);
      setPhotoLoadError(false);
      setIsEditProfileOpen(false);
    } catch (err) {
      console.error('Failed to update Flyers profile:', err);
      setErrorBanner(
        isVi ? 'Không thể cập nhật hồ sơ học sinh.' : 'Could not update student profile.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!isParentMode && !authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  if (!isParentMode && !authLoading && user && !isAdmin && !queryUserId && !paramUserId) {
    const normalizedCourse = (userCourse || '').toLowerCase();
    if (normalizedCourse === 'pet') return <Navigate to="/pet/dashboard" replace />;
    if (normalizedCourse === 'ket') return <Navigate to="/ket/dashboard" replace />;
    if (normalizedCourse === 'ielts') return <Navigate to="/ielts/dashboard" replace />;
  }

  if (loadingProfile || (!isParentMode && authLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[55vh] gap-3">
        <div className="w-10 h-10 border-4 border-[#1E4DB7] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {isVi ? 'Đang tải Flyers Dashboard...' : 'Loading Flyers Dashboard...'}
        </p>
      </div>
    );
  }

  if (isParentMode && profile) {
    const parentEnabled = profile?.parentAccess?.enabled !== false;
    const expectedToken = profile?.parentAccess?.token;
    const tokenMismatch = Boolean(expectedToken && accessKey && expectedToken !== accessKey);
    if (!parentEnabled || tokenMismatch) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              {isVi ? 'Liên kết phụ huynh đã tạm khóa' : 'Parent Access Unavailable'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isVi
                ? 'Liên kết theo dõi khiên Cambridge Flyers này hiện không còn hiệu lực hoặc đã được giáo viên cập nhật mã mới.'
                : 'This parent report link is paused or has been updated. Please ask the teacher for the latest QR code.'}
            </p>
          </div>
        </div>
      );
    }
  }

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">
            {isVi ? 'Không tìm thấy hồ sơ học sinh' : 'Student Record Not Found'}
          </h1>
          {!isParentMode && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4DB7] text-white text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isVi ? 'Về trang chủ' : 'Return Home'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const displayName =
    profile?.nickname ||
    profile?.name ||
    profile?.displayName ||
    profile?.firstName ||
    'Flyers Student';
  const firstName = displayName.split(' ')[0] || displayName;
  const isViewingOtherStudent = Boolean(queryUserId && user?.uid && queryUserId !== user.uid);
  const totalTests =
    summary.readingWriting.entryCount +
    summary.listening.entryCount +
    summary.speaking.entryCount;
  const readiness = getFlyersReadiness(summary.totalShields, summary.papersAssessed);

  const renderPaperActivityTable = (
    paperKey: FlyersPaperKey,
    entries: FlyersActivityEntry[],
    limitRows?: number
  ) => {
    const theme = PAPER_THEME[paperKey];
    const meta = FLYERS_PAPER_META[paperKey];
    const visibleEntries = limitRows ? entries.slice(0, limitRows) : entries;

    return (
      <section key={paperKey} className="space-y-3 sm:space-y-4">
        <div className={`flex items-center justify-between border-b pb-3 gap-3 ${theme.borderSection}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {isVi ? meta.labelVi : meta.labelEn}
            </h2>
            <span className="text-xs font-semibold text-slate-400 tabular-nums whitespace-nowrap">
              · {entries.length} {isVi ? 'bài' : entries.length === 1 ? 'test' : 'tests'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 print:hidden">
            {canAdminEdit && (
              <button
                type="button"
                onClick={() => openAddEntryModal(paperKey)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E4DB7] hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isVi ? 'Thêm điểm' : 'Add Score'}</span>
              </button>
            )}
            {limitRows && entries.length > limitRows && (
              <button
                type="button"
                onClick={() => setActiveTab(paperKey)}
                className={`text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${theme.textAccent}`}
              >
                <span>{isVi ? 'Xem tất cả' : 'View All'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className={theme.tableWrapper}>
          <div className="overflow-x-auto max-h-[380px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10">
                <tr className={theme.tableHeader}>
                  <th className={`px-4 sm:px-6 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-wider ${theme.headerText}`}>
                    {isVi ? 'Bài kiểm tra' : 'Test Name'}
                  </th>
                  <th className={`px-3 sm:px-5 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-wider ${theme.headerText}`}>
                    {isVi ? 'Khiên' : 'Shields'}
                  </th>
                  <th className={`px-4 sm:px-5 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-wider hidden sm:table-cell ${theme.headerText}`}>
                    {isVi ? 'Điểm' : 'Marks'}
                  </th>
                  <th className={`px-4 sm:px-6 py-3.5 text-[11px] sm:text-xs font-black uppercase tracking-wider text-right ${theme.headerText}`}>
                    {isVi ? 'Ngày' : 'Date'}
                  </th>
                  {canAdminEdit && <th className="px-3 py-3.5 w-12 print:hidden" />}
                </tr>
              </thead>
              <tbody className={`divide-y bg-white/75 ${theme.divider}`}>
                {visibleEntries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canAdminEdit ? 5 : 4}
                      className="px-6 py-8 text-center text-sm text-slate-400"
                    >
                      {isVi
                        ? `Chưa có bài ${meta.labelVi.toLowerCase()} nào.`
                        : `No ${meta.labelEn.toLowerCase()} tests recorded yet.`}
                    </td>
                  </tr>
                ) : (
                  visibleEntries.map((entry) => (
                    <tr
                      key={entry.id}
                      onClick={() => setSelectedEntry(entry)}
                      className={`group transition-colors cursor-pointer ${theme.rowHover}`}
                    >
                      <td className="px-4 sm:px-6 py-3.5 font-bold text-slate-900 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate">{entry.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                        </div>
                      </td>
                      <td className="px-3 sm:px-5 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <CambridgeShieldRow count={entry.shields} size={18} />
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-black tabular-nums ${theme.badgeBg}`}>
                            {entry.shields}/5
                          </span>
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-xs sm:text-sm font-bold text-slate-700 font-mono tabular-nums hidden sm:table-cell whitespace-nowrap">
                        {entry.rawScore} / {entry.maxScore}
                      </td>
                      <td className="px-4 sm:px-6 py-3.5 text-right text-xs sm:text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap">
                        {entry.date}
                      </td>
                      {canAdminEdit && (
                        <td
                          className="px-3 py-3.5 text-right print:hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {entry.source !== 'submission' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry)}
                              title={isVi ? 'Xóa bài' : 'Delete entry'}
                              className="text-slate-400 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-8 pb-20 sm:pb-16 max-w-7xl mx-auto">
      {/* Compact Utility Bar (Parent View / Admin Back + Language Toggle + Print) */}
      {(isParentMode || (isAdmin && queryUserId)) && (
        <div className="bg-white border border-slate-200/90 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-2xs print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            {isAdmin && !isParentMode && queryUserId && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
            <p className="text-xs sm:text-sm font-bold text-slate-700 truncate">
              {isParentMode
                ? isVi
                  ? `Báo cáo Cambridge Flyers · ${displayName}`
                  : `Cambridge Flyers Report · ${displayName}`
                : isVi
                ? `Hồ sơ Flyers · ${displayName}`
                : `Flyers Profile · ${displayName}`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  !isVi ? 'bg-[#1E4DB7] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('vi')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isVi ? 'bg-[#1E4DB7] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tiếng Việt
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isVi ? 'In' : 'Print'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Alerts */}
      {errorBanner && (
        <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-red-600 hover:text-red-900 cursor-pointer"
            aria-label="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {liveBanner && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1E4DB7]">
          {liveBanner}
        </div>
      )}

      {/* Hero Welcome Banner (IELTS Style) */}
      <section className="flex flex-col lg:flex-row justify-between items-center gap-5 sm:gap-6 bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 text-white p-5 sm:p-8 md:p-10 rounded-3xl sm:rounded-[2rem] shadow-xl relative overflow-hidden group text-center md:text-left">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-indigo-500 rounded-full blur-[100px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-4 sm:gap-6 md:gap-8 w-full min-w-0">
          {/* Avatar */}
          <div
            onClick={() => {
              if (canEditProfile) openEditProfile();
            }}
            title={canEditProfile ? 'Edit Profile Photo' : undefined}
            className={`w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 border-4 border-white/30 shadow-2xl overflow-hidden flex items-center justify-center shrink-0 mx-auto md:mx-0 relative ${
              canEditProfile ? 'cursor-pointer group/avatar' : ''
            }`}
          >
            {profile?.photoURL && !photoLoadError ? (
              <img
                src={profile.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setPhotoLoadError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white select-none">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
            {canEditProfile && (
              <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold uppercase tracking-wider gap-1">
                <Camera className="w-4 h-4" />
                <span>Photo</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center md:items-start w-full min-w-0">
            {/* Eyebrow & Hero Action Controls */}
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-2.5 print:hidden">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-200/90 mr-1">
                Cambridge A2 Flyers
              </span>

              {canAdminEdit && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsParentQrOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 rounded-xl transition-colors text-white text-xs font-bold shadow-sm cursor-pointer border border-indigo-300/30 whitespace-nowrap shrink-0"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{isVi ? 'QR Phụ Huynh' : 'Parent QR'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCredentialsOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors text-white text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Tài khoản' : 'Credentials'}</span>
                  </button>
                </>
              )}

              {canEditProfile && (
                <button
                  type="button"
                  onClick={openEditProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-blue-100 hover:text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Sửa hồ sơ' : 'Edit Profile'}</span>
                </button>
              )}

              {!isParentMode && !(isAdmin && queryUserId) && (
                <button
                  type="button"
                  onClick={() => setLang(isVi ? 'en' : 'vi')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-blue-100 hover:text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{isVi ? 'EN' : 'VI'}</span>
                </button>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-white leading-tight mb-1.5 tracking-tight break-words max-w-full">
              {isParentMode
                ? isVi
                  ? `Kết quả học tập của ${displayName}`
                  : `${displayName}'s Progress`
                : isViewingOtherStudent
                ? `Viewing ${displayName}'s Dashboard`
                : isVi
                ? `Chào mừng trở lại, ${firstName}`
                : `Welcome back, ${firstName}`}
            </h1>

            <p className="text-blue-100 text-xs sm:text-base font-medium max-w-xl leading-relaxed">
              {profile?.motto ||
                (isVi
                  ? 'Theo dõi hành trình chinh phục 15 chiếc khiên Cambridge A2 Flyers.'
                  : 'Track your Reading & Writing, Listening, and Speaking shields on your road to 15/15.')}
            </p>
          </div>
        </div>

        {/* Overall Shields Card (Matching IELTS Overall Band Card) */}
        <div className="relative z-10 w-full sm:w-auto shrink-0 flex justify-center">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-amber-100 shadow-[0_12px_35px_rgba(0,0,0,0.18)] flex items-center justify-between gap-4 w-full sm:w-auto sm:min-w-[270px]">
            <div className="flex items-center gap-3.5 min-w-0 text-left">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-b from-white to-amber-50 border border-amber-200/80 shadow-[0_4px_16px_rgba(245,158,11,0.16)] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
                  <path
                    d="M6 7.5C6 6.4 6.9 5.5 8 5.5H24C25.1 5.5 26 6.4 26 7.5V16.5C26 22.3 21.8 26.3 16 28.5C10.2 26.3 6 22.3 6 16.5V7.5Z"
                    fill="#1E4DB7"
                  />
                  <path d="M14 7H18V15H24V19H18V26.2L16 27L14 26.2V19H8V15H14V7Z" fill="#F8FAFC" />
                  <circle cx="16" cy="17" r="2.6" fill="#F59E0B" />
                </svg>
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-xs sm:text-sm font-black uppercase tracking-tight text-[#1E4DB7] leading-tight">
                  {isVi ? 'TỔNG KHIÊN FLYERS' : 'TOTAL SHIELDS'}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-slate-500 truncate mt-0.5">
                  {summary.totalShields > 0
                    ? readiness.cefr
                    : isVi
                    ? 'Mục tiêu 15 khiên'
                    : 'Target: 15 Shields'}
                </span>
              </div>
            </div>

            <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-white via-white to-blue-50 border-2 border-blue-100 shadow-[0_6px_20px_rgba(30,77,183,0.12)] flex flex-col items-center justify-center shrink-0">
              <span className="text-2xl sm:text-3xl font-black text-[#1E4DB7] tracking-tight tabular-nums leading-none">
                {summary.totalShields}
              </span>
              <span className="text-[10px] font-bold text-slate-400 tabular-nums mt-0.5">
                / 15
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* EraDollars Vault Card right under Hero on Overview (Matching IELTS) */}
      {targetUserId && activeTab === 'overview' && (
        <PhysicalMoneyVaultCard
          userId={targetUserId}
          isParentMode={isParentMode}
          isAdmin={canAdminEdit}
          isVi={isVi}
        />
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3 pt-1 print:hidden">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
          {[
            { id: 'overview' as const, label: isVi ? 'Tổng quan' : 'Dashboard' },
            { id: 'readingWriting' as const, label: isVi ? 'Đọc & Viết' : 'Reading & Writing' },
            { id: 'listening' as const, label: isVi ? 'Nghe' : 'Listening' },
            { id: 'speaking' as const, label: isVi ? 'Nói' : 'Speaking' },
            { id: 'history' as const, label: isVi ? 'Lịch sử' : 'History' },
            ...(!isParentMode
              ? [{ id: 'calculator' as const, label: isVi ? 'Tính khiên' : 'Shield Calculator' }]
              : []),
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#1E4DB7] text-white shadow-md hover:bg-blue-800'
                    : 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.id === 'calculator' && <Calculator className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {canAdminEdit && (
          <button
            type="button"
            onClick={() => openAddEntryModal()}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{isVi ? 'Thêm điểm' : 'Add Test Score'}</span>
          </button>
        )}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <>
          {/* 4-Column Colorful Skill Cards Strip (Matching IELTS) */}
          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
            {FLYERS_PAPER_ORDER.map((paperKey) => {
              const meta = FLYERS_PAPER_META[paperKey];
              const theme = PAPER_THEME[paperKey];
              const resolved = summary[paperKey];
              return (
                <button
                  key={paperKey}
                  type="button"
                  onClick={() => setActiveTab(paperKey)}
                  className={`text-left rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex items-center justify-between gap-2 sm:gap-3 group cursor-pointer ${theme.cardBg}`}
                >
                  <div
                    className={`absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl pointer-events-none transition-colors ${theme.ambientGlow}`}
                  />
                  <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 relative z-10">
                    <div
                      className={`w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-gradient-to-b flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${theme.squircleBg}`}
                    >
                      <SkillArtwork paper={paperKey} />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span
                        className={`text-[11px] sm:text-sm font-black uppercase tracking-tight truncate leading-tight ${theme.titleColor}`}
                      >
                        {isVi ? meta.labelVi : meta.labelEn}
                      </span>
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-500 truncate mt-0.5 tabular-nums">
                        {resolved.latestEntry
                          ? `${resolved.latestEntry.rawScore}/${resolved.latestEntry.maxScore} ${
                              isVi ? 'điểm' : 'marks'
                            }`
                          : isVi
                          ? 'Khiên hiện tại'
                          : 'Shields'}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-12 h-12 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br flex items-center justify-center shrink-0 relative z-10 ${theme.discBg}`}
                  >
                    <span className={`text-xl sm:text-2xl font-black tracking-tight tabular-nums ${theme.scoreColor}`}>
                      {resolved.shields > 0 ? resolved.shields : '-'}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* 4th Card: Practice Tests & A2 Milestone (Orange/Amber Theme) */}
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="text-left rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex items-center justify-between gap-2 sm:gap-3 group cursor-pointer bg-gradient-to-b from-white via-orange-50/35 to-orange-50/75 border-2 border-orange-300/80 shadow-[0_8px_25px_rgba(249,115,22,0.08)] hover:shadow-[0_14px_34px_rgba(249,115,22,0.15)] hover:border-orange-400"
            >
              <div className="absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl pointer-events-none transition-colors bg-orange-200/45 group-hover:bg-orange-200/65" />
              <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1 relative z-10">
                <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-gradient-to-b from-white to-orange-100/90 border border-orange-200 shadow-[0_4px_16px_rgba(249,115,22,0.14)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7" fill="none" aria-hidden="true">
                    <path
                      d="M16 4L19.5 11.2L27.4 12.3L21.7 17.8L23 25.6L16 21.9L9 25.6L10.3 17.8L4.6 12.3L12.5 11.2L16 4Z"
                      fill="#EA580C"
                    />
                  </svg>
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-[11px] sm:text-sm font-black uppercase tracking-tight truncate leading-tight text-[#EA580C]">
                    {isVi ? 'BÀI THI ĐÃ LÀM' : 'TESTS COMPLETED'}
                  </span>
                  <span className="text-[10px] sm:text-xs font-semibold text-slate-500 truncate mt-0.5 tabular-nums">
                    {summary.totalShields >= 10
                      ? isVi
                        ? 'Đạt chuẩn A2'
                        : 'A2 Ready'
                      : isVi
                      ? `${summary.papersAssessed}/3 kỹ năng`
                      : `${summary.papersAssessed}/3 papers`}
                  </span>
                </div>
              </div>

              <div className="w-12 h-12 sm:w-15 sm:h-15 rounded-full bg-gradient-to-br from-white via-white to-orange-50/80 border-2 border-orange-200 shadow-[0_4px_16px_rgba(234,88,12,0.10)] flex items-center justify-center shrink-0 relative z-10">
                <span className="text-xl sm:text-2xl font-black tracking-tight tabular-nums text-[#C2410C]">
                  {totalTests}
                </span>
              </div>
            </button>
          </section>

          {/* Interactive Cambridge Shields Showcase + Teacher Live Note */}
          <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80">
              {FLYERS_PAPER_ORDER.map((paperKey) => {
                const meta = FLYERS_PAPER_META[paperKey];
                const theme = PAPER_THEME[paperKey];
                const resolved = summary[paperKey];
                const isHighlighted = recentlyUpdated[paperKey];
                const isSaving = savingPaper === paperKey;

                return (
                  <div
                    key={paperKey}
                    className={`p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors duration-300 ${
                      isHighlighted ? 'bg-sky-50/70' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-black uppercase tracking-tight ${theme.titleColor}`}>
                        {isVi ? meta.labelVi : meta.labelEn}
                      </span>
                      <div className="flex items-center gap-2">
                        {canAdminEdit && resolved.mode === 'manual' && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleResetPaperToAuto(paperKey)}
                            title={
                              isVi ? 'Quay về tính tự động từ điểm bài thi' : 'Reset to auto score'
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-600 cursor-pointer whitespace-nowrap shrink-0 print:hidden"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Auto</span>
                          </button>
                        )}
                        <span className="text-sm font-black text-slate-900 font-mono tabular-nums">
                          {resolved.shields}/5
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-center py-1">
                      <CambridgeShieldRow
                        count={resolved.shields}
                        size={40}
                        interactive={canAdminEdit}
                        disabled={isSaving}
                        label={isVi ? meta.labelVi : meta.labelEn}
                        recentlyUpdated={isHighlighted}
                        onSelect={(nextVal) => handleLiveShieldSelect(paperKey, nextVal)}
                      />
                    </div>

                    {resolved.shields > 0 && (
                      <p className="text-xs text-slate-500 leading-relaxed text-center">
                        {getPaperDescriptor(paperKey, resolved.shields, isVi)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Clean Teacher Live Note Strip */}
            {(summary.teacherNote || canAdminEdit) && (
              <div className="px-5 sm:px-6 py-3.5 bg-gradient-to-r from-slate-50 via-blue-50/30 to-slate-50 border-t border-slate-200/80 flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <MessageSquare className="w-4 h-4 text-[#1E4DB7] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-slate-800 mr-2">
                      {isVi ? 'Nhận xét giáo viên:' : 'Teacher Note:'}
                    </span>
                    {editingNote && canAdminEdit ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder={
                            isVi
                              ? 'Nhập nhận xét về tiến độ luyện thi Flyers...'
                              : 'Write a quick note on the student’s Flyers progress...'
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingNote}
                            onClick={handleSaveTeacherNote}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1E4DB7] hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{savingNote ? 'Saving...' : isVi ? 'Lưu' : 'Save'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNote(false);
                              setNoteDraft(summary.teacherNote || '');
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 cursor-pointer"
                          >
                            {isVi ? 'Hủy' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs sm:text-sm text-slate-600">
                        {summary.teacherNote ||
                          (isVi ? 'Chưa có nhận xét.' : 'No teacher note yet.')}
                      </span>
                    )}
                  </div>
                </div>

                {canAdminEdit && !editingNote && (
                  <button
                    type="button"
                    onClick={() => setEditingNote(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap shrink-0 print:hidden"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>{summary.teacherNote ? (isVi ? 'Sửa' : 'Edit') : isVi ? 'Thêm' : 'Add Note'}</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Colorful Progress Bar Charts (Matching IELTS Progress Section) */}
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {isVi ? 'Biểu đồ tiến độ' : 'Progress'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {FLYERS_PAPER_ORDER.map((paperKey) => {
                const meta = FLYERS_PAPER_META[paperKey];
                const theme = PAPER_THEME[paperKey];
                const recent = summary.mergedActivities[paperKey].slice(0, 5).reverse();

                return (
                  <div
                    key={paperKey}
                    className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`font-bold text-sm uppercase tracking-widest ${theme.textAccent}`}>
                        {isVi ? meta.labelVi : meta.labelEn}
                      </h3>
                      <span className="text-xs font-bold text-slate-400 tabular-nums">
                        / 5
                      </span>
                    </div>

                    <div className="flex items-end gap-2.5 h-32 sm:h-36 pt-6">
                      {recent.length > 0 ? (
                        recent.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedEntry(item)}
                            title={`${item.name}: ${item.shields}/5`}
                            className="flex-1 flex flex-col items-center justify-end relative h-full cursor-pointer group"
                          >
                            <div
                              className={`w-full rounded-t-xl relative transition-all duration-300 shadow-2xs ${theme.barColor} ${theme.barHover}`}
                              style={{ height: `${Math.max(16, (item.shields / 5) * 100)}%` }}
                            >
                              <span
                                className={`absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-black tabular-nums whitespace-nowrap ${theme.textAccent}`}
                              >
                                {item.shields}
                              </span>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="text-slate-400 text-sm py-10 w-full text-center">
                          {isVi ? 'Chưa có dữ liệu' : 'No data yet'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Color-Themed Activity Tables per Skill (Matching IELTS) */}
          <div className="space-y-8">
            {FLYERS_PAPER_ORDER.map((paperKey) =>
              renderPaperActivityTable(paperKey, summary.mergedActivities[paperKey], 5)
            )}
          </div>
        </>
      )}

      {/* INDIVIDUAL SKILL TABS */}
      {(activeTab === 'readingWriting' ||
        activeTab === 'listening' ||
        activeTab === 'speaking') && (
        <div className="space-y-6">
          {/* Interactive Skill Shield Card */}
          {(() => {
            const meta = FLYERS_PAPER_META[activeTab];
            const theme = PAPER_THEME[activeTab];
            const resolved = summary[activeTab];
            const isSaving = savingPaper === activeTab;
            return (
              <section
                className={`rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${theme.cardBg}`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-b flex items-center justify-center shrink-0 ${theme.squircleBg}`}
                  >
                    <SkillArtwork paper={activeTab} />
                  </div>
                  <div>
                    <h2 className={`text-xl font-black uppercase tracking-tight ${theme.titleColor}`}>
                      {isVi ? meta.labelVi : meta.labelEn}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {resolved.shields > 0
                        ? getPaperDescriptor(activeTab, resolved.shields, isVi)
                        : isVi
                        ? meta.partsSummaryVi
                        : meta.partsSummaryEn}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <CambridgeShieldRow
                    count={resolved.shields}
                    size={38}
                    interactive={canAdminEdit}
                    disabled={isSaving}
                    label={isVi ? meta.labelVi : meta.labelEn}
                    onSelect={(nextVal) => handleLiveShieldSelect(activeTab, nextVal)}
                  />
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-black font-mono tabular-nums ${theme.scoreColor}`}>
                      {resolved.shields}/5
                    </span>
                    {canAdminEdit && resolved.mode === 'manual' && (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleResetPaperToAuto(activeTab)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Auto</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {renderPaperActivityTable(activeTab, summary.mergedActivities[activeTab])}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {isVi ? 'Tất cả bài kiểm tra Flyers' : 'All Flyers Tests'}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={isVi ? 'Tìm bài thi...' : 'Search tests...'}
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7] w-44 sm:w-56"
                />
              </div>
              <select
                value={historyPaperFilter}
                onChange={(e) => setHistoryPaperFilter(e.target.value as 'all' | FlyersPaperKey)}
                className="bg-white border border-slate-200 text-xs sm:text-sm font-semibold rounded-xl px-3 py-2 text-slate-700 outline-none focus:border-[#1E4DB7]"
              >
                <option value="all">{isVi ? 'Tất cả kỹ năng' : 'All Papers'}</option>
                {FLYERS_PAPER_ORDER.map((k) => (
                  <option key={k} value={k}>
                    {isVi ? FLYERS_PAPER_META[k].labelVi : FLYERS_PAPER_META[k].labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[520px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-5 sm:px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isVi ? 'Bài kiểm tra' : 'Test Name'}
                  </th>
                  <th className="px-4 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isVi ? 'Kỹ năng' : 'Paper'}
                  </th>
                  <th className="px-4 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                    {isVi ? 'Điểm' : 'Marks'}
                  </th>
                  <th className="px-4 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isVi ? 'Khiên' : 'Shields'}
                  </th>
                  <th className="px-5 sm:px-6 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                    {isVi ? 'Ngày' : 'Date'}
                  </th>
                  {canAdminEdit && <th className="px-4 py-3.5 w-12 print:hidden" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={canAdminEdit ? 6 : 5} className="px-6 py-12 text-center text-sm text-slate-400">
                      {isVi ? 'Không tìm thấy bài kiểm tra nào.' : 'No test records found.'}
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry) => {
                    const meta = FLYERS_PAPER_META[entry.paper];
                    const theme = PAPER_THEME[entry.paper];
                    return (
                      <tr
                        key={entry.id}
                        onClick={() => setSelectedEntry(entry)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer bg-white"
                      >
                        <td className="px-5 sm:px-6 py-4 text-xs sm:text-sm font-bold text-slate-900">
                          {entry.name}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${theme.badgeBg}`}>
                            {isVi ? meta.labelVi : meta.labelEn}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs sm:text-sm font-mono font-bold text-slate-700 tabular-nums hidden sm:table-cell whitespace-nowrap">
                          {entry.rawScore} / {entry.maxScore}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <CambridgeShieldRow count={entry.shields} size={18} />
                            <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                              {entry.shields}/5
                            </span>
                          </div>
                        </td>
                        <td className="px-5 sm:px-6 py-4 text-right text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                          {entry.date}
                        </td>
                        {canAdminEdit && (
                          <td
                            className="px-4 py-4 text-right print:hidden"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {entry.source !== 'submission' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                className="text-slate-400 hover:text-red-600 p-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CALCULATOR TAB */}
      {activeTab === 'calculator' && !isParentMode && (
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 max-w-2xl">
          <FlyersShieldCalculator isVi={isVi} />
        </section>
      )}

      {/* Modal 1: Teacher Add Test Score Entry */}
      {isAddEntryOpen && canAdminEdit && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-flyers-entry-title"
        >
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 my-8 space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 id="add-flyers-entry-title" className="text-lg font-bold text-slate-900">
                  {isVi ? 'Ghi nhận điểm kiểm tra Flyers' : 'Log Cambridge Flyers Test Score'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddEntryOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTestEntry} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {FLYERS_PAPER_ORDER.map((key) => {
                  const m = FLYERS_PAPER_META[key];
                  const selected = entryPaper === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setEntryPaper(key)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E4DB7] text-white border-[#1E4DB7]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {isVi ? m.labelVi : m.labelEn}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isVi ? 'Tên bài kiểm tra' : 'Test Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={entryName}
                    onChange={(e) => setEntryName(e.target.value)}
                    placeholder="e.g., Flyers Test 3 - Reading & Writing"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isVi ? 'Ngày thi' : 'Date'}
                    </label>
                    <input
                      type="date"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isVi ? 'Thời gian' : 'Duration'}
                    </label>
                    <input
                      type="text"
                      value={entryTime}
                      onChange={(e) => setEntryTime(e.target.value)}
                      placeholder="35 mins"
                      className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <FlyersShieldCalculator
                  initialPaper={entryPaper}
                  hideTabs
                  hideHeader
                  isVi={isVi}
                  onScoreChange={(res) =>
                    setEntryScoreInfo({
                      rawScore: res.rawScore,
                      maxScore: res.maxScore,
                      shields: res.shields,
                    })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Liên kết bài làm (tùy chọn)' : 'Paper / Drive Link (optional)'}
                </label>
                <input
                  type="url"
                  value={entryLink}
                  onChange={(e) => setEntryLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Nhận xét của giáo viên' : 'Teacher Feedback'}
                </label>
                <textarea
                  rows={2}
                  value={entryFeedback}
                  onChange={(e) => setEntryFeedback(e.target.value)}
                  placeholder={
                    isVi
                      ? 'Ghi chú điểm mạnh và kỹ năng cần luyện thêm...'
                      : 'Strengths and next steps for this paper...'
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncAutoOnSave}
                  onChange={(e) => setSyncAutoOnSave(e.target.checked)}
                  className="rounded border-slate-300 text-[#1E4DB7] focus:ring-[#1E4DB7]"
                />
                <span>
                  {isVi
                    ? 'Cập nhật ngay số khiên chính của kỹ năng này theo kết quả bài thi'
                    : 'Update live statement shields for this paper from this score'}
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddEntryOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingEntry}
                  className="px-4 py-2 rounded-xl bg-[#1E4DB7] hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingEntry
                    ? isVi
                      ? 'Đang lưu...'
                      : 'Saving...'
                    : isVi
                    ? 'Lưu & đồng bộ khiên'
                    : 'Save & Sync Shields'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Test Entry Detail & Feedback */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1E4DB7]">
                  {isVi
                    ? FLYERS_PAPER_META[selectedEntry.paper].labelVi
                    : FLYERS_PAPER_META[selectedEntry.paper].labelEn}{' '}
                  · {selectedEntry.date}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedEntry.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">{isVi ? 'Điểm đạt được' : 'Raw Marks'}</div>
                <div className="text-2xl font-black font-mono text-slate-900 tabular-nums">
                  {selectedEntry.rawScore} / {selectedEntry.maxScore}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <CambridgeShieldRow count={selectedEntry.shields} size={30} />
                <span className="text-xs font-mono font-bold text-[#1E4DB7] tabular-nums">
                  {selectedEntry.shields} / 5 {isVi ? 'khiên' : 'shields'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700">
                {isVi ? 'Nhận xét chi tiết' : 'Feedback'}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {selectedEntry.feedback ||
                  getPaperDescriptor(selectedEntry.paper, selectedEntry.shields, isVi)}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              {selectedEntry.link ? (
                <a
                  href={selectedEntry.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E4DB7] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Mở tệp bài làm' : 'Open Attached Paper'}</span>
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                {isVi ? 'Đóng' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Edit Profile */}
      {isEditProfileOpen && canEditProfile && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {isVi ? 'Chỉnh sửa hồ sơ Flyers' : 'Edit Flyers Profile'}
              </h2>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Họ và tên' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Tên hiển thị (Nickname)' : 'Display Nickname'}
                </label>
                <input
                  type="text"
                  value={profileDraft.nickname}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, nickname: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Mục tiêu học tập' : 'Study Goal / Motto'}
                </label>
                <input
                  type="text"
                  value={profileDraft.motto}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, motto: e.target.value }))}
                  placeholder="Aiming for 15/15 Flyers Shields!"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isVi ? 'Ảnh đại diện (URL)' : 'Photo URL'}
                </label>
                <input
                  type="url"
                  value={profileDraft.photoURL}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, photoURL: e.target.value }))}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                />
              </div>

              {canAdminEdit && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={profileDraft.username}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, username: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <input
                      type="text"
                      value={profileDraft.password}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, password: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E4DB7]"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-4 py-2 rounded-xl bg-[#1E4DB7] hover:bg-blue-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : isVi ? 'Lưu thay đổi' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4 & 5: Parent QR & Student Credentials */}
      {canAdminEdit && (
        <>
          <ParentAccessModal
            isOpen={isParentQrOpen}
            onClose={() => setIsParentQrOpen(false)}
            userId={targetUserId}
            userProfile={profile}
            course="Flyers"
          />
          <StudentCredentialsModal
            isOpen={isCredentialsOpen}
            onClose={() => setIsCredentialsOpen(false)}
            userId={targetUserId}
            userProfile={profile}
            course="Flyers"
          />
        </>
      )}
    </div>
  );
}

export default Dashboard;
