import { defineCollection, z } from 'astro:content';

/**
 * IDs canónicos de las 6 categorías espejo del Perfil de Negocio de Google (business.json).
 */
export const CATEGORY_IDS = [
  'escuela-de-jazz',
  'formacion-avanzada-jazz',
  'clases-guitarra-jazz',
  'clases-piano-jazz',
  'clases-improvisacion-jazz',
  'clases-bateria-jazz',
] as const;

export const faqItemSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(10),
});

const flatSlugSchema = z
  .string()
  .regex(/^\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/, 'El slug debe ser plano con barras al inicio y final, ej: /clases-guitarra-jazz-online/');

const categories = defineCollection({
  type: 'content',
  schema: z.object({
    id: z.enum(CATEGORY_IDS),
    gbpName: z.string().min(2),
    isPrimary: z.boolean().default(false),
    slug: flatSlugSchema,
    title: z.string().min(5),
    metaTitle: z.string().min(10).max(70),
    metaDescription: z.string().min(50).max(170),
    summary: z.string().min(30),
    services: z.array(flatSlugSchema).min(1),
    faqs: z.array(faqItemSchema).default([]),
    order: z.number().int().positive().default(1),
  }),
});

const services = defineCollection({
  type: 'content',
  schema: z.object({
    id: z.string().min(2),
    categoryId: z.enum(CATEGORY_IDS),
    gbpCategory: z.string().min(2),
    slug: flatSlugSchema,
    title: z.string().min(5),
    metaTitle: z.string().min(10).max(70),
    metaDescription: z.string().min(50).max(170),
    primaryKeyword: z.string().min(3),
    modality: z.enum(['online', 'presencial', 'hibrido', 'workshop']),
    locations: z.array(z.string()).default(['Online en vivo', 'Santiago', 'Viña del Mar']),
    priceCLP: z.string().optional(),
    priceUSD: z.string().optional(),
    badge: z.string().optional(),
    hasDim7Demo: z.boolean().default(false),
    faqs: z.array(faqItemSchema).default([]),
    order: z.number().int().positive().default(1),
  }),
});

export const collections = {
  categories,
  services,
};
