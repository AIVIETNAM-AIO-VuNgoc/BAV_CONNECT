import { LiveDetail } from '@/features/marketplace/live-detail';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LiveDetail id={id} />;
}
