"use client";
// Adapter for the original screens. Uses the existing Firebase AuthContext.
import { EmailAuthProvider, GoogleAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, updatePassword, deleteUser } from "firebase/auth";
import { useAuth as useFirebaseAuth } from "@/components/auth-context";
import { getFirebaseServices } from "@/lib/firebase";
import { eraseAccountData } from "@/lib/persistence/persistence-service";
export function useAuth() {
  const auth = useFirebaseAuth();
  return { ...auth, isAuthenticated: !!auth.user, isLoading: auth.loading,
    user: auth.user ? { ...auth.user, name: auth.user.displayName, createdAt: auth.user.metadata.creationTime, role: "USER" } : null,
    changePassword: async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string; confirmNewPassword?: string }) => {
      const user = getFirebaseServices().auth.currentUser;
      if (!user?.email) throw new Error("Iniciá sesión nuevamente.");
      if (!user.providerData.some(p => p.providerId === "password")) throw new Error("Tu contraseña se administra desde Google.");
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
      await updatePassword(user, newPassword);
    },
    deleteAccount: async (password?: string) => {
      const user = getFirebaseServices().auth.currentUser;
      if (!user) throw new Error("Iniciá sesión nuevamente.");
      if (user.providerData.some(p => p.providerId === "google.com")) await reauthenticateWithPopup(user, new GoogleAuthProvider());
      else {
        if (!password || !user.email) throw new Error("Eliminación cancelada.");
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
      }
      await eraseAccountData();
      await deleteUser(user);
    }
  };
}
