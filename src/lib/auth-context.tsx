import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  type User,
  type UserCredential,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { checkIsUserAdmin } from "@/lib/db";

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecked: boolean;
  signInWithGoogle: () => Promise<UserCredential>;
  signInWithEmail: (email: string, password: string) => Promise<UserCredential>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  authReady: false,
  user: null,
  isAdmin: false,
  adminChecked: false,
  signInWithGoogle: async () => ({}) as UserCredential,
  signInWithEmail: async () => ({}) as UserCredential,
  resetPassword: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  useEffect(() => {
    let active = true;
    let checkVersion = 0;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const version = ++checkVersion;
      if (!active) return;

      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }

      setIsAdmin(false);
      setAdminChecked(false);

      try {
        // Google accounts are verified by Google's identity provider even if
        // Firebase's emailVerified flag has not refreshed yet.
        const googleEmail = firebaseUser.providerData.find(
          (provider) => provider.providerId === "google.com" && provider.email,
        )?.email;
        const verified = firebaseUser.emailVerified || Boolean(googleEmail);

        const allowed = await checkIsUserAdmin(
          firebaseUser.uid,
          firebaseUser.email ?? googleEmail,
          verified,
          firebaseUser.providerData.map((provider) => provider.email),
        );

        if (!active || version !== checkVersion) return;
        setIsAdmin(allowed);
      } catch (error) {
        console.error("Falha ao verificar acesso administrativo:", error);
        if (!active || version !== checkVersion) return;
        setIsAdmin(false);
      } finally {
        if (active && version === checkVersion) {
          setAdminChecked(true);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    return await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    return await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        adminChecked,
        signInWithGoogle,
        signInWithEmail,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
