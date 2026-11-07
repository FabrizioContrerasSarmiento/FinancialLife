interface ChangePasswordFormData { currentPassword: string; newPassword: string; confirmNewPassword: string; }
export function validatePassword(password: string): {
  valid: boolean;
  error?: string;
} {
  if (!password) {
    return { valid: false, error: "La contraseña es obligatoria." };
  }
  if (password.length < 8) {
    return {
      valid: false,
      error: "La contraseña debe tener al menos 8 caracteres.",
    };
  }
  return { valid: true };
}

export function validateChangePassword(data: ChangePasswordFormData): {
  valid: boolean;
  errors: Partial<Record<keyof ChangePasswordFormData, string>>;
} {
  const errors: Partial<Record<keyof ChangePasswordFormData, string>> = {};

  if (!data.currentPassword) {
    errors.currentPassword = "La contraseña actual es obligatoria.";
  }

  const newPassResult = validatePassword(data.newPassword);
  if (!newPassResult.valid && newPassResult.error) {
    errors.newPassword = newPassResult.error;
  }

  if (!data.confirmNewPassword) {
    errors.confirmNewPassword = "Confirmá la nueva contraseña.";
  } else if (data.newPassword !== data.confirmNewPassword) {
    errors.confirmNewPassword =
      "La nueva contraseña y su confirmación no coinciden.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
