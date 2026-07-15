import { z } from "zod";
import { PLAN_IDS } from "./plans";

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});

export const signInSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const demoCheckoutSchema = z.object({
  planId: z.enum(PLAN_IDS),
});

export const createChatSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1).max(16000),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type DemoCheckoutInput = z.infer<typeof demoCheckoutSchema>;
