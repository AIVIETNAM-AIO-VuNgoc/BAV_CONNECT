import { Package, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Avatar, Tilt } from '@/components/ui/demo-ui';
import { price } from '@/lib/format';
import { kindLabel } from '@/lib/demo-constants';
import type { Listing } from '@/types/catalog';

export const conditionLabels = {
  NEW: 'Mới',
  LIKE_NEW: 'Như mới',
  GOOD: 'Tốt',
  FAIR: 'Đã qua sử dụng',
  POOR: 'Cần sửa chữa',
};

export function listingPrice({ price: value, type }: Listing) {
  if (type === 'GIVEAWAY') return 'Miễn phí';
  if (type === 'EXCHANGE') return 'Trao đổi';
  if (type === 'WANTED') return value === null ? 'Thỏa thuận' : `Tối đa ${price(value)}`;
  return value === null ? 'Thỏa thuận' : price(value);
}

export function ListingPhoto({ listing, large = false }: { listing: Listing; large?: boolean }) {
  const image = listing.images[0];
  return (
    <div className={`product-photo overflow-hidden ${large ? 'big-photo' : ''}`}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- URLs are supplied by the media API.
        <img
          className="h-full w-full object-cover"
          src={image.url}
          alt={listing.title}
          loading={large ? 'eager' : 'lazy'}
        />
      ) : (
        <div className="photo-fallback" aria-label="Chưa có ảnh">
          <Package size={32} />
        </div>
      )}
    </div>
  );
}

export function OwnerName({ listing }: { listing: Listing }) {
  return (
    <>
      <Avatar initials={listing.owner.displayName.slice(0, 2).toLocaleUpperCase('vi')} />
      <span>
        {listing.owner.displayName}
        {listing.owner.verified && (
          <ShieldCheck className="verified" size={16} aria-label="Đã xác minh" />
        )}
      </span>
    </>
  );
}

export function LiveListingCard({ listing }: { listing: Listing }) {
  const href = `/marketplace/${listing.id}`;
  return (
    <Tilt className="product-card">
      <div className="product-image-wrap">
        <Link href={href} className="image-click" aria-label={`Xem ${listing.title}`}>
          <ListingPhoto listing={listing} />
        </Link>
        <span className={`kind-tag ${listing.type}`}>{kindLabel(listing.type)}</span>
      </div>
      <div className="card-content">
        {listing.condition && (
          <div className="product-category">{conditionLabels[listing.condition]}</div>
        )}
        <Link href={href} className="product-name">
          {listing.title}
        </Link>
        <div className="product-price">{listingPrice(listing)}</div>
        <div className="product-bottom">
          <OwnerName listing={listing} />
        </div>
      </div>
    </Tilt>
  );
}
