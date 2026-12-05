import Link from 'next/link';

/** The camera-and-link mark on the brand gradient. */
function LogoMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-logo shadow-lg">
      <svg
        className="h-5 w-5 text-white"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="6" width="13" height="12" rx="3" />
        <path d="M15 10l5-3v10l-5-3" />
        <path d="M6.5 12h4" />
        <circle cx="6.5" cy="12" r="1" fill="currentColor" />
        <circle cx="10.5" cy="12" r="1" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <LogoMark />
      <span className="text-lg font-extrabold leading-none tracking-tight text-white">
        Video
        <span className="bg-gradient-to-r from-brand-pink to-brand-yellow bg-clip-text text-transparent">
          Link
        </span>
      </span>
    </Link>
  );
}
