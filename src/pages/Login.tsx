import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, KeyRound, ArrowLeft, Users, GraduationCap, ChevronRight } from 'lucide-react';
import { collection, query, where, getDocs, type QueryDocumentSnapshot, type DocumentData } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { resolveCanonicalEslCourse } from '../lib/hamsterSync';

interface LoginCandidateOption {
  id: string;
  name: string;
  username: string;
  studentId: string;
  courseLabel: string;
  folderName: string;
  canonicalCourse: string | null;
}

function isDocDeleted(data: Record<string, any>): boolean {
  return Boolean(data?.isDeleted) || String(data?.status || '').toLowerCase() === 'deleted';
}

function doesPasswordMatchUser(userData: Record<string, any>, rawPass: string, cleanPass: string): boolean {
  const allowedPasswords: string[] = [
    userData.password,
    userData.tempPassword,
    ...(Array.isArray(userData.altPasswords) ? userData.altPasswords : [])
  ]
    .filter((p) => typeof p === 'string' && p.length > 0);

  return allowedPasswords.some(
    (p) =>
      p === rawPass ||
      p === cleanPass ||
      p.trim().toLowerCase() === cleanPass.toLowerCase()
  );
}

function buildCandidateOption(docSnap: QueryDocumentSnapshot<DocumentData>): LoginCandidateOption {
  const data = docSnap.data() || {};
  const canonicalCourse = resolveCanonicalEslCourse(
    data.gameCourseOverride,
    data.course,
    data.folderName,
    data.cohort,
    data.group,
    data.className
  );
  const fullName =
    String(data.name || '').trim() ||
    [data.firstName, data.lastName].filter(Boolean).join(' ').trim() ||
    String(data.nickname || data.username || 'Student').trim();

  return {
    id: docSnap.id,
    name: fullName,
    username: String(data.username || '').trim(),
    studentId: String(data.studentId || '').trim(),
    courseLabel: canonicalCourse || String(data.course || 'Student').trim(),
    folderName: String(data.folderName || '').trim(),
    canonicalCourse
  };
}

export function Login() {
  const { user, userCourse, loading, isAdmin, signInWithEmail } = useAuth();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [accountChoices, setAccountChoices] = useState<LoginCandidateOption[]>([]);

  const completeStudentLogin = async (docId: string, canonicalCourse: string | null) => {
    localStorage.setItem('studentUid', docId);
    if (canonicalCourse) {
      localStorage.setItem('studentCourse', canonicalCourse);
    } else {
      localStorage.removeItem('studentCourse');
    }
    setAccountChoices([]);
    window.dispatchEvent(new Event('storage'));
    await new Promise((resolve) => setTimeout(resolve, 100));
  };

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const autoLoginId = searchParams.get('autoLoginId');
    const autoLoginPass = searchParams.get('autoLoginPass');

    if (autoLoginId && autoLoginPass && !user && !loading && !authLoading) {
      setLoginId(autoLoginId);
      setPassword(autoLoginPass);
      // Clean up URL right away so we don't end up in an infinite loop if something fails
      window.history.replaceState({}, document.title, window.location.pathname);
      processLogin(autoLoginId, autoLoginPass);
    }
  }, [user, loading]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[70vh]">Loading...</div>;
  }

  if (user) {
    if (!isAdmin) {
      return <Navigate to="/" replace />;
    }
    if (userCourse?.toLowerCase() === 'pet') {
      return <Navigate to="/pet/dashboard" replace />;
    }
    if (userCourse?.toLowerCase() === 'ket') {
      return <Navigate to="/ket/dashboard" replace />;
    }
    if (userCourse?.toLowerCase() === 'flyers' || userCourse?.toLowerCase() === 'flyer') {
      return <Navigate to="/flyers/dashboard" replace />;
    }
    return <Navigate to="/ielts/dashboard" replace />;
  }

  const processLogin = async (idToUse: string, passToUse: string) => {
    setError('');
    setAccountChoices([]);
    setAuthLoading(true);

    if (!idToUse.trim() || !passToUse.trim()) {
      setError('Please enter your Student ID/Username and password.');
      setAuthLoading(false);
      return;
    }

    try {
      const cleanLoginId = idToUse.trim();
      const lowerLoginId = cleanLoginId.toLowerCase();
      const upperLoginId = cleanLoginId.toUpperCase();
      const compactLoginId = lowerLoginId.replace(/[^a-z0-9]/g, '');
      const cleanPass = passToUse.trim();

      const usersRef = collection(db, 'users');
      const candidatesById = new Map<string, QueryDocumentSnapshot<DocumentData>>();
      const addDocs = (docs: QueryDocumentSnapshot<DocumentData>[]) => {
        for (const d of docs) {
          const data = d.data();
          if (!isDocDeleted(data)) {
            candidatesById.set(d.id, d);
          }
        }
      };

      // Gather ALL indexed matches in parallel so same-name / same-username accounts are ALL checked
      const indexedQueries: Array<Promise<void>> = [
        getDocs(query(usersRef, where('username', '==', lowerLoginId)))
          .then((snap) => addDocs(snap.docs))
          .catch(() => {}),
        getDocs(query(usersRef, where('studentId', '==', cleanLoginId)))
          .then((snap) => addDocs(snap.docs))
          .catch(() => {})
      ];

      if (upperLoginId !== cleanLoginId) {
        indexedQueries.push(
          getDocs(query(usersRef, where('studentId', '==', upperLoginId)))
            .then((snap) => addDocs(snap.docs))
            .catch(() => {})
        );
      }

      if (compactLoginId && compactLoginId !== lowerLoginId) {
        indexedQueries.push(
          getDocs(query(usersRef, where('username', '==', compactLoginId)))
            .then((snap) => addDocs(snap.docs))
            .catch(() => {})
        );
      }

      indexedQueries.push(
        getDocs(query(usersRef, where('altUsernames', 'array-contains', lowerLoginId)))
          .then((snap) => addDocs(snap.docs))
          .catch(() => {})
      );

      if (cleanLoginId.includes('@')) {
        indexedQueries.push(
          getDocs(query(usersRef, where('email', '==', lowerLoginId)))
            .then((snap) => addDocs(snap.docs))
            .catch(() => {}),
          getDocs(query(usersRef, where('authEmail', '==', lowerLoginId)))
            .then((snap) => addDocs(snap.docs))
            .catch(() => {})
        );
      }

      await Promise.all(indexedQueries);

      // Evaluate password against EVERY indexed candidate (never only [0])
      let activeCandidates = Array.from(candidatesById.values());
      let passwordMatchedDocs = activeCandidates.filter((d) =>
        doesPasswordMatchUser(d.data(), passToUse, cleanPass)
      );

      // If no indexed candidate matched the password, run broad name/firstName/folder fallback
      // (crucial when Student A has username "anna" and Student B is "Anna Nguyen" with username "annanguyen" typing "anna")
      if (passwordMatchedDocs.length === 0) {
        const allUsersSnap = await getDocs(usersRef);
        const searchTerms = lowerLoginId.split(/\s+/).filter(Boolean);

        allUsersSnap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (isDocDeleted(data)) return;
          const uName = String(data.username || '').toLowerCase();
          const fName = String(data.firstName || '').toLowerCase();
          const lName = String(data.lastName || '').toLowerCase();
          const nick = String(data.nickname || '').toLowerCase();
          const fullName = String(data.name || '').toLowerCase();
          const sId = String(data.studentId || '').toLowerCase();
          const fld = String(data.folderName || '').toLowerCase();
          const courseStr = String(data.course || '').toLowerCase();
          const alts: string[] = Array.isArray(data.altUsernames)
            ? data.altUsernames.map((a: string) => String(a || '').toLowerCase())
            : [];

          const allTermsMatch = searchTerms.every(
            (term) =>
              uName === term ||
              uName.includes(term) ||
              fName === term ||
              fName.includes(term) ||
              lName.includes(term) ||
              nick === term ||
              nick.includes(term) ||
              fullName.includes(term) ||
              sId.includes(term) ||
              fld.includes(term) ||
              courseStr.includes(term) ||
              alts.some((a) => a.includes(term))
          );

          if (allTermsMatch) {
            candidatesById.set(docSnap.id, docSnap);
          }
        });

        activeCandidates = Array.from(candidatesById.values());
        passwordMatchedDocs = activeCandidates.filter((d) =>
          doesPasswordMatchUser(d.data(), passToUse, cleanPass)
        );
      }

      // Firebase Auth email fallback when no custom password matched
      if (passwordMatchedDocs.length === 0 && cleanLoginId.includes('@')) {
        const hasFirebaseOnlyAccount =
          activeCandidates.length === 0 ||
          activeCandidates.some((d) => {
            const ud = d.data();
            return !ud.password && !ud.tempPassword;
          });
        if (hasFirebaseOnlyAccount) {
          await signInWithEmail(cleanLoginId, passToUse);
          return;
        }
      }

      if (activeCandidates.length === 0) {
        throw new Error('User not found. Please check your Student ID or Username.');
      }

      if (passwordMatchedDocs.length === 0) {
        if (activeCandidates.length > 1) {
          throw new Error(
            'Invalid password. Multiple students share this name — please double-check your password or sign in with your Student ID.'
          );
        }
        throw new Error('Invalid password. Please check your credentials.');
      }

      // If exactly one student matched both identifier and password, sign in immediately!
      if (passwordMatchedDocs.length === 1) {
        const matched = buildCandidateOption(passwordMatchedDocs[0]);
        await completeStudentLogin(matched.id, matched.canonicalCourse);
        return;
      }

      // Multiple accounts matched BOTH identifier and password:
      // 1. If exactly one is an exact Student ID match, prefer it unambiguously
      const exactIdMatches = passwordMatchedDocs.filter(
        (d) => String(d.data().studentId || '').trim().toLowerCase() === lowerLoginId
      );
      if (exactIdMatches.length === 1) {
        const matched = buildCandidateOption(exactIdMatches[0]);
        await completeStudentLogin(matched.id, matched.canonicalCourse);
        return;
      }

      // 2. Otherwise let the student pick their exact account (Name + Group + Student ID)
      const options = passwordMatchedDocs.map(buildCandidateOption);
      setAccountChoices(options);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSchoolLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await processLogin(loginId, password);
  };

  const handleChooseAccount = async (option: LoginCandidateOption) => {
    setAuthLoading(true);
    try {
      await completeStudentLogin(option.id, option.canonicalCourse);
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in to the selected account.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setResetNotice('Password reset requested. Please ask your teacher or administrator for your updated password.');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85dvh] p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-slate-50/50 -z-10"></div>

      <div className="w-full max-w-md bg-white p-7 sm:p-10 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 flex flex-col items-center">
        <div className="w-16 h-16 bg-blue-50 text-[#1E4DB7] rounded-2xl flex items-center justify-center mb-5 shadow-sm border border-blue-100">
          <LogIn className="w-8 h-8" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 text-center">
          Welcome Back
        </h1>
        <p className="text-slate-600 mb-6 text-center text-sm">
          Sign in with your Student ID or Username to continue
        </p>

        <div className="w-full space-y-5">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl text-center border border-red-100">
              {error}
            </div>
          )}

          {resetNotice && (
            <div className="p-3 text-sm text-blue-700 bg-blue-50 rounded-xl text-center border border-blue-100">
              {resetNotice}
            </div>
          )}

          {/* Account Picker when multiple same-name students match the same credentials */}
          {accountChoices.length > 1 ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 text-xs font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1E4DB7] shrink-0" />
                <span>Multiple students share this name. Choose your account below:</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
                {accountChoices.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    disabled={authLoading}
                    onClick={() => handleChooseAccount(option)}
                    className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-[#1E4DB7] hover:bg-blue-50/40 transition-all text-left flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-sm truncate">
                        {option.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                          <GraduationCap className="w-3 h-3" />
                          {option.courseLabel}
                        </span>
                        {option.folderName &&
                          option.folderName.toLowerCase() !== option.courseLabel.toLowerCase() && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                              {option.folderName}
                            </span>
                          )}
                        {option.studentId && (
                          <span className="text-[11px] font-mono text-slate-500">
                            {option.studentId}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAccountChoices([])}
                className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                ← Use a different account
              </button>
            </div>
          ) : (
            /* School Account Login */
            <form onSubmit={handleSchoolLogin} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Student ID or Username"
                  value={loginId}
                  onChange={(e) => {
                    setLoginId(e.target.value);
                    if (accountChoices.length > 0) setAccountChoices([]);
                  }}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E4DB7] transition-all"
                  required
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (accountChoices.length > 0) setAccountChoices([]);
                  }}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E4DB7] transition-all"
                  required
                />
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input type="checkbox" className="rounded border-slate-300 text-[#1E4DB7] focus:ring-[#1E4DB7]" defaultChecked />
                  <span>Remember me</span>
                </label>
                <button type="button" onClick={handleForgotPassword} className="text-sm font-bold text-[#1E4DB7] hover:underline">
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-4 px-4 bg-[#1E4DB7] text-white rounded-xl font-bold hover:bg-blue-800 transition-colors shadow-sm flex items-center justify-center gap-2 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed mt-2 cursor-pointer"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
                {authLoading ? 'Signing in...' : <><KeyRound className="w-5 h-5" /> Login</>}
              </button>
            </form>
          )}

          <div className="pt-2 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1E4DB7] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
