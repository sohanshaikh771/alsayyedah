"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  DocumentData,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { generateWelcomeCoupon } from "./coupons-firestore";

export type AuthUser = User & {
  role?: string;
  welcomeCouponCode?: string;
  hasReceivedWelcomeCoupon?: boolean;
};

interface AuthContextType {
  user: User | null;
  userData: DocumentData | null;
  role: string | null;
  loading: boolean;
  welcomeCoupon: string | null;
  welcomeCouponCode: string | null;
  dismissWelcomeCoupon: () => void;
  loginGoogle: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const inFlightSyncMap = new Map<string, Promise<string | null>>();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<DocumentData | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [welcomeCoupon, setWelcomeCoupon] = useState<string | null>(null);
  const [welcomeCouponCode, setWelcomeCouponCode] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const syncUserDoc = async (currentUser: User): Promise<string | null> => {
    const existingSync = inFlightSyncMap.get(currentUser.uid);
    if (existingSync) {
      return existingSync;
    }

    const syncPromise = (async (): Promise<string | null> => {
      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(userDocRef);

        let couponCode: string | null = null;
        let finalData: DocumentData = {};

        if (!docSnap.exists()) {
          const newUserData = {
            name: currentUser.displayName || "",
            email: currentUser.email || "",
            role: "CUSTOMER",
            createdAt: serverTimestamp(),
          };
          await setDoc(userDocRef, newUserData, { merge: true });
          setRole("CUSTOMER");

          couponCode = await generateWelcomeCoupon(currentUser.uid);
          finalData = {
            ...newUserData,
            welcomeCouponCode: couponCode,
            hasReceivedWelcomeCoupon: true,
          };
        } else {
          finalData = docSnap.data() || {};
          const userRole = finalData.role || "CUSTOMER";
          setRole(userRole);

          if (!finalData.welcomeCouponCode) {
            couponCode = await generateWelcomeCoupon(currentUser.uid);
            finalData.welcomeCouponCode = couponCode;
            finalData.hasReceivedWelcomeCoupon = true;
          } else {
            couponCode = finalData.welcomeCouponCode;
          }
        }

        setUserData(finalData);
        setUser(currentUser);
        setWelcomeCoupon(couponCode || finalData.welcomeCouponCode || null);
        setWelcomeCouponCode(finalData.welcomeCouponCode || null);

        return couponCode || finalData.welcomeCouponCode || null;
      } catch (error) {
        console.error("Error fetching/creating user document in Firestore:", error);
        setRole((prev) => prev || "CUSTOMER");
        setUser(currentUser);
        return null;
      } finally {
        inFlightSyncMap.delete(currentUser.uid);
      }
    })();

    inFlightSyncMap.set(currentUser.uid, syncPromise);
    return syncPromise;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);

      if (currentUser) {
        setUser(currentUser);
        await syncUserDoc(currentUser);
      } else {
        setUser(null);
        setUserData(null);
        setRole(null);
        setWelcomeCoupon(null);
        setWelcomeCouponCode(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginGoogle = async (): Promise<string | null> => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    if (result.user) {
      setUser(result.user);
      return await syncUserDoc(result.user);
    }
    return null;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserData(null);
    setRole(null);
    setWelcomeCoupon(null);
    setWelcomeCouponCode(null);
  };

  const dismissWelcomeCoupon = () => {
    setWelcomeCoupon(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        role,
        loading,
        welcomeCoupon,
        welcomeCouponCode,
        dismissWelcomeCoupon,
        loginGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
