'use client';

import { useQuery } from '@tanstack/react-query';
import { GraduationCap, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Scene } from '@/components/campus-scene';
import { Empty } from '@/components/ui/demo-ui';
import { getListings } from '@/services/catalog';
import { LiveListingCard } from '@/features/marketplace/live-listing';

const filters = { limit: 4 };

export function LiveHome() {
  const latest = useQuery({
    queryKey: ['listings', filters],
    queryFn: ({ signal }) => getListings(filters, signal),
  });
  return (
    <>
      <section className="hero">
        <div className="hero-decoration" />
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="campus-label">
            <GraduationCap size={18} /> CHỢ SINH VIÊN HỌC VIỆN NGÂN HÀNG
          </div>
          <h1>
            Kết nối nhiều hơn.
            <br />
            <span>Lãng phí ít hơn.</span>
          </h1>
          <p>
            Vật phẩm cũ, cơ hội mới. Mua bán, trao đổi và tìm thấy những người cùng nhu cầu trong
            cộng đồng BAV.
          </p>
          <Link className="primary" href="/marketplace">
            <ShoppingBag size={18} /> Khám phá Marketplace
          </Link>
        </div>
        <div className="hero-art">
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          <div className="scene">
            <Scene />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <h2>Vật phẩm mới nhất</h2>
          <Link className="text-link" href="/marketplace">
            Xem tất cả
          </Link>
        </div>
        {latest.isPending && <p role="status">Đang tải vật phẩm…</p>}
        {latest.isError && (
          <div className="empty" role="alert">
            <p>Chưa tải được vật phẩm từ máy chủ.</p>
            <button className="secondary" onClick={() => void latest.refetch()}>
              Thử lại
            </button>
          </div>
        )}
        {latest.data?.data.length === 0 && (
          <Empty title="Chưa có vật phẩm" sub="Tin đăng sẽ hiển thị sau khi được duyệt." />
        )}
        <div className="product-grid">
          {latest.data?.data.map((listing) => (
            <LiveListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>
    </>
  );
}
