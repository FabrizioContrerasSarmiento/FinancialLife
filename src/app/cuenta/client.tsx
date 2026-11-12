"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User as UserIcon,
  Mail,
  Calendar,
  ShieldCheck,
  LogOut,
  KeyRound,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-compat";
import { validateChangePassword } from "@/lib/persistence/auth-validation";
import { DeleteAccountModal } from "@/components/auth/DeleteAccountModal";

export default function MiCuentaPage() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    isLoading,
    logout,
    changePassword,
    deleteAccount,
  } = useAuth();

  // Estados de cambio de contraseña
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmNewPassword?: string;
    general?: string;
  }>({});
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState<
    string | null
  >(null);

  // Estados de eliminación de cuenta
  const [deletePassword,setDeletePassword]=useState("");
  const [accountError,setAccountError]=useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordSuccessMessage(null);

    const validation = validateChangePassword({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });

    if (!validation.valid) {
      setPasswordErrors(validation.errors);
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setPasswordSuccessMessage("Tu contraseña ha sido actualizada con éxito.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowPasswordForm(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Error al actualizar la contraseña.";
      setPasswordErrors({ general: msg });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount(deletePassword);
      setDeletePassword("");
      setShowDeleteModal(false);
      router.push("/");
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "No se pudo eliminar la cuenta.");
      setDeletePassword("");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const formatCreationDate = (dateString?: string) => {
    if (!dateString) return "No disponible";
    try {
      return new Intl.DateTimeFormat("es-AR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(dateString));
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="inline-block w-6 h-6 border-2 border-electric-blue border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-xs text-text-muted">
            Cargando datos de la cuenta...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-center items-center py-16 px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-text-muted">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-bold text-dark">
              Acceso a Mi Cuenta
            </h1>
            <p className="text-sm text-text-muted leading-relaxed">
              No has iniciado sesión. Podés iniciar sesión para gestionar tu
              cuenta o continuar utilizando FinLife como invitado.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/login" className="w-full sm:w-auto">
              <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                Iniciar sesión
              </span>
            </Link>
            <Link href="/calculadoras" className="w-full sm:w-auto">
              <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                Continuar sin cuenta
              </span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {accountError && <p role="alert" className="notice-error">{accountError}</p>}
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/calculadoras"
            className="text-xs font-mono text-text-muted hover:text-electric-blue transition-colors uppercase tracking-wider"
          >
            ← Volver a Calculadoras
          </Link>
          <Link href="/mis-guardados" className="text-xs font-mono font-bold text-electric-blue hover:underline">Mis guardados</Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-xs text-text-muted hover:text-red-600 gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </Button>
        </div>

        {/* Header */}
        <div className="space-y-2 border-b border-line-strong pb-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-electric-blue bg-electric-blue/10 px-2.5 py-1 rounded-xs">
            <UserIcon className="w-3 h-3 text-electric-blue" />
            Perfil de Usuario
          </div>
          <h1 className="font-heading text-3xl font-extrabold text-dark tracking-tight">
            Mi cuenta
          </h1>
          <p className="text-sm text-text-muted">
            Configuración básica de acceso y seguridad para tu cuenta de
            FinLife.
          </p>
        </div>

        {passwordSuccessMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xs flex items-start gap-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{passwordSuccessMessage}</span>
          </div>
        )}

        {/* User Details Grid */}
        <div className="border border-line-strong bg-white p-6 rounded-xs space-y-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-line-subtle">
            <h2 className="font-heading font-bold text-base text-dark">
              Datos de la cuenta
            </h2>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Cuenta Activa
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1">
              <span className="font-mono text-xs font-bold uppercase text-text-muted flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                Correo electrónico
              </span>
              <p className="font-heading font-semibold text-sm text-dark break-all">
                {user.email}
              </p>
            </div>

            <div className="space-y-1">
              <span className="font-mono text-xs font-bold uppercase text-text-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Cuenta creada
              </span>
              <p className="font-heading font-semibold text-sm text-dark">
                {formatCreationDate(user.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Password Security Section */}
        <div className="border border-line-strong bg-white p-6 rounded-xs space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line-subtle">
            <div className="space-y-0.5">
              <h2 className="font-heading font-bold text-base text-dark flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-electric-blue" />
                Seguridad y Contraseña
              </h2>
              <p className="text-xs text-text-muted">
                Mantené tu cuenta segura actualizando tu clave periódicamente.
              </p>
            </div>
            {!showPasswordForm && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowPasswordForm(true);
                  setPasswordSuccessMessage(null);
                }}
              >
                Cambiar contraseña
              </Button>
            )}
          </div>

          {showPasswordForm && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4 pt-2">
              {passwordErrors.general && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xs flex items-start gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{passwordErrors.general}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block font-mono text-xs font-bold uppercase text-dark">
                  Contraseña actual
                </label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isUpdatingPassword}
                  className="w-full"
                />
                {passwordErrors.currentPassword && (
                  <p className="text-[11px] text-red-600 font-mono mt-1">
                    {passwordErrors.currentPassword}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-mono text-xs font-bold uppercase text-dark">
                    Nueva contraseña
                  </label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    disabled={isUpdatingPassword}
                    className="w-full"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-[11px] text-red-600 font-mono mt-1">
                      {passwordErrors.newPassword}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block font-mono text-xs font-bold uppercase text-dark">
                    Confirmar nueva contraseña
                  </label>
                  <Input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Repetí la nueva clave"
                    disabled={isUpdatingPassword}
                    className="w-full"
                  />
                  {passwordErrors.confirmNewPassword && (
                    <p className="text-[11px] text-red-600 font-mono mt-1">
                      {passwordErrors.confirmNewPassword}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="submit"
                  variant="accent"
                  size="sm"
                  disabled={isUpdatingPassword}
                >
                  {isUpdatingPassword
                    ? "Guardando..."
                    : "Actualizar contraseña"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPasswordForm(false)}
                  disabled={isUpdatingPassword}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Danger Zone: Delete Account */}
        <div className="border border-red-200 bg-red-50/20 p-6 rounded-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-sm text-red-700 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-600" />
                Zona de riesgo: Eliminar cuenta
              </h3>
              <p className="text-xs text-text-muted">
                Esta acción eliminará tu cuenta y el acceso asociado de manera
                definitiva.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteModal(true)}
              className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 shrink-0"
            >
              Eliminar mi cuenta
            </Button>
          </div>
        </div>

        {/* Phase Disclaimer */}
        <div className="p-4 bg-surface-subtle/50 border border-line-subtle rounded-xs text-xs text-text-muted leading-relaxed font-mono">
          Nota de arquitectura: El guardado y sincronización persistente de
          presupuestos, metas y simulaciones financieras en la nube estará
          disponible en la Fase 13.
        </div>
      </div>

      {/* Confirmation Modal */}
      <DeleteAccountModal
        password={deletePassword}
        onPasswordChange={setDeletePassword}
        requiresPassword={!user.providerData.some(p=>p.providerId === "google.com")}
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />
    </div>
  );
}
