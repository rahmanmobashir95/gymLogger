"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { getMovements, seedDefaultData } from "@/lib/firestore";
import { Movement, Template } from "@/types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  movements: Movement[];
  refreshMovements: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [movements, setMovements] = useState<Movement[]>([]);

  // Check session storage for a faster initial "loading" bypass
  useEffect(() => {
    const cachedUser = sessionStorage.getItem("gym-user-id");
    if (cachedUser) {
      // We don't have the full user object yet, but we know they were logged in
      // This helps UI stay in a "probable" state
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        sessionStorage.setItem("gym-user-id", authUser.uid);
        setLoading(false);
        
        try {
          const fetchedMovements = await getMovements(authUser.uid);
          if (fetchedMovements.length === 0) {
            const { DEFAULT_MOVEMENTS, DEFAULT_TEMPLATES, DEMO_WORKOUTS } = await import("@/lib/defaultData");
            await seedDefaultData(authUser.uid, DEFAULT_MOVEMENTS, DEFAULT_TEMPLATES, DEMO_WORKOUTS);
            const refetched = await getMovements(authUser.uid);
            setMovements(refetched);
          } else {
            setMovements(fetchedMovements);
          }
        } catch (err) {
          console.error("Failed to seed movements", err);
        }
      } else {
        setUser(null);
        sessionStorage.removeItem("gym-user-id");
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const login = async () => {
    if (!auth) {
      alert("Firebase configuration is missing or invalid. Check your API keys.");
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
      }
      console.error("Login failed", error);
    }
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setMovements([]);
  };

  const refreshMovements = async () => {
    if (user) {
      const m = await getMovements(user.uid);
      setMovements(m);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, movements, refreshMovements }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
