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
  BookOpen,
  Headphones,
  Mic,
  ArrowLeft,
} from 'lucide-react';

interface FlyersDashboardProps {
  isShared?: boolean;
  isParentView?: boolean;
}

interface TimelinePoint {
  label: string;
  date: string;
  readingWriting: number | null;
  listening: number | null;
  speaking: number | null;
  total: number;
}

function FlyersShieldTimelineChart({
  data,
  isVi,
}: {
  data: TimelinePoint[];
  isVi: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 560;
  const height = 220;
  const padLeft = 32;
  const padRight = 20;
  const padTop = 16;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) => {
    if (data.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (data.length - 1)) * plotW;
  };
  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(5, val));
    return padTop + plotH - (clamped / 5) * plotH;
  };

  const buildPath = (key: 'readingWriting' | 'listening' | 'speaking') => {
    const pts: Array<{ x: number; y: number }> = [];
    data.forEach((pt, idx) => {
      const v = pt[key];
      if (v !== null && v !== undefined) {
        pts.push({ x: getX(idx), y: getY(v) });
      }
    });
    if (pts.length === 0) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  };

  const series: Array<{
    key: 'readingWriting' | 'listening' | 'speaking';
    color: string;
    label: string;
  }> = [
    { key: 'readingWriting', color: '#005587', label: isVi ? 'Đọc & Viết' : 'R&W' },
    { key: 'listening', color: '#0F766E', label: isVi ? 'Nghe' : 'Listening' },
    { key: 'speaking', color: '#B45309', label: isVi ? 'Nói' : 'Speaking' },
  ];

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];

  return (
    <div className="space-y-3">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-56 min-w-[320px]"
          role="img"
          aria-label={isVi ? 'Biểu đồ tiến bộ khiên Cambridge Flyers' : 'Cambridge Flyers shield progress chart'}
        >
          {/* Horizontal gridlines & Y ticks (0–5) */}
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={tick === 0 ? '#CBD5E1' : '#E2E8F0'}
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748B"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Hover guide line */}
          {hoveredIdx !== null && (
            <line
              x1={getX(hoveredIdx)}
              y1={padTop}
              x2={getX(hoveredIdx)}
              y2={padTop + plotH}
              stroke="#94A3B8"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
          )}

          {/* Paper lines */}
          {series.map((s) => {
            const d = buildPath(s.key);
            if (!d) return null;
            return (
              <path
                key={s.key}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Data points & X-axis labels */}
          {data.map((pt, idx) => {
            const x = getX(idx);
            const showLabel =
              data.length <= 6 ||
              idx === 0 ||
              idx === data.length - 1 ||
              idx % Math.ceil(data.length / 5) === 0;
            return (
              <g
                key={`${pt.label}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x - 16}
                  y={padTop}
                  width={32}
                  height={plotH + 20}
                  fill="transparent"
                />
                {series.map((s) => {
                  const v = pt[s.key];
                  if (v === null || v === undefined) return null;
                  const y = getY(v);
                  const isActive = hoveredIdx === idx;
                  return (
                    <circle
                      key={s.key}
                      cx={x}
                      cy={y}
                      r={isActive ? 5.5 : 4}
                      fill={s.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  );
                })}
                {showLabel && (
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={hoveredIdx === idx ? '#0F172A' : '#64748B'}
                    fontWeight={hoveredIdx === idx ? '600' : '400'}
                  >
                    {pt.label.length > 12 ? pt.label.slice(0, 12) : pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Crisp Readout Strip for Hovered / Latest Checkpoint */}
      {activePoint && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
          <span className="font-semibold text-slate-700">
            {activePoint.label} · {activePoint.date}
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-slate-700">
            <span className="text-[#005587] font-semibold">
              {isVi ? 'Đọc & Viết' : 'R&W'}: {activePoint.readingWriting ?? '–'}/5
            </span>
            <span className="text-[#0F766E] font-semibold">
              {isVi ? 'Nghe' : 'Listening'}: {activePoint.listening ?? '–'}/5
            </span>
            <span className="text-[#B45309] font-semibold">
              {isVi ? 'Nói' : 'Speaking'}: {activePoint.speaking ?? '–'}/5
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function formatSyncTime(ms: number | null, isVi: boolean): string {
  if (!ms) return isVi ? 'Chưa có cập nhật' : 'No updates yet';
  try {
    return new Date(ms).toLocaleString(isVi ? 'vi-VN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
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
  const [lastSyncedMs, setLastSyncedMs] = useState<number | null>(null);

  // Live shield update highlight state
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
  const [activePaperFilter, setActivePaperFilter] = useState<'all' | FlyersPaperKey>('all');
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

  // Subscribe live to user document
  useEffect(() => {
    if (!targetUserId) {
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    setErrorBanner(null);

    const userRef = doc(db, 'users', targetUserId);
    const unsubUser = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setProfile({ id: snap.id, ...data });
          setLastSyncedMs(Date.now());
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
            isVi
              ? 'Không thể tải dữ liệu học sinh lúc này.'
              : 'Unable to load student shield record right now.'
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
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setSubmissions(list);
        setLastSyncedMs(Date.now());
      },
      (err) => {
        // Submissions may be restricted in some parent views; degrade silently
        console.warn('Flyers submissions snapshot skipped:', err?.message || err);
      }
    );

    return () => {
      unsubUser();
      unsubSubs();
    };
  }, [targetUserId]);

  // One-time parent visit counter (guarded via sessionStorage, never inside onSnapshot)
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

  // Resolve live Flyers shields from Firestore doc + manual entries + online submissions
  const summary = useMemo(() => {
    const shieldsDoc = (profile?.flyersShields || null) as FlyersShieldsDoc | null;
    return resolveFlyersLiveShields(shieldsDoc, profile?.flyersActivities, submissions);
  }, [profile?.flyersShields, profile?.flyersActivities, submissions]);

  // Detect live shield updates across snapshots and trigger brief row highlight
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
          isVi
            ? `Đã cập nhật khiên trực tiếp: ${labelList}`
            : `Live shield update received: ${labelList}`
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
        }, 4200);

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

  // Keep note draft synced when not actively editing
  useEffect(() => {
    if (!editingNote) {
      setNoteDraft(summary.teacherNote || '');
    }
  }, [summary.teacherNote, editingNote]);

  // Combined flat ledger for history section
  const filteredEntries = useMemo(() => {
    const list: FlyersActivityEntry[] =
      activePaperFilter === 'all'
        ? [
            ...summary.mergedActivities.readingWriting,
            ...summary.mergedActivities.listening,
            ...summary.mergedActivities.speaking,
          ].sort((a, b) => b.createdAtMs - a.createdAtMs)
        : summary.mergedActivities[activePaperFilter];

    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q) ||
        (entry.feedback && entry.feedback.toLowerCase().includes(q))
    );
  }, [summary.mergedActivities, activePaperFilter, searchTerm]);

  // Teacher live shield override handler (click 1–5 crests)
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

  // Switch paper back from manual override to auto-calculated from test scores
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
        isVi
          ? 'Không thể chuyển về chế độ tự động.'
          : 'Could not reset paper to auto mode.'
      );
    } finally {
      setSavingPaper(null);
    }
  };

  // Save Teacher Live Note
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

  // Add Teacher Test Score Entry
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

  // Delete Teacher-logged Test Entry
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

  // Open Edit Profile modal with current values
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

  // Redirect unauthenticated non-parent visitors
  if (!isParentMode && !authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect non-Flyers students cleanly if they navigate directly to /flyers/dashboard
  if (!isParentMode && !authLoading && user && !isAdmin && !queryUserId && !paramUserId) {
    const normalizedCourse = (userCourse || '').toLowerCase();
    if (normalizedCourse === 'pet') return <Navigate to="/pet/dashboard" replace />;
    if (normalizedCourse === 'ket') return <Navigate to="/ket/dashboard" replace />;
    if (normalizedCourse === 'ielts') return <Navigate to="/ielts/dashboard" replace />;
  }

  // Loading state
  if (loadingProfile || (!isParentMode && authLoading)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-sm w-full text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#005587] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            {isVi ? 'Đang tải bảng khiên Cambridge Flyers...' : 'Loading Cambridge Flyers Shields...'}
          </p>
        </div>
      </div>
    );
  }

  // Parent access verification
  if (isParentMode && profile) {
    const parentEnabled = profile?.parentAccess?.enabled !== false;
    const expectedToken = profile?.parentAccess?.token;
    const tokenMismatch = Boolean(expectedToken && accessKey && expectedToken !== accessKey);
    if (!parentEnabled || tokenMismatch) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              {isVi ? 'Liên kết phụ huynh đã tạm khóa' : 'Parent Access Unavailable'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isVi
                ? 'Liên kết theo dõi khiên Cambridge Flyers này hiện không còn hiệu lực hoặc đã được giáo viên cập nhật mã mới.'
                : 'This Cambridge Flyers parent report link is paused or has been rotated. Please ask the teacher for the latest QR code.'}
            </p>
          </div>
        </div>
      );
    }
  }

  // Student record not found
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">
            {isVi ? 'Không tìm thấy hồ sơ học sinh' : 'Student Record Not Found'}
          </h1>
          <p className="text-sm text-slate-600">
            {isVi
              ? 'Vui lòng kiểm tra lại liên kết hoặc đăng nhập bằng tài khoản học sinh Cambridge Flyers.'
              : 'Please verify the link or sign in with your Cambridge Flyers student account.'}
          </p>
          {!isParentMode && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#005587] text-white text-xs font-semibold hover:bg-[#00446C] transition-colors cursor-pointer"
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
  const studentId =
    profile?.studentId ||
    `FLY-${new Date().getFullYear()}-${String(targetUserId).slice(-4).toUpperCase()}`;
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join('');

  const readiness = getFlyersReadiness(summary.totalShields, summary.papersAssessed);

  // SVG Ring progress math
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(1, summary.totalShields / summary.maxTotalShields);
  const ringDashOffset = ringCircumference * (1 - ringProgress);

  const paperIcons: Record<FlyersPaperKey, React.ReactNode> = {
    readingWriting: <BookOpen className="w-4 h-4 text-[#005587]" />,
    listening: <Headphones className="w-4 h-4 text-[#0F766E]" />,
    speaking: <Mic className="w-4 h-4 text-[#B45309]" />,
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-16">
      {/* Top Bar: Parent Portal Banner / Student Language & Admin Return Bar */}
      <div className="bg-white border-b border-slate-200 print:border-b print:bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {isAdmin && !isParentMode && queryUserId && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#005587] tracking-tight truncate">
                {isParentMode
                  ? isVi
                    ? 'ERA English · Báo Cáo Khiên Cambridge A2 Flyers Cho Phụ Huynh'
                    : 'ERA English · Cambridge A2 Flyers Parent Shield Report'
                  : isVi
                  ? 'Cambridge English Qualifications · A2 Flyers'
                  : 'Cambridge English Qualifications · A2 Flyers'}
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
                {isVi ? 'Đồng bộ trực tiếp' : 'Live sync'} ·{' '}
                {formatSyncTime(summary.lastUpdatedAt || lastSyncedMs, isVi)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            {/* Language Toggle */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200"
              role="group"
              aria-label="Language toggle"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  !isVi ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('vi')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isVi ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tiếng Việt
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isVi ? 'In báo cáo' : 'Print'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Error / Live Update Notification Strip */}
        {errorBanner && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-800">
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
          <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-[#005587]">
            <span>{liveBanner}</span>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {formatSyncTime(Date.now(), isVi)}
            </span>
          </div>
        )}

        {/* Section 1: Student Identity & Overall Shield Ring */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Student Profile Card (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={displayName}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#005587] text-white font-bold text-xl flex items-center justify-center shrink-0">
                    {initials || 'FL'}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#005587]">
                    Cambridge A2 Flyers · {isVi ? 'Mã học sinh' : 'Candidate'} {studentId}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight truncate mt-0.5">
                    {displayName}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {profile?.motto
                      ? profile.motto
                      : isVi
                      ? 'Theo dõi trực tiếp kết quả khiên Cambridge A2 Flyers ở cả 3 kỹ năng.'
                      : 'Tracking live Cambridge A2 Flyers shield progress across all three papers.'}
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
                {canAdminEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsParentQrOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{isVi ? 'QR Phụ Huynh' : 'Parent QR'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCredentialsOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Sửa hồ sơ' : 'Edit Profile'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quiet Academic Metadata Strip */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  {isVi ? 'Trình độ' : 'Level'}:{' '}
                  <strong className="text-slate-800 font-semibold">{readiness.cefr}</strong>
                </span>
                <span>·</span>
                <span>
                  {isVi ? 'Số bài đã ghi nhận' : 'Tests Recorded'}:{' '}
                  <strong className="text-slate-800 font-mono tabular-nums">
                    {summary.readingWriting.entryCount +
                      summary.listening.entryCount +
                      summary.speaking.entryCount}
                  </strong>
                </span>
                <span>·</span>
                <span>
                  {isVi ? 'Kỹ năng đã chấm' : 'Papers Assessed'}:{' '}
                  <strong className="text-slate-800 font-mono tabular-nums">
                    {summary.papersAssessed} / 3
                  </strong>
                </span>
              </div>
              {summary.lastUpdatedBy && (
                <span className="text-slate-500">
                  {isVi ? 'Cập nhật bởi' : 'Updated by'} {summary.lastUpdatedBy}
                </span>
              )}
            </div>
          </div>

          {/* Overall Shield Ring Card (4 cols) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-5">
            <div className="relative w-28 h-28 shrink-0">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke={summary.totalShields >= 10 ? '#005587' : '#334155'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums leading-none">
                  {summary.totalShields}
                </span>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums mt-1">
                  / {summary.maxTotalShields} {isVi ? 'khiên' : 'shields'}
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-semibold text-[#005587]">
                {isVi ? 'Tổng Khiên Cambridge' : 'Total Cambridge Shields'}
              </div>
              <div className="text-base font-bold text-slate-900 leading-snug">
                {isVi ? readiness.titleVi : readiness.titleEn}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isVi ? readiness.nextStepVi : readiness.nextStepEn}
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Official Cambridge Flyers Shield Statement (Dominant Focal Anchor) */}
        <section
          aria-labelledby="flyers-shield-statement-heading"
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
        >
          {/* Statement Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2
                id="flyers-shield-statement-heading"
                className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight"
              >
                {isVi
                  ? 'Bảng Thành Tích Khiên Cambridge A2 Flyers'
                  : 'Cambridge A2 Flyers Statement of Shields'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {canAdminEdit
                  ? isVi
                    ? 'Nhấn trực tiếp vào 1–5 chiếc khiên ở mỗi kỹ năng để cập nhật trực tiếp cho học sinh và phụ huynh.'
                    : 'Click any shield (1–5) on a paper row to publish a live override, or reset to Auto from test scores.'
                  : isVi
                  ? 'Kết quả khiên tự động đồng bộ trực tiếp khi có điểm bài kiểm tra mới hoặc cập nhật từ giáo viên.'
                  : 'Shields sync automatically in real time whenever new test marks or teacher evaluations are recorded.'}
              </p>
            </div>

            {canAdminEdit && (
              <button
                type="button"
                onClick={() => setIsAddEntryOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
              >
                <Plus className="w-4 h-4" />
                <span>{isVi ? 'Thêm điểm kiểm tra' : 'Add Test Score'}</span>
              </button>
            )}
          </div>

          {/* 3 Official Paper Rows (Certificate Alignment) */}
          <div className="divide-y divide-slate-200">
            {FLYERS_PAPER_ORDER.map((paperKey) => {
              const meta = FLYERS_PAPER_META[paperKey];
              const resolved = summary[paperKey];
              const isHighlighted = recentlyUpdated[paperKey];
              const isSaving = savingPaper === paperKey;
              const descriptor = getPaperDescriptor(paperKey, resolved.shields, isVi);

              return (
                <div
                  key={paperKey}
                  className={`px-6 py-6 transition-colors duration-500 ${
                    isHighlighted ? 'bg-sky-50/70' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    {/* Paper Title & Exam Structure */}
                    <div className="md:w-64 shrink-0 space-y-1">
                      <div className="flex items-center gap-2">
                        {paperIcons[paperKey]}
                        <h3 className="text-base font-bold text-slate-900">
                          {isVi ? meta.labelVi : meta.labelEn}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        {isVi ? meta.durationVi : meta.durationEn}
                      </p>
                      <div className="text-xs text-slate-500 pt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {resolved.mode === 'manual' ? (
                          <span className="font-semibold text-[#005587]">
                            {isVi ? 'Giáo viên cập nhật trực tiếp' : 'Teacher live override'}
                          </span>
                        ) : (
                          <span>
                            {isVi ? 'Tự động từ điểm thi' : 'Auto from test scores'}
                          </span>
                        )}
                        {resolved.latestEntry && (
                          <>
                            <span>·</span>
                            <span className="font-mono tabular-nums text-slate-700">
                              {isVi ? 'Gần nhất' : 'Latest'} {resolved.latestEntry.rawScore}/
                              {resolved.latestEntry.maxScore}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Official 5-Crest Row */}
                    <div className="flex items-center justify-between md:justify-center gap-4 flex-1">
                      <CambridgeShieldRow
                        count={resolved.shields}
                        size={42}
                        interactive={canAdminEdit}
                        disabled={isSaving}
                        label={isVi ? meta.labelVi : meta.labelEn}
                        recentlyUpdated={isHighlighted}
                        onSelect={(nextVal) => handleLiveShieldSelect(paperKey, nextVal)}
                      />
                    </div>

                    {/* Numeric Tally & Teacher Auto-Reset */}
                    <div className="flex items-center justify-between md:justify-end gap-4 md:w-44 shrink-0">
                      <div className="text-left md:text-right">
                        <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                          {resolved.shields} / 5
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                          {resolved.bestShields > 0
                            ? `${isVi ? 'Cao nhất' : 'Best'}: ${resolved.bestShields}/5`
                            : isVi
                            ? 'Chưa có điểm'
                            : 'Not assessed'}
                        </div>
                      </div>

                      {canAdminEdit && resolved.mode === 'manual' && (
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleResetPaperToAuto(paperKey)}
                          title={
                            isVi
                              ? 'Quay về tính tự động từ điểm bài kiểm tra'
                              : 'Revert to automatic shield from latest test score'
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Auto</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Cambridge Can-Do Descriptor */}
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed md:pl-0">
                    {descriptor}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Teacher Live Note Footer */}
          <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <MessageSquare className="w-4 h-4 text-[#005587] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-800">
                    {isVi ? 'Nhận xét trực tiếp từ giáo viên' : 'Teacher Live Note'}
                  </div>

                  {editingNote && canAdminEdit ? (
                    <div className="mt-2 space-y-2">
                      <textarea
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder={
                          isVi
                            ? 'Nhập nhận xét về tiến độ luyện thi Flyers của học sinh...'
                            : 'Write a short live note on the student’s Flyers progress...'
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={savingNote}
                          onClick={handleSaveTeacherNote}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{savingNote ? 'Saving...' : isVi ? 'Lưu nhận xét' : 'Save Note'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(false);
                            setNoteDraft(summary.teacherNote || '');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          {isVi ? 'Hủy' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {summary.teacherNote
                        ? summary.teacherNote
                        : isVi
                        ? 'Giáo viên chưa để lại ghi chú mới cho giai đoạn này.'
                        : 'No teacher note recorded yet for this study period.'}
                    </p>
                  )}
                </div>
              </div>

              {canAdminEdit && !editingNote && (
                <button
                  type="button"
                  onClick={() => setEditingNote(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
                >
                  <Pencil className="w-3 h-3" />
                  <span>{summary.teacherNote ? (isVi ? 'Sửa' : 'Edit') : isVi ? 'Thêm' : 'Add Note'}</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Section 3: Shield Progress Timeline + Interactive Shield Calculator */}
        <section
          className={`grid grid-cols-1 ${
            isParentMode ? 'lg:grid-cols-1' : 'lg:grid-cols-12'
          } gap-5`}
        >
          {/* Progress Chart */}
          <div
            className={`${
              isParentMode ? 'lg:col-span-1' : 'lg:col-span-7'
            } bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  {isVi ? 'Biểu Đồ Tiến Bộ Khiên Flyers' : 'Shield Progress Timeline'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isVi
                    ? 'Theo dõi biến động số khiên (0–5) qua các lần kiểm tra gần nhất.'
                    : 'Tracks shield progression (0–5) across recent Flyers practice papers.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#005587]" />
                  {isVi ? 'Đọc & Viết' : 'R&W'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
                  {isVi ? 'Nghe' : 'Listening'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B45309]" />
                  {isVi ? 'Nói' : 'Speaking'}
                </span>
              </div>
            </div>

            {summary.timeline.length > 0 ? (
              <FlyersShieldTimelineChart data={summary.timeline} isVi={isVi} />
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60 p-6">
                <p className="text-sm font-semibold text-slate-700">
                  {isVi ? 'Chưa có dữ liệu lịch sử khiên' : 'No Shield History Yet'}
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  {isVi
                    ? 'Khi bài kiểm tra Flyers đầu tiên được chấm điểm, biểu đồ tiến bộ sẽ hiển thị trực tiếp tại đây.'
                    : 'As soon as the first Flyers test score or live shield is recorded, the progression timeline will appear here.'}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Flyers Shield Calculator (Hidden in Parent View) */}
          {!isParentMode && (
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 print:hidden">
              <FlyersShieldCalculator isVi={isVi} />
            </div>
          )}
        </section>

        {/* Section 3B: Accumulated EraDollars Physical Money Vault */}
        {targetUserId && (
          <PhysicalMoneyVaultCard
            userId={targetUserId}
            isParentMode={isParentMode}
            isAdmin={canAdminEdit}
            isVi={isVi}
          />
        )}

        {/* Section 4: 3-Paper Practice & Exam History Ledger */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                {isVi ? 'Lịch Sử Bài Thi & Nhận Xét Flyers' : 'Flyers Practice & Exam History'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isVi
                  ? 'Nhấn vào từng bài kiểm tra để xem điểm chi tiết và nhận xét của giáo viên.'
                  : 'Select any test record to inspect raw marks, shields earned, and teacher feedback.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={isVi ? 'Tìm tên bài thi...' : 'Search tests...'}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#005587] w-44 sm:w-52"
                />
              </div>
              {canAdminEdit && (
                <button
                  type="button"
                  onClick={() => setIsAddEntryOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Ghi điểm mới' : 'Add Entry'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Paper Filter Tabs */}
          <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200 flex items-center gap-2 overflow-x-auto print:hidden">
            {[
              { id: 'all' as const, label: isVi ? 'Tất cả kỹ năng' : 'All Papers' },
              ...FLYERS_PAPER_ORDER.map((k) => ({
                id: k,
                label: isVi ? FLYERS_PAPER_META[k].labelVi : FLYERS_PAPER_META[k].labelEn,
              })),
            ].map((tab) => {
              const active = activePaperFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePaperFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#005587] text-white border-[#005587]'
                      : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Ledger Table / Rows */}
          {filteredEntries.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {isVi ? 'Chưa có bài kiểm tra nào trong mục này' : 'No Flyers test entries yet'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {canAdminEdit
                  ? isVi
                    ? 'Nhấn "Thêm điểm kiểm tra" để ghi nhận kết quả mới và tự động cập nhật khiên.'
                    : 'Click "Add Entry" to log a Flyers practice score and update shields automatically.'
                  : isVi
                  ? 'Các bài kiểm tra hoàn thành sẽ tự động hiển thị tại đây.'
                  : 'Completed Cambridge Flyers practice tests will appear here automatically.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/40">
                    <th className="py-3 px-6">{isVi ? 'Bài kiểm tra' : 'Assessment'}</th>
                    <th className="py-3 px-4">{isVi ? 'Kỹ năng' : 'Paper'}</th>
                    <th className="py-3 px-4">{isVi ? 'Điểm thô' : 'Marks'}</th>
                    <th className="py-3 px-4">{isVi ? 'Khiên' : 'Shields'}</th>
                    <th className="py-3 px-4">{isVi ? 'Ngày' : 'Date'}</th>
                    <th className="py-3 px-6 text-right print:hidden">
                      {isVi ? 'Chi tiết' : 'Details'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredEntries.map((entry) => {
                    const meta = FLYERS_PAPER_META[entry.paper];
                    return (
                      <tr
                        key={entry.id}
                        onClick={() => setSelectedEntry(entry)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-900">{entry.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                            <span>
                              {entry.source === 'submission'
                                ? isVi
                                  ? 'Bài thi trực tuyến'
                                  : 'Online submission'
                                : isVi
                                ? 'Giáo viên ghi nhận'
                                : 'Teacher graded'}
                            </span>
                            {entry.time && (
                              <>
                                <span>·</span>
                                <span className="font-mono tabular-nums">{entry.time}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            {paperIcons[entry.paper]}
                            {isVi ? meta.labelVi : meta.labelEn}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                          {entry.rawScore} / {entry.maxScore}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <CambridgeShieldRow
                              count={entry.shields}
                              size={18}
                              label={isVi ? meta.labelVi : meta.labelEn}
                            />
                            <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                              {entry.shields}/5
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {entry.date}
                        </td>
                        <td
                          className="py-3.5 px-6 text-right whitespace-nowrap print:hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            {entry.link && (
                              <a
                                href={entry.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={isVi ? 'Mở bài làm' : 'Open paper link'}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#005587] hover:bg-slate-100 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedEntry(entry)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              {isVi ? 'Xem' : 'View'}
                            </button>
                            {canAdminEdit && entry.source !== 'submission' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteEntry(entry)}
                                title={isVi ? 'Xóa bài thi' : 'Delete entry'}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Modal 1: Teacher Add Test Score Entry */}
      {isAddEntryOpen && canAdminEdit && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-flyers-entry-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 my-8 space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="add-flyers-entry-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {isVi ? 'Ghi nhận điểm kiểm tra Flyers' : 'Log Cambridge Flyers Test Score'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isVi
                    ? 'Số khiên Cambridge được tự động quy đổi từ điểm thô và đồng bộ trực tiếp.'
                    : 'Shields are calculated automatically from raw marks and synced live.'}
                </p>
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
              {/* Paper Selector */}
              <div className="grid grid-cols-3 gap-2">
                {FLYERS_PAPER_ORDER.map((key) => {
                  const m = FLYERS_PAPER_META[key];
                  const selected = entryPaper === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setEntryPaper(key)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#005587] text-white border-[#005587]'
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
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
                    />
                  </div>
                </div>
              </div>

              {/* Embedded Live Shield Calculator */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncAutoOnSave}
                  onChange={(e) => setSyncAutoOnSave(e.target.checked)}
                  className="rounded border-slate-300 text-[#005587] focus:ring-[#005587]"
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
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingEntry}
                  className="px-4 py-2 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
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
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#005587]">
                  {isVi
                    ? FLYERS_PAPER_META[selectedEntry.paper].labelVi
                    : FLYERS_PAPER_META[selectedEntry.paper].labelEn}{' '}
                  · {selectedEntry.date}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {selectedEntry.name}
                </h3>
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

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">{isVi ? 'Điểm đạt được' : 'Raw Marks'}</div>
                <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                  {selectedEntry.rawScore} / {selectedEntry.maxScore}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <CambridgeShieldRow count={selectedEntry.shields} size={30} />
                <span className="text-xs font-mono font-bold text-[#005587] tabular-nums">
                  {selectedEntry.shields} / 5 {isVi ? 'khiên Cambridge' : 'Cambridge shields'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700">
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005587] hover:underline"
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
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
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
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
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
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005587]"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-4 py-2 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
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
