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
    router.replace('/welcome');
    router.refresh();
  }

  return (
    <header className="border-b border-white/[0.07] bg-ink-950/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-gutter py-5">
        <Logo />
        <nav className="flex items-center gap-5 text-xs text-chrome-400">
          <Link href="/client/conversations" prefetch={false} className="hover:text-white">Conversations</Link>
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Website</Link>
          <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 hover:text-white"><LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out</button>
        </nav>
      </div>
    </header>
  );
}
