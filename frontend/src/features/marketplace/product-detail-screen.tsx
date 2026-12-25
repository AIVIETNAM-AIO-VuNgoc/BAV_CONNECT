'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import {
  Heart,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowLeft,
  Flag,
  Star,
} from 'lucide-react';
import { kindLabel, statusLabel } from '@/lib/demo-constants';
import { Avatar, ProductPhoto, Empty } from '@/components/ui/demo-ui';
import { price } from '@/lib/format';

export function ProductDetailScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    products,
    favorites,
    setModal,
    setSelected,
    go,
    requireUser,
    toggleFav,
    detail,
    openChat,
    card,
  } = state;
  return (
    <>
      {route.startsWith('product/') &&
        (detail ? (
          <>
            <button className="back" onClick={() => go('marketplace')}>
              <ArrowLeft size={18} /> Marketplace
            </button>
            <div className="detail-grid">
              <div>
                <ProductPhoto p={detail} large />
                <div className="detail-small">
                  <ProductPhoto p={detail} />
                  <span>Ảnh minh họa sản phẩm</span>
                </div>
              </div>
              <div className="detail-info">
                <span className={'kind-tag static ' + detail.kind}>{kindLabel(detail.kind)}</span>
                <h1>{detail.title}</h1>
                <div className="detail-price">
                  {detail.kind === 'SALE'
                    ? price(detail.price)
                    : detail.kind === 'GIVEAWAY'
                      ? 'Miễn phí'
                      : detail.kind === 'WANTED'
                        ? 'Tối đa ' + price(detail.price)
                        : 'Trao đổi vật phẩm'}
                </div>
                <div className="detail-meta">
                  <span>
                    <MapPin size={16} /> Học viện Ngân hàng
                  </span>
                  <span>
                    <Clock size={16} /> {detail.time}
                  </span>
                </div>
                <div className="detail-desc">
                  <h3>Mô tả</h3>
                  <p>{detail.description}</p>
                  {detail.want && (
                    <div className="want-box">
                      <RefreshCw size={19} />
                      <span>
                        Đổi lấy: <b>{detail.want}</b>
                      </span>
                    </div>
                  )}
                  <p>
                    <b>Tình trạng:</b> {detail.condition || 'Nhu cầu tìm đồ'} ·{' '}
                    {statusLabel[detail.status]}
                  </p>
                </div>
                <div className="seller">
                  <Avatar initials={detail.initials} large />
                  <div>
                    <b>
                      {detail.owner} <ShieldCheck className="verified" size={17} />
                    </b>
                    <small>Sinh viên demo đã xác minh</small>
                  </div>
                  <span className="seller-rating">
                    <Star size={15} fill="currentColor" /> 4.9 (demo)
                  </span>
                </div>
                <div className="detail-actions">
                  <button
                    className="primary"
                    disabled={detail.mine || detail.status !== 'ACTIVE'}
                    onClick={() =>
                      requireUser(() => {
                        setSelected(detail);
                        setModal('offer');
                      })
                    }
                  >
                    {detail.kind === 'EXCHANGE'
                      ? 'Gửi đề nghị trao đổi'
                      : detail.kind === 'GIVEAWAY'
                        ? 'Xin nhận vật phẩm'
                        : 'Gửi đề nghị'}
                  </button>
                  <button
                    className="secondary"
                    disabled={detail.mine}
                    onClick={() => openChat(detail.owner, detail.initials, detail.title)}
                  >
                    <MessageCircle size={20} /> Nhắn tin
                  </button>
                  <button
                    className={'secondary square ' + (favorites.includes(detail.id) ? 'saved' : '')}
                    onClick={() => toggleFav(detail.id)}
                    aria-label="Lưu"
                  >
                    <Heart fill={favorites.includes(detail.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <button
                  className="report-link"
                  onClick={() =>
                    requireUser(() => {
                      setSelected(detail);
                      setModal('report');
                    })
                  }
                >
                  <Flag size={16} /> Báo cáo bài đăng
                </button>
              </div>
            </div>
            <section className="section">
              <div className="section-head">
                <h2>Vật phẩm tương tự</h2>
              </div>
              <div className="product-grid">
                {products
                  .filter((p) => p.id !== detail.id && p.status === 'ACTIVE')
                  .slice(0, 4)
                  .map(card)}
              </div>
            </section>
          </>
        ) : (
          <Empty title="Không tìm thấy vật phẩm" sub="Bài đăng có thể đã được đóng." />
        ))}
    </>
  );
}
