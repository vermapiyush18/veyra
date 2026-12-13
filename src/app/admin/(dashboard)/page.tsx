import Link from 'next/link';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Activity, ArrowUpRight, FileText, FolderClosed, Inbox, MessageSquare, Newspaper, ShieldCheck, Users } from 'lucide-react';
import { AdminCard, AdminPageHeader } from '@/components/admin/ui';
import { getAdminSession, getServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function textDate(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

async function count(client: SupabaseClient, table: string, filter?: { column: string; value: unknown }) {
  let query = client.from(table).select('*', { count: 'exact', head: true });
  if (filter) query = query.eq(filter.column, filter.value);
  const { count: total } = await query;
  return total ?? 0;
}

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  const supabase = await getServerSupabase();
  if (!session || !supabase) return null;

  const isAdmin = session.role === 'admin';
  const [projects, published, drafts, inquiries, newInquiries, urgentInquiries, conversations, privacyRequests, testimonials, team, posts] = await Promise.all([
    count(supabase, 'projects'),
    count(supabase, 'projects', { column: 'status', value: 'published' }),
    count(supabase, 'projects', { column: 'status', value: 'draft' }),
    isAdmin ? count(supabase, 'inquiries') : Promise.resolve(0),
    isAdmin ? count(supabase, 'inquiries', { column: 'status', value: 'new' }) : Promise.resolve(0),
    isAdmin ? count(supabase, 'inquiries', { column: 'priority', value: 'urgent' }) : Promise.resolve(0),
    isAdmin ? count(supabase, 'client_conversations') : Promise.resolve(0),
    isAdmin ? count(supabase, 'data_requests', { column: 'status', value: 'new' }) : Promise.resolve(0),
    count(supabase, 'testimonials'),
    count(supabase, 'team_members'),
    count(supabase, 'blog_posts'),
  ]);

  const { data: recentProjects } = await supabase.from('projects').select('id, title, status, updated_at').order('updated_at', { ascending: false }).limit(5);
  const { data: recentInquiries } = isAdmin
    ? await supabase.from('inquiries').select('id, full_name, status, priority, created_at').order('created_at', { ascending: false }).limit(5)
    : { data: [] };
  const { data: recentActivity } = isAdmin
    ? await supabase.from('activity_logs').select('id, action, resource, created_at').order('created_at', { ascending: false }).limit(5)
    : { data: [] };

  const stats = [
    { label: 'Total projects', value: projects, icon: FolderClosed, href: '/admin/projects' },
    { label: 'Published projects', value: published, icon: ArrowUpRight, href: '/admin/projects' },
    { label: 'Draft projects', value: drafts, icon: FileText, href: '/admin/projects' },
    ...(isAdmin ? [
      { label: 'Total inquiries', value: inquiries, icon: Inbox, href: '/admin/inquiries' },
      { label: 'New inquiries', value: newInquiries, icon: Inbox, href: '/admin/inquiries' },
      { label: 'Urgent inquiries', value: urgentInquiries, icon: Activity, href: '/admin/inquiries' },
      { label: 'Client conversations', value: conversations, icon: MessageSquare, href: '/admin/conversations' },
      { label: 'Open privacy requests', value: privacyRequests, icon: ShieldCheck, href: '/admin/data-requests' },
    ] : []),
    { label: 'Team profiles', value: team, icon: Users, href: '/admin/team' },
    { label: 'Insights', value: posts, icon: Newspaper, href: '/admin/insights' },
    { label: 'Testimonials', value: testimonials, icon: Users, href: '/admin/testimonials' },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description={`Signed in as ${session.email ?? session.userId}. These figures come directly from the database.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="transition-transform hover:-translate-y-0.5">
            <AdminCard className="flex h-full items-start justify-between p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-mercury-500">{stat.label}</p>
                <p className="mt-4 font-display text-4xl text-bone">{stat.value}</p>
              </div>
              <stat.icon className="h-5 w-5 text-ember-300" aria-hidden />
            </AdminCard>
          </Link>
        ))}
      </div>

      {isAdmin && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <AdminCard className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg text-bone">Recent inquiries</h2>
              <Link href="/admin/inquiries" className="text-xs text-ember-300 hover:text-bone">View all</Link>
            </div>
            <ul className="space-y-4">
              {(recentInquiries ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] pb-3 text-sm last:border-0 last:pb-0">
                  <span className="truncate text-mercury-200">{item.full_name}</span>
                  <span className="shrink-0 text-xs text-mercury-500">{item.status}</span>
                </li>
              ))}
              {(recentInquiries ?? []).length === 0 && <li className="text-sm text-mercury-500">No inquiries received yet.</li>}
            </ul>
          </AdminCard>

          <AdminCard className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg text-bone">Recently updated projects</h2>
              <Link href="/admin/projects" className="text-xs text-ember-300 hover:text-bone">View all</Link>
            </div>
            <ul className="space-y-4">
              {(recentProjects ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] pb-3 text-sm last:border-0 last:pb-0">
                  <span className="truncate text-mercury-200">{item.title}</span>
                  <span className="shrink-0 text-xs text-mercury-500">{item.status}</span>
                </li>
              ))}
              {(recentProjects ?? []).length === 0 && <li className="text-sm text-mercury-500">No projects yet.</li>}
            </ul>
          </AdminCard>

          <AdminCard className="p-6 lg:col-span-2">
            <h2 className="mb-5 font-display text-lg text-bone">Recent activity</h2>
            <ul className="space-y-4">
              {(recentActivity ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 border-b border-[color:var(--line)] pb-3 text-sm last:border-0 last:pb-0">
                  <span className="truncate text-mercury-200">{item.action.replaceAll('_', ' ')} · {item.resource.replaceAll('_', ' ')}</span>
                  <span className="shrink-0 text-xs text-mercury-500">{textDate(item.created_at)}</span>
                </li>
              ))}
              {(recentActivity ?? []).length === 0 && <li className="text-sm text-mercury-500">No activity recorded yet.</li>}
            </ul>
          </AdminCard>
        </div>
      )}

      {isAdmin && (
        <AdminCard className="mt-6 flex items-center gap-4 p-5">
          <Inbox className="h-5 w-5 shrink-0 text-ember-300" aria-hidden />
          <p className="text-sm text-mercury-300">Manage published content, review inquiries and configure the website from the navigation.</p>
        </AdminCard>
      )}
    </div>
  );
}
