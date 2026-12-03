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
        <main className="flex-1">{children}</main>
      </div>
    </CallProvider>
  );
}
