import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { claimSchema } from './lib/claims';

const claims = defineCollection({
  loader: file('src/content/claims.yml'),
  schema: claimSchema,
});

export const collections = { claims };
