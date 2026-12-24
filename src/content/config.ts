import { defineCollection, z } from 'astro:content';

export const faqItemSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(10),
});

export const musicalFocusSchema = z.object({
  title: z.string().min(3),
  note: z.string().min(10),
  chords: z.array(z.string().min(1)).default([]),
});

const categories = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(5),
    metaTitle: z.string().min(10).max(70),
    metaDescription: z.string().min(50).max(170),
    h1: z.string().min(5),
    gbpCategory: z.string().min(2),
    intro: z.string().min(20),
    serviceSlugs: z.array(z.string().min(2)).min(1),
    faqs: z.array(faqItemSchema).default([]),
  }),
});

const services = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(5),
    metaTitle: z.string().min(10).max(70),
    metaDescription: z.string().min(50).max(170),
    h1: z.string().min(5),
    categorySlug: z.string().min(2),
    modality: z.array(z.string().min(2)).min(1),
    level: z.string().min(2),
    priceClp: z.string().min(2),
    priceUsd: z.string().min(2),
    duration: z.string().min(2),
    summary: z.string().min(20),
    whatYouLearn: z.array(z.string().min(5)).min(1),
    forWho: z.array(z.string().min(5)).min(1),
    musicalFocus: musicalFocusSchema.optional(),
    faqs: z.array(faqItemSchema).default([]),
  }),
});

export const collections = {
  categories,
  services,
};
