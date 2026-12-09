import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CUI_NOTICE,
  FORMS,
  HONEYPOT,
  errorMessage,
  validate,
  type ErrorCode,
  type Field,
  type FormKind,
} from '../../lib/form';
import { buttonClass } from '../../lib/button';

/**
 * One form for the design partner, contact and public-sector pages. Server-rendered as a plain
 * HTML form that posts to the endpoint with the browser's own validation, so it works with
 * JavaScript off. Once hydrated it validates inline, sends JSON once, and reports the result
 * in place without losing what was typed.
 */
interface Props {
  kind: FormKind;
  /** The endpoint, e.g. /api/apply. */
  action: string;
  submitLabel: string;
  /** Shown as text when the form can't send. */
  fallbackEmail: string;
  privacyHref?: string;
  /** Prefix for element ids, so two forms could share a page. */
  idPrefix?: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'unavailable' | 'limited';

export const SUCCESS = "Thanks. We'll reply within two business days.";
export const FAILED = "Couldn't send. Please try again or email us.";

const input =
  'w-full rounded-[999px] border border-black/10 bg-white/70 px-4 text-[1rem] text-(--on-surface) backdrop-blur-md md:text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--link) aria-invalid:border-(--danger)';

export default function Form({
  kind,
  action,
  submitLabel,
  fallbackEmail,
  privacyHref = '/legal/privacy',
  idPrefix = kind,
}: Props) {
  const fields = FORMS[kind] as readonly Field[];
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Record<string, ErrorCode>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const sending = useRef(false);
  const id = (name: string) => `${idPrefix}-${name}`;

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (status === 'sent') doneRef.current?.focus();
  }, [status]);

  function focusFirst(found: Record<string, ErrorCode>) {
    const first = fields.find((f) => found[f.name]);
    if (first) document.getElementById(id(first.name))?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const found = validate(kind, data).errors;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');
      focusFirst(found);
      return;
    }
    sending.current = true;
    setStatus('sending');
    try {
      const response = await fetch(action, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.ok) return setStatus('sent');
      if (response.status === 422) {
        const body = (await response.json().catch(() => ({}))) as {
          errors?: Record<string, ErrorCode>;
        };
        setErrors(body.errors ?? {});
        focusFirst(body.errors ?? {});
        return setStatus('idle');
      }
      setStatus(
        response.status === 503 ? 'unavailable' : response.status === 429 ? 'limited' : 'failed',
      );
    } catch {
      setStatus('failed');
    } finally {
      sending.current = false;
    }
  }

  if (status === 'sent') {
    return (
      <div data-form-result="sent" className="border-t border-(--hairline) pt-8">
        <h3 ref={doneRef} tabIndex={-1} className="text-h4 outline-none">
          {SUCCESS}
        </h3>
      </div>
    );
  }

  const alert =
    status === 'failed'
      ? FAILED
      : status === 'unavailable'
        ? "Our form isn't accepting submissions right now. Please email us instead."
        : status === 'limited'
          ? 'Too many submissions from your network. Please try again in a few minutes, or email us.'
          : null;

  return (
    <form
      ref={formRef}
      method="post"
      action={action}
      noValidate={ready}
      onSubmit={onSubmit}
      data-form={kind}
      data-form-ready={ready ? 'true' : undefined}
      className="grid gap-6"
    >
      <input type="hidden" name="form" value={kind} />

      {fields
        .filter((f) => f.type !== 'checkbox')
        .map((field) => {
          const error = errors[field.name];
          const describedBy = [
            error ? id(`${field.name}-error`) : null,
            field.max && field.type === 'textarea' ? id(`${field.name}-hint`) : null,
          ]
            .filter(Boolean)
            .join(' ');
          const common = {
            id: id(field.name),
            name: field.name,
            required: field.required,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy || undefined,
          };
          return (
            <div key={field.name} className="grid gap-2">
              <label htmlFor={id(field.name)} className="text-ui font-medium">
                {field.label}
                {!field.required && <span className="muted font-normal"> (optional)</span>}
              </label>
              {field.type === 'select' ? (
                <select {...common} className={`${input} h-12`} defaultValue="">
                  <option value="">Choose one</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  {...common}
                  maxLength={field.max}
                  rows={5}
                  className={`${input} rounded-[24px] py-3`}
                />
              ) : (
                <input
                  {...common}
                  type={field.type}
                  maxLength={field.max}
                  autoComplete={field.autocomplete}
                  className={`${input} h-12`}
                />
              )}
              {field.type === 'textarea' && field.max && (
                <p id={id(`${field.name}-hint`)} className="text-ui muted">
                  Up to {field.max} characters.
                </p>
              )}
              {error && (
                <p id={id(`${field.name}-error`)} className="text-ui font-medium text-(--danger)">
                  {errorMessage(field, error)}
                </p>
              )}
            </div>
          );
        })}

      {/* Bots fill every field; people never see this one. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id(HONEYPOT)}>Leave this empty</label>
        <input id={id(HONEYPOT)} name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p data-cui-notice className="text-ui border-l-2 border-(--link) py-1 pl-4">
        {CUI_NOTICE}
      </p>

      <div className="grid gap-2">
        <div className="flex items-start gap-3">
          <input
            id={id('consent')}
            name="consent"
            type="checkbox"
            required
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? id('consent-error') : undefined}
            className="mt-1 size-5 shrink-0 accent-(--link)"
          />
          <label htmlFor={id('consent')} className="text-ui">
            I've read the notice above, and I agree to EdgeSync handling this information as the{' '}
            <a href={privacyHref} className="prose-link">
              privacy policy
            </a>{' '}
            describes.
          </label>
        </div>
        {errors.consent && (
          <p id={id('consent-error')} className="text-ui font-medium text-(--danger)">
            {errorMessage(
              fields.find((f) => f.name === 'consent')!,
              errors.consent,
            )}
          </p>
        )}
      </div>

      <div role="alert" className="empty:hidden">
        {alert && (
          <p className="text-ui border border-(--danger) px-4 py-3">
            {alert} <span className="font-medium">{fallbackEmail}</span>
          </p>
        )}
      </div>

      <div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className={`${buttonClass('dark')} disabled:cursor-wait`}
        >
          {status === 'sending' ? 'Sending…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
