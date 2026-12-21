'use client';

import { Moon, Sun } from 'lucide-react';

/**
 * With no saved choice the page follows the browser/OS setting (CSS color-scheme).
 * Clicking stores the opposite of what is showing now; the icons are swapped by CSS,
 * so server and client render the same markup.
 */
export default function ThemeToggle({ label, className = '' }: { label: string; className?: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const current = root.dataset.theme ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    const next = current === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`text-fg transition-colors hover:text-accent active:scale-90 ${className}`}
    >
      <Sun size={20} className="light:hidden" aria-hidden />
      <Moon size={20} className="hidden light:block" aria-hidden />
    </button>
  );
}
