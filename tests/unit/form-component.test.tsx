// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Form, { FAILED, SUCCESS } from '../../src/components/forms/Form';
import { CUI_NOTICE } from '../../src/lib/form';

const renderContact = () =>
  render(
    <Form
      kind="contact"
      action="/api/contact"
      submitLabel="Send"
      fallbackEmail="hello@edgesync.example"
    />,
  );

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Ana Ruiz');
  await user.type(screen.getByLabelText('Email'), 'ana@example.com');
  await user.type(screen.getByLabelText('Message'), 'Hello');
  await user.click(screen.getByRole('checkbox'));
}

afterEach(() => vi.unstubAllGlobals());

describe('contact form', () => {
  it('links the consent label to the privacy policy', () => {
    renderContact();
    const label = screen.getByRole('checkbox').closest('div')!;
    expect(within(label).getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/legal/privacy',
    );
  });

  it('shows the CUI notice before the submit button', () => {
    renderContact();
    const notice = screen.getByText(CUI_NOTICE);
    const button = screen.getByRole('button', { name: 'Send' });
    expect(notice.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('marks invalid fields for assistive tech and points them at their message', async () => {
    const user = userEvent.setup();
    renderContact();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const name = screen.getByLabelText('Name');
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Enter your name');
    expect(name).toHaveFocus();
  });

  it('maps errors the server returns onto the fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ errors: { email: 'invalid' } }, { status: 422 })),
    );
    const user = userEvent.setup();
    renderContact();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('replaces the form with the success message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ ok: true })),
    );
    const user = userEvent.setup();
    renderContact();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('heading', { name: SUCCESS })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
  });

  it('keeps the values and offers the email address when sending fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 502 })),
    );
    const user = userEvent.setup();
    renderContact();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(`${FAILED} hello@edgesync.example`);
    expect(screen.getByLabelText('Name')).toHaveValue('Ana Ruiz');
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });
});
