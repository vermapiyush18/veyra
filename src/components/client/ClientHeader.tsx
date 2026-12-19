'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogOut } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { getBrowserSupabase } from '@/lib/supabase/client';

export function ClientHeader() {
  const router = useRouter();

  async function signOut() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    await fetch('/exit', { cache: 'no-store' }).catch(() => undefined);
    router.replace('/welcome');
    router.refresh();
  }

  return (
    <header className="border-b border-[color:var(--line)] bg-ink-950/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-gutter py-5">
        <Logo />
        <nav className="flex items-center gap-5 text-xs text-ash">
          <Link href="/client/conversations" prefetch={false} className="hover:text-bone">Conversations</Link>
          <Link href="/welcome" className="inline-flex items-center gap-1.5 hover:text-bone"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Website</Link>
          <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 hover:text-bone"><LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out</button>
        </nav>
      </div>
    </header>
  );
}
