import { describe, expect, it, vi } from 'vitest';
import { HONEYPOT } from '../../src/lib/form';
import {
  FORM_ERROR_PATH,
  THANKS_PATH,
  handleForm,
  type HandlerOptions,
} from '../../src/lib/form-handler';
import { MemoryStore } from '../../src/lib/rate-limit';

const WEBHOOK = 'https://hooks.example.test/secret-path-123';
const valid = {
  name: 'Ana Ruiz',
  email: 'ana@example.com',
  message: 'Hello',
  consent: 'on',
};

const post = (body: unknown, type = 'application/json') =>
  new Request('https://edgesync.test/api/contact', {
    method: 'POST',
    headers: { 'content-type': type },
    body: type === 'application/json' ? JSON.stringify(body) : (body as string),
  });

function setup(overrides: Partial<HandlerOptions> = {}) {
  const fetchFn = vi.fn(async () => new Response('ok', { status: 200 }));
  const log = vi.fn();
  const options: HandlerOptions = {
    kinds: ['contact'],
    ip: '203.0.113.7',
    webhookUrl: WEBHOOK,
    store: new MemoryStore(),
    now: () => Date.parse('2026-12-07T12:00:00Z'),
    fetchFn: fetchFn as unknown as typeof fetch,
    log,
    ...overrides,
  };
  return { options, fetchFn, log };
}

describe('form endpoint (test list R24)', () => {
  it('forwards a valid submission once and answers 200', async () => {
    const { options, fetchFn } = setup();
    const response = await handleForm(post(valid), options);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(WEBHOOK);
    expect(JSON.parse(init.body as string)).toMatchObject({
      form: 'contact',
      ...valid,
      consent: 'yes',
    });
  });

  // T127
  it('answers 405 with Allow: POST to a GET', async () => {
    const { options } = setup();
    const response = await handleForm(new Request('https://edgesync.test/api/contact'), options);
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST');
  });

  // T121
  it('answers 422 naming the missing email, and forwards nothing', async () => {
    const { options, fetchFn } = setup();
    const withoutEmail: Partial<typeof valid> = { ...valid };
    delete withoutEmail.email;
    const response = await handleForm(post(withoutEmail), options);
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ errors: { email: 'required' } });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  // T50
  it('drops a submission with the honeypot filled, answering 200 without forwarding', async () => {
    const { options, fetchFn } = setup();
    const response = await handleForm(post({ ...valid, [HONEYPOT]: 'http://spam.test' }), options);
    expect(response.status).toBe(200);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  // T123
  it('accepts and forwards the 5th submission from one address within 10 minutes', async () => {
    const { options, fetchFn } = setup();
    for (let i = 0; i < 4; i++) await handleForm(post(valid), options);
    fetchFn.mockClear();
    const fifth = await handleForm(post(valid), options);
    expect(fifth.status).toBe(200);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  // T122
  it('answers the 6th within 10 minutes with 429 and Retry-After, forwarding nothing', async () => {
    let now = Date.parse('2026-12-07T12:00:00Z');
    const { options, fetchFn } = setup({ now: () => now });
    for (let i = 0; i < 5; i++) {
      await handleForm(post(valid), options);
      now += 60_000;
    }
    fetchFn.mockClear();
    const sixth = await handleForm(post(valid), options);
    expect(sixth.status).toBe(429);
    // The first hit was 5 minutes ago, so the second leaves the window in 6 minutes.
    expect(sixth.headers.get('retry-after')).toBe('360');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('lets an address submit again once its old hits leave the window', async () => {
    let now = Date.parse('2026-12-07T12:00:00Z');
    const { options } = setup({ now: () => now });
    for (let i = 0; i < 6; i++) await handleForm(post(valid), options);
    now += 10 * 60_000 + 1;
    expect((await handleForm(post(valid), options)).status).toBe(200);
  });

  it('counts each address separately', async () => {
    const store = new MemoryStore();
    const a = setup({ store, ip: '203.0.113.1' }).options;
    const b = setup({ store, ip: '203.0.113.2' }).options;
    for (let i = 0; i < 5; i++) await handleForm(post(valid), a);
    expect((await handleForm(post(valid), b)).status).toBe(200);
  });

  // T124
  it('answers 503 "unavailable" when no webhook is configured', async () => {
    const { options, fetchFn } = setup({ webhookUrl: undefined });
    const response = await handleForm(post(valid), options);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'unavailable' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  // T125
  it.each([
    ['answers 500', async () => new Response('boom', { status: 500 })],
    [
      'is unreachable',
      async () => {
        throw new Error(`connect failed: ${WEBHOOK}`);
      },
    ],
  ])('answers 502 without leaking the webhook URL when the webhook %s', async (_, impl) => {
    const { options, log } = setup({ fetchFn: vi.fn(impl) as unknown as typeof fetch });
    const response = await handleForm(post(valid), options);
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('hooks.example.test');
    expect(log).toHaveBeenCalled();
    for (const [message] of log.mock.calls)
      expect(String(message)).not.toContain('hooks.example.test');
  });

  it('answers 400 to a body that is not a JSON object', async () => {
    const { options } = setup();
    expect((await handleForm(post([1, 2]), options)).status).toBe(400);
    expect((await handleForm(post('{not json', 'application/json; x'), options)).status).toBe(400);
  });

  it('picks the form kind from the allowed list only', async () => {
    const { options, fetchFn } = setup({ kinds: ['contact', 'public-sector'] });
    const body = {
      form: 'public-sector',
      ...valid,
      organization: 'Example Integrators',
      message: 'Hello',
    };
    expect((await handleForm(post(body), options)).status).toBe(200);
    const sent = JSON.parse(
      (fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1].body as string,
    );
    expect(sent.form).toBe('public-sector');
    // An unknown kind falls back to the endpoint's first kind (contact), which needs a message.
    const odd = await handleForm(
      post({ form: 'apply', name: 'Ana', email: 'ana@example.com' }),
      options,
    );
    expect(await odd.json()).toEqual({ errors: { message: 'required', consent: 'required' } });
  });

  describe('without JavaScript (form-encoded posts)', () => {
    const encoded = (fields: Record<string, string>) => new URLSearchParams(fields).toString();

    it('redirects a good submission to the thanks page', async () => {
      const { options } = setup();
      const response = await handleForm(
        post(encoded(valid), 'application/x-www-form-urlencoded'),
        options,
      );
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(THANKS_PATH);
    });

    it('redirects a failure to the error page with its status', async () => {
      const { options } = setup({ webhookUrl: undefined });
      const response = await handleForm(
        post(encoded(valid), 'application/x-www-form-urlencoded'),
        options,
      );
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(`${FORM_ERROR_PATH}?status=503`);
    });
  });
});
