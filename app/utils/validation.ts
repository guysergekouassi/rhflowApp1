import { z } from 'zod';

// Schémas de validation Zod
export const loginSchema = z.object({
  username: z.string()
    .min(1, 'Le nom d\'utilisateur est requis')
    .max(50, 'Le nom d\'utilisateur ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-Z0-9_]+$/, 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres et underscores'),

  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(100, 'Le mot de passe ne peut pas dépasser 100 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),
});

export const registerSchema = z.object({
  username: z.string()
    .min(3, 'Le nom d\'utilisateur doit contenir au moins 3 caractères')
    .max(30, 'Le nom d\'utilisateur ne peut pas dépasser 30 caractères')
    .regex(/^[a-zA-Z0-9_]+$/, 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres et underscores'),

  email: z.string()
    .email('Adresse email invalide')
    .max(100, 'L\'email ne peut pas dépasser 100 caractères'),

  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(100, 'Le mot de passe ne peut pas dépasser 100 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
           'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'),

  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Le mot de passe actuel est requis'),

  newPassword: z.string()
    .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères')
    .max(100, 'Le nouveau mot de passe ne peut pas dépasser 100 caractères')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
           'Le nouveau mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'),

  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: 'Les nouveaux mots de passe ne correspondent pas',
  path: ['confirmNewPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'Le nouveau mot de passe doit être différent de l\'actuel',
  path: ['newPassword'],
});

export const leaveRequestSchema = z.object({
  leaveType: z.string()
    .min(1, 'Le type de congé est requis'),

  startDate: z.string()
    .min(1, 'La date de début est requise')
    .refine((date) => {
      const startDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return startDate >= today;
    }, 'La date de début ne peut pas être dans le passé'),

  endDate: z.string()
    .min(1, 'La date de fin est requise'),

  reason: z.string()
    .max(500, 'La raison ne peut pas dépasser 500 caractères')
    .optional(),
}).refine((data) => {
  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);
  return endDate >= startDate;
}, {
  message: 'La date de fin doit être après la date de début',
  path: ['endDate'],
});

export const timesheetSchema = z.object({
  date: z.string()
    .min(1, 'La date est requise')
    .refine((date) => {
      const entryDate = new Date(date);
      const today = new Date();
      const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      return entryDate >= oneWeekAgo && entryDate <= today;
    }, 'La date doit être dans les 7 derniers jours'),

  startTime: z.string()
    .min(1, 'L\'heure de début est requise')
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format d\'heure invalide (HH:MM)'),

  endTime: z.string()
    .min(1, 'L\'heure de fin est requise')
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format d\'heure invalide (HH:MM)'),

  description: z.string()
    .max(200, 'La description ne peut pas dépasser 200 caractères')
    .optional(),
}).refine((data) => {
  const startTime = new Date(`1970-01-01T${data.startTime}:00`);
  const endTime = new Date(`1970-01-01T${data.endTime}:00`);
  return endTime > startTime;
}, {
  message: 'L\'heure de fin doit être après l\'heure de début',
  path: ['endTime'],
});

// Fonction utilitaire pour valider les données
export function validateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: string[] } {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.issues.map((err: any) => err.message);
      return { success: false, errors };
    }
    return { success: false, errors: ['Erreur de validation inconnue'] };
  }
}

// Fonction pour valider un champ spécifique
export function validateField<T>(
  schema: z.ZodSchema<T>,
  field: keyof T,
  value: unknown
): { success: true } | { success: false; error: string } {
  try {
    // Créer un objet avec seulement le champ à valider
    const testData = { [field]: value } as Partial<T>;
    schema.parse(testData);
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldError = error.issues.find((err: any) => err.path[0] === field);
      return { success: false, error: fieldError?.message || 'Erreur de validation' };
    }
    return { success: false, error: 'Erreur de validation inconnue' };
  }
}
