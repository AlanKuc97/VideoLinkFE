import { Header } from '@/components/Header';
import { CallProvider } from '@/context/CallContext';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CallProvider>
      <div className="relative flex min-h-screen w-full flex-col">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
          {children}
        </main>
      </div>
    </CallProvider>
  );
}
