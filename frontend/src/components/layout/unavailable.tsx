import Link from 'next/link';
import { PageHeading } from '@/components/ui/demo-ui';

export function Unavailable({ title }: { title: string }) {
  return (
    <>
      <PageHeading title={title} sub="Tính năng này chưa khả dụng trên hệ thống." />
      <Link className="secondary" href="/marketplace">
        Về Marketplace
      </Link>
    </>
  );
}
