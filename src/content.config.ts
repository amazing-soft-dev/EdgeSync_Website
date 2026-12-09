import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { claimSchema } from './lib/claims';

const claims = defineCollection({
  loader: file('src/content/claims.yml'),
  schema: claimSchema,
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Short name used on the blog index card. */
    cardTitle: z.string(),
    /** Photo name in public/images/photos, without the size suffix. */
    image: z.string(),
    date: z.coerce.date(),
    author: z.literal('EdgeSync team'),
  }),
});

export const collections = { claims, blog };
