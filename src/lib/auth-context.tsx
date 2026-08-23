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
      // Detect if we are running inside an iframe (like AI Studio preview)
      const isIframe = window !== window.parent;

      if (isIframe) {
        // Use popup inside iframes because redirect is often blocked by sandbox constraints
        const result = await signInWithPopup(auth, provider);
        if (result?.user) {
          setUser(result.user);
          toast.success(`Signed in as ${result.user.displayName || 'User'}`);
        }
      } else {
        // Use redirect in standalone browsers/deployments to avoid Cross-Origin-Opener-Policy (COOP) 
        // issues that cause popups to instantly close ("popup comes and goes")
        await signInWithRedirect(auth, provider);
      }
    } catch (error) {
      const authError = error as { code?: string; message?: string };
      const errorCode = authError?.code;
      
      if (errorCode === 'auth/popup-blocked') {
        toast.error('Popup was blocked by your browser. Please allow popups for this site.');
      } else if (errorCode === 'auth/popup-closed-by-user' || errorCode === 'auth/cancelled-popup-request') {
        // User intentionally closed or cancelled
      } else if (errorCode === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        toast.error(`Domain (${currentDomain}) is not authorized in Firebase Auth.`);
        console.error('Unauthorized domain in Firebase Auth:', currentDomain);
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

