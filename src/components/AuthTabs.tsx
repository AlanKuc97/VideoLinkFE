import Link from 'next/link';
import { cn } from '@/lib/utils';

/** The headline above the sign-in card. */
export function AuthIntro() {
  return (
    <div className="mb-7 text-center">
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Meet people who share your vibe.
      </h1>
      <p className="text-sm text-brand-lavender">
        Instant 1-on-1 video matching by distance and shared interests.
      </p>
    </div>
  );
}

const TABS = [
  { href: '/login', label: 'Log In' },
  { href: '/register', label: 'Create Account' },
] as const;

/** Switches between the login and register pages, styled as tabs. */
export function AuthTabs({ active }: { active: (typeof TABS)[number]['href'] }) {
  return (
    <nav
      aria-label="Log in or create an account"
      className="mb-6 grid grid-cols-2 rounded-2xl border border-brand-purple/40 bg-brand-base/70 p-1"
    >
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === active ? 'page' : undefined}
          className={cn(
            'rounded-xl py-2.5 text-center text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            href === active
              ? 'bg-brand-magenta text-white shadow-md'
              : 'text-brand-lavender hover:text-white'
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
