import { Suspense } from 'react';
import { LiveMarketplace } from '@/features/marketplace/live-marketplace';

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Đang tải Marketplace…</p>}>
      <LiveMarketplace exchange />
    </Suspense>
  );
}
