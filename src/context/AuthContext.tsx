"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { saveUser, logActivity } from "@/lib/firestore";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setLoading(false);

      // Save user to Firestore on auth state change (login)
      if (user) {
        try {
          await saveUser({
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || "Unknown User",
            photoURL: user.photoURL || undefined
          });
        } catch (error) {
          console.error("Failed to save user:", error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // Log login activity
      if (result.user) {
        await logActivity({
          userId: result.user.uid,
          userEmail: result.user.email || "",
          userName: result.user.displayName || "Unknown User",
          action: "login",
          details: "User logged in via Google"
        });
      }
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      // Log logout activity before signing out
      if (user) {
        await logActivity({
          userId: user.uid,
          userEmail: user.email || "",
          userName: user.displayName || "Unknown User",
          action: "logout",
          details: "User logged out"
        });
      }
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
