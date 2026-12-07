import { isBot, validate, type FormKind } from './form';
import { checkRate, type RateStore } from './rate-limit';

/**
 * The form endpoints' logic (test list R24), kept free of Worker imports so it runs in tests.
 * Order: method → body → honeypot → rate limit → validation → forward.
 *
 * Browsers with JavaScript send JSON and get JSON back. A form posted without JavaScript gets a
 * 303 redirect to a static result page, so it works with no client code at all.
 */

export const THANKS_PATH = '/thanks/';
export const FORM_ERROR_PATH = '/form-error/';

export interface HandlerOptions {
  /** Which form this endpoint accepts. A `form` field may pick another kind from this list. */
  kinds: readonly FormKind[];
  ip: string | undefined;
  webhookUrl: string | undefined;
  store: RateStore;
  now?: () => number;
  fetchFn?: typeof fetch;
  /** Called with a short reason when something fails. Never receives the webhook URL. */
  log?: (message: string) => void;
}

type Outcome =
  | { status: 200 }
  | { status: 400; body: { error: 'bad_request' } }
  | { status: 422; body: { errors: Record<string, string> } }
  | { status: 429; body: { error: 'rate_limited' }; retryAfter: number }
  | { status: 502; body: { error: 'upstream' } }
  | { status: 503; body: { error: 'unavailable' } };

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('content-type') ?? '';
  try {
    if (type.includes('application/json')) {
      const parsed: unknown = await request.json();
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    }
    if (
      type.includes('application/x-www-form-urlencoded') ||
      type.includes('multipart/form-data')
    ) {
      const data = await request.formData();
      const out: Record<string, unknown> = {};
      for (const [key, value] of data) if (typeof value === 'string') out[key] = value;
      return out;
    }
  } catch {
    return null;
  }
  return null;
}

async function decide(
  options: HandlerOptions,
  data: Record<string, unknown> | null,
): Promise<Outcome> {
  const { kinds, store, webhookUrl, log = () => {} } = options;
  const now = (options.now ?? Date.now)();
  if (!data) return { status: 400, body: { error: 'bad_request' } };

  // Bots that fill the hidden field get a normal-looking success and nothing is kept.
  if (isBot(data)) return { status: 200 };

  const rate = await checkRate(store, options.ip ?? 'unknown', now);
  if (!rate.allowed)
    return { status: 429, body: { error: 'rate_limited' }, retryAfter: rate.retryAfter };

  const requested = data.form;
  const kind = kinds.find((k) => k === requested) ?? kinds[0];
  const { values, errors } = validate(kind, data);
  if (Object.keys(errors).length > 0) return { status: 422, body: { errors } };

  if (!webhookUrl) return { status: 503, body: { error: 'unavailable' } };

  try {
    const response = await (options.fetchFn ?? fetch)(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ form: kind, submittedAt: new Date(now).toISOString(), ...values }),
    });
    if (!response.ok) {
      log(`form forward failed: webhook answered ${response.status}`);
      return { status: 502, body: { error: 'upstream' } };
    }
  } catch {
    log('form forward failed: webhook unreachable');
    return { status: 502, body: { error: 'upstream' } };
  }
  return { status: 200 };
}

export async function handleForm(request: Request, options: HandlerOptions): Promise<Response> {
  if (request.method !== 'POST') {
    return json(405, { error: 'method_not_allowed' }, { allow: 'POST' });
  }
  const wantsJson = (request.headers.get('content-type') ?? '').includes('application/json');
  const outcome = await decide(options, await readBody(request));

  if (!wantsJson) {
    const target =
      outcome.status === 200 ? THANKS_PATH : `${FORM_ERROR_PATH}?status=${outcome.status}`;
    return new Response(null, {
      status: 303,
      headers: { location: target, 'cache-control': 'no-store' },
    });
  }
  if (outcome.status === 200) return json(200, { ok: true });
  if (outcome.status === 429) {
    return json(429, outcome.body, { 'retry-after': String(outcome.retryAfter) });
  }
  return json(outcome.status, outcome.body);
}
