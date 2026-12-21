'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Languages, Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { otherLocale, type Locale } from '@/lib/i18n';
import type { Dictionary } from '@/dictionaries';

interface Props {
  locale: Locale;
  brand: string;
  nav: Dictionary['nav'];
  switchLabel: string;
  menuLabels: Dictionary['menu'];
  themeLabel: string;
}

export default function Navbar({ locale, brand, nav, switchLabel, menuLabels, themeLabel }: Props) {
  const pathname = usePathname() || `/${locale}`;
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  const items = [
    { href: `/${locale}`, label: nav.home },
    { href: `/${locale}/work`, label: nav.work },
    { href: `/${locale}/awards`, label: nav.awards },
    { href: `/${locale}/about`, label: nav.about },
  ];
  const isActive = (href: string) =>
    href === `/${locale}` ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const target = otherLocale(locale);
  const switchHref = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${target}`);
  const rememberLocale = () => {
    document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; samesite=lax`;
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 50);
      setHidden(y >= 50 && y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const solid = !atTop || open;

  return (
    <>
      <header
        className={`fixed top-0 z-50 w-full transition-[transform,background-color,border-color] duration-300 ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${solid ? 'border-b border-fg/5 bg-background/80 shadow-2xl backdrop-blur-xl' : 'border-b border-transparent bg-transparent'}`}
      >
        <nav className="container mx-auto flex items-center justify-between px-6 py-5 md:px-12 lg:px-20 xl:px-32">
          <Link
            href={`/${locale}`}
            className="font-display text-xl font-black tracking-tighter text-fg italic transition-colors hover:text-accent lg:text-2xl"
          >
            {brand}
          </Link>

          <ul className="hidden gap-10 lg:flex">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`font-display relative text-sm font-black tracking-tighter uppercase transition-colors duration-300 ${
                    isActive(item.href) ? 'text-accent' : 'text-fg/80 hover:text-accent'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-1 start-0 h-0.5 bg-primary-container transition-all duration-300 ${
                      isActive(item.href) ? 'w-full' : 'w-0'
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-5 md:gap-6">
            <ThemeToggle label={themeLabel} />
            <Link
              href={switchHref}
              hrefLang={target}
              lang={target}
              onClick={rememberLocale}
              className="border border-fg/10 px-6 py-3 text-xs font-black whitespace-nowrap text-fg uppercase transition-all hover:bg-fg hover:text-background active:scale-95"
            >
              {switchLabel}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? menuLabels.close : menuLabels.open}
              className="relative z-[60] text-fg transition-colors hover:text-accent active:scale-90 lg:hidden"
            >
              {open ? <X size={30} /> : <Menu size={30} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-12 bg-background/95 p-10 backdrop-blur-2xl lg:hidden"
      >
        {items.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            style={{ animationDelay: `${i * 80}ms` }}
            className={`font-display animate-fade-up text-5xl font-black tracking-tighter uppercase transition-colors ${
              isActive(item.href) ? 'text-accent' : 'text-fg hover:text-accent'
            }`}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href={switchHref}
          hrefLang={target}
          onClick={() => {
            rememberLocale();
            setOpen(false);
          }}
          className="mt-8 flex items-center gap-2 text-fg/40 transition-colors hover:text-accent"
        >
          <Languages size={20} />
          <span className="text-xs font-bold tracking-widest uppercase">{switchLabel}</span>
        </Link>
      </div>
    </>
  );
}
