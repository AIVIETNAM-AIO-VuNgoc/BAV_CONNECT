'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { z } from 'zod';
import { Empty } from '@/components/ui/demo-ui';
import { ApiError } from '@/lib/api';
import { kindLabel } from '@/lib/demo-constants';
import { getListing } from '@/services/catalog';
import { conditionLabels, ListingPhoto, listingPrice, OwnerName } from './live-listing';

export function LiveDetail({ id }: { id: string }) {
  const validId = z.uuid().safeParse(id).success;
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['listing', id],
    queryFn: ({ signal }) => getListing(id, signal),
    enabled: validId,
  });
  return (
    <>
      <Link className="back" href="/marketplace">
        <ArrowLeft size={18} /> Marketplace
      </Link>
      {!validId || (error instanceof ApiError && error.status === 404) ? (
        <Empty title="Không tìm thấy vật phẩm" sub="Bài đăng có thể đã được đóng." />
      ) : isPending ? (
        <p role="status">Đang tải vật phẩm…</p>
      ) : !data ? (
        <div className="empty" role="alert">
          <p>Chưa tải được vật phẩm từ máy chủ.</p>
          <button className="secondary" onClick={() => void refetch()}>
            Thử lại
          </button>
        </div>
      ) : (
        <div className="detail-grid">
          <div>
            <ListingPhoto listing={data} large />
            {data.images.length > 1 && (
              <div className="detail-small">
                {data.images.slice(1).map((image) => (
                  <ListingPhoto key={image.id} listing={{ ...data, images: [image] }} />
                ))}
              </div>
            )}
          </div>
          <div className="detail-info">
            <span className={`kind-tag static ${data.type}`}>{kindLabel(data.type)}</span>
            <h1>{data.title}</h1>
            <div className="detail-price">{listingPrice(data)}</div>
            <div className="detail-desc">
              <h3>Mô tả</h3>
              <p>{data.description}</p>
              {data.condition && (
                <p>
                  <b>Tình trạng:</b> {conditionLabels[data.condition]}
                </p>
              )}
            </div>
            <div className="seller">
              <OwnerName listing={data} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
