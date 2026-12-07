// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Form, { FAILED, SUCCESS } from '../../src/components/forms/Form';
import { CUI_NOTICE } from '../../src/lib/form';

const renderApply = () =>
  render(
    <Form
      kind="apply"
      action="/api/apply"
      submitLabel="Apply"
      fallbackEmail="hello@edgesync.example"
    />,
  );

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Name'), 'Ana Ruiz');
  await user.type(screen.getByLabelText('Work email'), 'ana@example.com');
  await user.type(screen.getByLabelText('Organization'), 'Example Integrators');
  await user.click(screen.getByRole('checkbox'));
}

afterEach(() => vi.unstubAllGlobals());

describe('design partner form (test list R8)', () => {
  // T38
  it('offers the C2 roles', () => {
    renderApply();
    const options = within(screen.getByLabelText(/Role/)).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Choose one',
      'Engineer',
      'Tech lead/architect',
      'Program/product',
      'Security',
      'Other',
    ]);
  });

  // T39
  it('offers the C2 environments', () => {
    renderApply();
    const options = within(screen.getByLabelText(/Environment/)).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      'Choose one',
      'Defense/DDIL',
      'Industrial/energy',
      'Maritime/transport',
      'Other',
    ]);
  });

  // T49
  it('links the consent label to the privacy policy', () => {
    renderApply();
    const label = screen.getByRole('checkbox').closest('div')!;
    expect(within(label).getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/legal/privacy',
    );
  });

  it('shows the C2 notice before the submit button', () => {
    renderApply();
    const notice = screen.getByText(CUI_NOTICE);
    const button = screen.getByRole('button', { name: 'Apply' });
    expect(notice.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('marks invalid fields for assistive tech and points them at their message', async () => {
    const user = userEvent.setup();
    renderApply();
    await user.click(screen.getByRole('button', { name: 'Apply' }));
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
    renderApply();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('Enter a valid work email')).toBeInTheDocument();
    expect(screen.getByLabelText('Work email')).toHaveFocus();
  });

  it('replaces the form with the success message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ ok: true })),
    );
    const user = userEvent.setup();
    renderApply();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByRole('heading', { name: SUCCESS })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Apply' })).toBeNull();
  });

  it('keeps the values and offers the email address when sending fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 502 })),
    );
    const user = userEvent.setup();
    renderApply();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(`${FAILED} hello@edgesync.example`);
    expect(screen.getByLabelText('Name')).toHaveValue('Ana Ruiz');
    expect(screen.getByRole('button', { name: 'Apply' })).toBeEnabled();
  });
});
