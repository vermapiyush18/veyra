import { AdminPageHeader } from '@/components/admin/ui';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const FIELDS = [
  { name: 'full_name', label: 'Full name', type: 'text' as const, required: true, half: true },
  { name: 'slug', label: 'Profile slug', type: 'text' as const, required: true, half: true, help: 'Lowercase letters, numbers and hyphens. Used in the public URL.' },
  { name: 'role', label: 'Professional role', type: 'text' as const, required: true, half: true },
  { name: 'short_introduction', label: 'Short introduction', type: 'textarea' as const, rows: 2 },
  { name: 'bio', label: 'Detailed biography', type: 'textarea' as const, rows: 5 },
  { name: 'avatar_path', label: 'Public profile portrait', type: 'image' as const, bucket: 'team-avatars' as const, help: 'This is the circular image shown publicly.' },
  { name: 'original_photo_path', label: 'Original photograph (private)', type: 'image' as const, bucket: 'private-team-originals' as const },
  { name: 'skills', label: 'Skills', type: 'tags' as const },
  { name: 'expertise', label: 'Areas of expertise', type: 'tags' as const },
  { name: 'specializations', label: 'Specializations', type: 'tags' as const },
  { name: 'technologies', label: 'Technologies', type: 'tags' as const },
  { name: 'professional_experience', label: 'Professional experience (JSON)', type: 'json' as const, jsonShape: 'array' as const, rows: 5, help: 'Array of objects with title, organization, period and description.' },
  { name: 'education', label: 'Education (JSON)', type: 'json' as const, jsonShape: 'array' as const, rows: 4, help: 'Array of objects with title, organization, period and description.' },
  { name: 'contributed_projects', label: 'Contributed projects (JSON)', type: 'json' as const, jsonShape: 'array' as const, rows: 4, help: 'Array of objects with title, slug, role and year. Only published projects are linked.' },
  { name: 'social_links', label: 'Social links (JSON)', type: 'json' as const, jsonShape: 'object' as const, rows: 4, help: 'Object with linkedin, github, portfolio, x, instagram or website URLs.' },
  { name: 'model_path', label: 'Published 3D model', type: 'image' as const, bucket: 'team-3d-models' as const, help: 'Upload a GLB or GLTF file. This is loaded publicly only for this published profile.' },
  { name: 'original_model_path', label: 'Original 3D source (private)', type: 'image' as const, bucket: 'private-team-originals' as const },
  { name: 'model_settings', label: '3D viewer settings (JSON)', type: 'json' as const, jsonShape: 'object' as const, rows: 3, help: 'Optional autoRotate, autoRotateSpeed, scale, cameraDistance and background values.' },
  { name: 'linkedin_url', label: 'Legacy LinkedIn URL', type: 'url' as const, half: true },
  { name: 'github_url', label: 'Legacy GitHub URL', type: 'url' as const, half: true },
  { name: 'portfolio_url', label: 'Legacy portfolio URL', type: 'url' as const, half: true },
  { name: 'model_url', label: 'Legacy external 3D URL', type: 'text' as const, half: true },
  { name: 'display_order', label: 'Display order', type: 'number' as const, half: true },
  { name: 'visibility', label: 'Visibility', type: 'select' as const, half: true, options: [{ value: 'hidden', label: 'Hidden' }, { value: 'published', label: 'Published' }] },
  { name: 'consent_confirmed', label: 'Display permission confirmed', type: 'toggle' as const, half: true, help: 'Required before a profile appears publicly.' },
];

export default async function AdminTeamPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Team" description="Manage consented team profiles, public portraits, published 3D models and private original source files." />
      <ResourceManager
        resource="team"
        title="Team profiles"
        description="Profiles are shown publicly only when published, consented and given a valid slug."
        columns={[
          { key: 'full_name', label: 'Name' },
          { key: 'slug', label: 'Slug' },
          { key: 'role', label: 'Role' },
          { key: 'visibility', label: 'Visibility', format: 'uppercase' as const },
          { key: 'consent_confirmed', label: 'Consent', format: 'confirmed-pending' as const },
          { key: 'model_path', label: '3D', format: 'model-status' as const },
        ]}
        fields={FIELDS}
        defaults={{
          full_name: '', slug: '', role: '', short_introduction: '', bio: '', avatar_path: '', original_photo_path: '',
          skills: '', expertise: '', specializations: '', technologies: '',
          professional_experience: '[]', education: '[]', contributed_projects: '[]', social_links: '{}',
          model_path: '', original_model_path: '', model_settings: '{}', linkedin_url: '', github_url: '',
          portfolio_url: '', model_url: '', display_order: 0, visibility: 'hidden', consent_confirmed: false,
        }}
        canDelete={session?.role === 'admin'}
        isAdmin={session?.role === 'admin'}
        toggle={{ key: 'visibility', on: 'published', off: 'hidden', label: 'Publish or hide team member' }}
      />
    </div>
  );
}
