import { Logo } from '@/components/Logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 w-full border-b border-brand-purple/40 bg-brand-base/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <main className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-md animate-fade-slide-up">{children}</div>
      </main>
    </div>
  );
}
