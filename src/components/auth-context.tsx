"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError } from "@/lib/errors";

const AuthContext = createContext<{ user: User | null; loading: boolean; error: string; logout: () => Promise<void> } | null>(null);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ user: User | null; loading: boolean; error: string }>({ user: null, loading: true, error: "" });
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    import("@/lib/firebase").then(({ getFirebaseServices }) => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(getFirebaseServices().auth,
        user => { if (active) setState({ user, loading: false, error: "" }); },
        error => { if (active) setState({ user: null, loading: false, error: friendlyError(error) }); });
    }).catch(() => { if (active) setState({ user: null, loading: false, error: "Configuración Firebase incompleta. Revisá las variables de entorno." }); });
    return () => { active = false; unsubscribe?.(); };
  }, []);
  return <AuthContext.Provider value={{ ...state, logout: () => signOut(getFirebaseServices().auth) }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider requerido");
  return value;
}
