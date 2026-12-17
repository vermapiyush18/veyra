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
          <Link key={stat.label} href={stat.href} className="group block">
            <AdminCard className="h-card-hover flex h-full items-start justify-between gap-4 p-5">
              <div>
                <p className="h-label">{stat.label}</p>
                <p className="mt-3 font-hearth-display text-4xl leading-none text-hearth-ink">{stat.value}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hearth-line text-hearth-clay transition-colors duration-160 group-hover:border-hearth-clay">
                <stat.icon className="h-4 w-4" aria-hidden />
              </span>
            </AdminCard>
          </Link>
        ))}
      </div>

      {isAdmin && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <AdminCard className="p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-hearth-display text-xl text-hearth-ink">Recent inquiries</h2>
              <Link href="/admin/inquiries" className="h-link text-xs">View all</Link>
            </div>
            <ul className="divide-y divide-hearth-line">
              {(recentInquiries ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
                  <span className="truncate text-hearth-ink-2">{item.full_name}</span>
                  <span className="shrink-0 text-xs text-hearth-muted-2">{item.status}</span>
                </li>
              ))}
              {(recentInquiries ?? []).length === 0 && <li className="py-2 text-sm text-hearth-muted">No inquiries received yet.</li>}
            </ul>
          </AdminCard>

          <AdminCard className="p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-hearth-display text-xl text-hearth-ink">Recently updated projects</h2>
              <Link href="/admin/projects" className="h-link text-xs">View all</Link>
            </div>
            <ul className="divide-y divide-hearth-line">
              {(recentProjects ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
                  <span className="truncate text-hearth-ink-2">{item.title}</span>
                  <span className="shrink-0 text-xs text-hearth-muted-2">{item.status}</span>
                </li>
              ))}
              {(recentProjects ?? []).length === 0 && <li className="py-2 text-sm text-hearth-muted">No projects yet.</li>}
            </ul>
          </AdminCard>

          <AdminCard className="p-6 lg:col-span-2">
            <h2 className="mb-5 font-hearth-display text-xl text-hearth-ink">Recent activity</h2>
            <ul className="divide-y divide-hearth-line">
              {(recentActivity ?? []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
                  <span className="truncate text-hearth-ink-2">
                    {item.action.replaceAll('_', ' ')} · {item.resource.replaceAll('_', ' ')}
                  </span>
                  <span className="shrink-0 text-xs text-hearth-muted-2">{textDate(item.created_at)}</span>
                </li>
              ))}
              {(recentActivity ?? []).length === 0 && <li className="py-2 text-sm text-hearth-muted">No activity recorded yet.</li>}
            </ul>
          </AdminCard>
        </div>
      )}

      {isAdmin && (
        <AdminCard className="mt-6 flex items-center gap-4 p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hearth-line text-hearth-clay">
            <Inbox className="h-4 w-4" aria-hidden />
          </span>
          <p className="text-sm leading-relaxed text-hearth-muted">
            Manage published content, review inquiries and configure the website from the navigation.
          </p>
        </AdminCard>
      )}
    </div>
  );
}
