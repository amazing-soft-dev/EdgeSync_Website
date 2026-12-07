// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import MobileMenu from '../../src/components/MobileMenu';

const links = [
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Defense', href: '/defense' },
  { label: 'Industrial', href: '/industrial' },
  { label: 'Docs', href: '/docs/' },
  { label: 'Blog', href: '/blog/' },
];
const cta = { label: 'Apply as a design partner', href: '/design-partners' };

describe('MobileMenu (test list R2)', () => {
  it('starts closed with aria-expanded="false" and a hidden panel', () => {
    render(<MobileMenu links={links} cta={cta} />);
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Defense' })).toBeNull();
  });

  // T8
  it('opens on activation and shows every destination', async () => {
    const user = userEvent.setup();
    render(<MobileMenu links={links} cta={cta} />);
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
    for (const name of [...links.map((l) => l.label), cta.label]) {
      expect(screen.getByRole('link', { name })).toBeVisible();
    }
  });

  // T9
  it('closes on Escape and returns focus to the Menu button', async () => {
    const user = userEvent.setup();
    render(<MobileMenu links={links} cta={cta} />);
    const button = screen.getByRole('button', { name: 'Menu' });
    await user.click(button);
    await user.tab();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  // T10
  it('keeps Tab focus inside the open menu', async () => {
    const user = userEvent.setup();
    render(<MobileMenu links={links} cta={cta} />);
    const button = screen.getByRole('button', { name: 'Menu' });
    await user.click(button);
    // button + 5 links + CTA = 7 stops; the 8th Tab wraps back to the button.
    for (let i = 0; i < 7; i++) await user.tab();
    expect(button).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('link', { name: cta.label })).toHaveFocus();
  });
});
