"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import type { FirebaseClientConfig } from "@/types/firebase";

// No initialization on import. Phase 0 does not invoke this function.
export function getFirebaseServices() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  if (Object.values(config).some((value) => !value?.trim())) {
    throw new Error("Configuración Firebase incompleta. Consultá .env.example.");
  }

  const app = getApps().length ? getApp() : initializeApp(config as FirebaseClientConfig);
  return { app, auth: getAuth(app), db: getFirestore(app) };
}
