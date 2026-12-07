import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import type { FormKind } from './form';
import { handleForm } from './form-handler';
import { KvStore, MemoryStore, type RateStore } from './rate-limit';

// Memory fallback: holds per Worker instance only. Bind FORM_RATE_LIMIT (KV) for a shared limit.
const memory = new MemoryStore();

/** Builds an on-demand Astro endpoint for the given form kinds. */
export function formEndpoint(kinds: readonly FormKind[]): APIRoute {
  return ({ request, clientAddress }) => {
    const store: RateStore = env.FORM_RATE_LIMIT ? new KvStore(env.FORM_RATE_LIMIT) : memory;
    return handleForm(request, {
      kinds,
      ip: clientAddress,
      webhookUrl: env.FORM_WEBHOOK_URL,
      store,
      log: (message) => console.warn(message),
    });
  };
}
