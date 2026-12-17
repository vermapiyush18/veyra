'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, LogOut, MessagesSquare } from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import { getBrowserSupabase } from '@/lib/supabase/client';

export function ClientHeader({
  studioName = 'Veyra Studio',
  customLogo = null,
}: {
  studioName?: string;
  customLogo?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const conversationsActive = pathname.startsWith('/client/conversations');

  async function signOut() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    await fetch('/exit', { cache: 'no-store' }).catch(() => undefined);
    router.replace('/welcome');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-hearth-line bg-hearth-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
        <Link href="/client/conversations" aria-label={`${studioName} client workspace`} className="inline-flex shrink-0 items-center">
          <HearthLogo studioName={studioName} customLogo={customLogo} />
        </Link>
        <nav aria-label="Client workspace" className="flex items-center gap-1.5 text-sm">
          <Link
            href="/client/conversations"
            prefetch={false}
            aria-current={conversationsActive ? 'page' : undefined}
            className="h-nav-link gap-2 px-3"
          >
            <MessagesSquare className="h-3.5 w-3.5" aria-hidden />
            Conversations
          </Link>
          <Link href="/" className="h-nav-link gap-2 px-3">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Website
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="h-btn h-btn-secondary h-btn-sm ml-1"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
