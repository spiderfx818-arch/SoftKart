import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128)
});

export const registrationSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(80)
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(254),
  items: z.array(z.object({
    productId: z.string().min(1).max(100),
    quantity: z.number().int().min(1).max(10)
  })).min(1).max(30),
  couponCode: z.string().trim().max(40).optional()
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(254),
  message: z.string().trim().min(10).max(3000)
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  subtitle: z.string().trim().max(180).default(""),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().min(1).max(80),
  pricePaise: z.number().int().min(0).max(100000000),
  coverKey: z.string().trim().min(2).max(40).default("blueprint"),
  license: z.string().trim().min(2).max(250).default("Personal use"),
  featured: z.boolean().default(false),
  features: z.array(z.string().trim().min(1).max(150)).max(30).default([])
});
