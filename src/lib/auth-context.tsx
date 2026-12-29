import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { checkIsUserAdmin, ensurePrimaryAdminRecord } from "@/lib/db";

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecked: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  authReady: false,
  user: null,
  isAdmin: false,
  adminChecked: false,
  signInWithGoogle: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }
      setAdminChecked(false);
      const providerEmails = firebaseUser.providerData.map((p) => p.email);
      void checkIsUserAdmin(
        firebaseUser.uid,
        firebaseUser.email,
        firebaseUser.emailVerified,
        providerEmails,
      ).then(async (allowed) => {
        if (allowed) {
          await ensurePrimaryAdminRecord(
            firebaseUser.uid,
            firebaseUser.email ?? providerEmails.find(Boolean),
            firebaseUser.displayName,
          ).catch(() => {});
        }
        setIsAdmin(allowed);
        setAdminChecked(true);
      });
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{ authReady, user, isAdmin, adminChecked, signInWithGoogle, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
