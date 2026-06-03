import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
    email: z.string().email("Email inválido"),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
      .regex(/[0-9]/, "Debe contener al menos un número"),
    confirmPassword: z.string(),
    role: z.enum(["CLIENT", "PROFESSIONAL"]),
    phone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const professionalProfileSchema = z.object({
  bio: z.string().max(1000, "Máximo 1000 caracteres").optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  hourlyRate: z.number().positive("La tarifa debe ser positiva").optional(),
  experienceYears: z.number().int().min(0).max(60).optional(),
  isAvailable: z.boolean().optional(),
  categoryIds: z
    .array(z.string().cuid())
    .min(1, "Selecciona al menos una categoría")
    .max(10, "Máximo 10 categorías"),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10, "Escribe al menos 10 caracteres").max(1000).optional(),
  quoteId: z.string().cuid().optional(),
});

export const quoteSchema = z.object({
  professionalId: z.string().cuid(),
  categoryId: z.string().cuid().optional(),
  description: z
    .string()
    .min(20, "Describe el trabajo con al menos 20 caracteres")
    .max(2000),
  address: z.string().max(300).optional(),
  scheduledAt: z.string().datetime().optional(),
});

export const quoteResponseSchema = z.object({
  quoteId: z.string().cuid(),
  action: z.enum(["ACCEPTED", "REJECTED"]),
  finalAmount: z.number().positive().optional(),
});

export const messageSchema = z.object({
  receiverId: z.string().cuid(),
  quoteId: z.string().cuid().optional(),
  content: z.string().min(1).max(2000),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfessionalProfileInput = z.infer<typeof professionalProfileSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
export type QuoteResponseInput = z.infer<typeof quoteResponseSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
