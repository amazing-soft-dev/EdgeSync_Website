/**
 * The Worker bindings the form endpoints read (see wrangler.jsonc). Declared here instead of
 * pulling in the full Workers type package; only what the site uses is typed.
 */
declare module 'cloudflare:workers' {
  export const env: {
    /** Secret: where valid submissions are forwarded. Unset means forms answer 503. */
    FORM_WEBHOOK_URL?: string;
    /** Optional KV namespace that makes the rate limit hold across Worker instances. */
    FORM_RATE_LIMIT?: import('./lib/rate-limit').KvLike;
  };
}
