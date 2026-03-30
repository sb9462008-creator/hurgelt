import { z } from "zod";

export const registerSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(200),
    password: z.string().min(8).max(100),
  }).strict(),
};

export const registerDriverSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().min(5).max(30),
    password: z.string().min(8).max(100),
  }).strict(),
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email().max(200),
    password: z.string().min(8).max(100),
  }).strict(),
};
