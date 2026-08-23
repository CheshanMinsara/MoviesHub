import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult, 
  GoogleAuthProvider, 
  signOut 
} from 'firebase/auth';
import { auth } from './firebase';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isSigningIn: boolean;
  signIn: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isSigningIn: false,
  signIn: async () => {},
  logOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Check if the user is returning from a redirect sign-in
    getRedirectResult(auth)
      .then((result) => {
        if (result && isMounted) {
          setUser(result.user);
          toast.success(`Welcome back, ${result.user.displayName || 'User'}!`);
        }
      })
      .catch((error: { code?: string; message?: string }) => {
        if (error?.code !== 'auth/popup-closed-by-user' && error?.code !== 'auth/cancelled-popup-request') {
          console.error("Error during redirect sign in:", error);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (isMounted) {
        setUser(currentUser);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = async () => {
    if (isSigningIn) return; // Prevent double invocation
    setIsSigningIn(true);

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account',
    });

    try {
      // First try popup
      const result = await signInWithPopup(auth, provider);
      if (result?.user) {
        setUser(result.user);
        toast.success(`Signed in as ${result.user.displayName || 'User'}`);
      }
    } catch (error) {
      const authError = error as { code?: string; message?: string };
      const errorCode = authError?.code;
      
      // If popup was blocked by the browser, fallback to redirect
      if (errorCode === 'auth/popup-blocked') {
        toast.info('Popup was blocked. Redirecting to Google Sign-In...');
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectError) {
          console.error('Redirect sign-in error:', redirectError);
          toast.error('Failed to redirect to sign in');
        }
      } else if (errorCode === 'auth/popup-closed-by-user' || errorCode === 'auth/cancelled-popup-request') {
        // User intentionally closed or cancelled
        // Don't show scary error
      } else if (errorCode === 'auth/unauthorized-domain') {
        toast.error('This domain is not authorized in Firebase Auth. Please check authorized domains.');
        console.error('Unauthorized domain in Firebase Auth:', window.location.hostname);
      } else {
        console.error("Error signing in:", error);
        toast.error(authError?.message || 'Failed to sign in with Google');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const logOut = async () => {
    try {
      await signOut(auth);
      setUser(null);
      toast.success('Signed out successfully');
    } catch (error) {
      console.error("Error signing out", error);
      toast.error('Failed to sign out');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isSigningIn, signIn, logOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

