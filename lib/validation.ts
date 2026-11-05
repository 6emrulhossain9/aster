import { z } from "zod";

/**
 * Shared Zod schemas for API boundary validation.
 * Rule: every API route validates input with one of these before touching the DB.
 */

const MIN_AGE = 16; // configurable per §3.1 — raise to 18 if required by jurisdiction

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(2).max(50),
  dateOfBirth: z.coerce.date().refine((dob) => {
    const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return age >= MIN_AGE;
  }, `You must be at least ${MIN_AGE} to join FriendNet`),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
