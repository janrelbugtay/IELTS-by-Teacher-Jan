import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser, signInWithPopup, GoogleAuthProvider, signOut as firebaseSignOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, getRedirectResult } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { resolveCanonicalEslCourse } from '../lib/hamsterSync';

function resolveUserCourseFromDocData(data: Record<string, any> | undefined): string | null {
  if (!data) return null;
  const canonical = resolveCanonicalEslCourse(
    data.gameCourseOverride,
    data.course,
    data.folderName,
    data.cohort,
    data.group,
    data.className,
    data.level
  );
  if (canonical) return canonical;
  const raw = String(data.course || data.folderName || '').trim();
  return raw || null;
}

interface AuthContextType {
  userCourse: string | null;
  user: FirebaseUser | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: () => Promise<void>;
  signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (e: string, p: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  userCourse: null,
  user: null,
  loading: true,
  isAdmin: false,
  signIn: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userCourse, setUserCourse] = useState<string | null>(null);

  useEffect(() => {
    // Safety fallback: ensure loading state never hangs indefinitely
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 1200);

    // Handle redirect result if any
    getRedirectResult(auth).then(async (result) => {
      if (result?.user) {
        try {
          if (result.user.email === 'janrelbugtay03@gmail.com' || result.user.email === 'khaisangschool.edu.vn@gmail.com') {
            setDoc(doc(db, 'users', result.user.uid), {
              name: result.user.displayName || 'Admin',
              email: result.user.email,
              lastLogin: serverTimestamp(),
              lastActive: serverTimestamp(),
            }, { merge: true }).catch(console.warn);
            return;
          }

          const docSnap = await getDoc(doc(db, 'users', result.user.uid));
          if (!docSnap.exists()) {
            await firebaseSignOut(auth);
          } else {
            setDoc(doc(db, 'users', result.user.uid), {
              lastLogin: serverTimestamp(),
              lastActive: serverTimestamp(),
            }, { merge: true }).catch(console.warn);
          }
        } catch (e) {
          console.error('Error handling redirect user data:', e);
        }
      }
    }).catch((error) => {
      console.error('Error with redirect sign-in:', error);
    });

    const checkUser = async (currentUser: FirebaseUser | null) => {
      let activeUser = currentUser as any;
      let detectedCourse: string | null = null;
      const studentUid = localStorage.getItem('studentUid');
      
      let hasFirestorePhoto = false;
      if (studentUid) {
        // We have a student logged in via custom auth
        try {
          const userDoc = await getDoc(doc(db, 'users', studentUid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            detectedCourse = resolveUserCourseFromDocData(data);
            hasFirestorePhoto = Boolean(data.photoURL);
            activeUser = {
              uid: studentUid,
              email: data.email || data.authEmail || null,
              displayName: data.name || data.nickname || null,
              photoURL: data.photoURL || null,
              isAnonymous: true,
              getIdToken: async () => '',
              providerData: [],
              customAuth: true
            };
          } else {
            localStorage.removeItem('studentUid');
            localStorage.removeItem('studentCourse');
          }
        } catch (e) {
          console.error("Error fetching custom student user", e);
        }
      } else if (currentUser) {
        activeUser = currentUser;
        try {
          const ud = await getDoc(doc(db, 'users', currentUser.uid));
          if (ud.exists()) {
            const data = ud.data();
            detectedCourse = resolveUserCourseFromDocData(data);
            if (data.photoURL) {
              hasFirestorePhoto = true;
            }
          }
        } catch (e) { }
      }
      
      setUser(activeUser);
      setUserCourse(detectedCourse);
      if (detectedCourse) {
        localStorage.setItem('studentCourse', detectedCourse);
      } else if (!activeUser) {
        localStorage.removeItem('studentCourse');
      }
      
      const adminEmails = ['janrelbugtay03@gmail.com', 'khaisangschool.edu.vn@gmail.com'];
      const isUserAdmin = adminEmails.includes(activeUser?.email || '') || (currentUser && adminEmails.includes(currentUser.email || ''));
      setIsAdmin(!!isUserAdmin);
      
      // Release loading state immediately so UI renders without delay
      setLoading(false);
      clearTimeout(safetyTimer);

      if (activeUser) {
        // Track the user activity in Firestore asynchronously
        const userRef = doc(db, 'users', activeUser.uid);
        const updateData: any = {
          lastActive: serverTimestamp(),
        };
        if (!activeUser.customAuth) {
          if (activeUser.displayName) updateData.name = activeUser.displayName;
          if (activeUser.email) updateData.email = activeUser.email;
        }
        if (isUserAdmin && activeUser.photoURL && !hasFirestorePhoto) updateData.photoURL = activeUser.photoURL;
        if (isUserAdmin) updateData.role = 'admin';
        
        setDoc(userRef, updateData, { merge: true }).catch((e) => {
          console.warn("Failed to update user activity:", e);
        });
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      checkUser(currentUser);
    });

    const handleStorage = () => {
      checkUser(auth.currentUser);
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Update activity periodically while logged in (every 5 minutes when tab is visible)
  useEffect(() => {
    if (!user?.uid) return;
    const interval = setInterval(async () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          lastActive: serverTimestamp()
        }, { merge: true });
      } catch (e) { }
    }, 5 * 60000);
    return () => clearInterval(interval);
  }, [user?.uid]);

  const signIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      if (result?.user) {
        try {
          if (result.user.email === 'janrelbugtay03@gmail.com' || result.user.email === 'khaisangschool.edu.vn@gmail.com') {
            await setDoc(doc(db, 'users', result.user.uid), {
              name: result.user.displayName || 'Admin',
              email: result.user.email,
              lastLogin: serverTimestamp(),
              lastActive: serverTimestamp(),
            }, { merge: true });
            return;
          }

          const docSnap = await getDoc(doc(db, 'users', result.user.uid));
          if (!docSnap.exists()) {
            await firebaseSignOut(auth);
            throw new Error("Your Google account is not linked to any student account. Please contact your teacher.");
          } else {
            await setDoc(doc(db, 'users', result.user.uid), {
              lastLogin: serverTimestamp(),
              lastActive: serverTimestamp(),
            }, { merge: true });
          }
        } catch (e) {
          console.error('Error handling popup user data:', e);
          throw e;
        }
      }
    } catch (error: any) {
      console.error('Error initiating sign in:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in popup was closed before completing. Please try again.');
      } else if (error.code === 'auth/unauthorized-domain') {
        throw new Error('This domain is not authorized for Google Sign-In. Please contact support.');
      }
      throw error;
    }
  };

  const signInWithEmail = async (e: string, p: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, e, p);
      if (result.user) {
        try {
          await setDoc(doc(db, 'users', result.user.uid), {
            lastLogin: serverTimestamp(),
            lastActive: serverTimestamp(),
          }, { merge: true });
        } catch(e) {}
      }
    } catch (error) {
      console.error('Error signing in with email:', error);
      throw error;
    }
  };

  const signUpWithEmail = async (e: string, p: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, e, p);
      if (result.user) {
        try {
          await setDoc(doc(db, 'users', result.user.uid), {
            name: result.user.displayName || e.split('@')[0],
            email: result.user.email || '',
            photoURL: result.user.photoURL || '',
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp(),
            lastActive: serverTimestamp(),
          });
        } catch(e) {}
      }
    } catch (error) {
      console.error('Error signing up with email:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      localStorage.removeItem('studentUid');
      localStorage.removeItem('studentCourse');
      setUser(null);
      setUserCourse(null);
      setIsAdmin(false);
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userCourse, loading, isAdmin, signIn, signInWithEmail, signUpWithEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
