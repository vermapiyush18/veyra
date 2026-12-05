import { ThreeDAssetManager } from '@/components/admin/ThreeDAssetManager';
import { AdminPageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

export default function AdminThreeDAssetsPage() {
  return (
    <div>
      <AdminPageHeader title="3D assets" description="Review published team models and private original source files. Published models are accessible only when attached to a published, consented profile." />
      <ThreeDAssetManager />
    </div>
  );
}
