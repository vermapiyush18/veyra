import { ConversationThread } from '@/components/client/ConversationThread';

export const dynamic = 'force-dynamic';

export default async function ClientConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConversationThread id={id} />;
}
