'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { X, ShieldCheck, CheckCircle2, Star, ImagePlus } from 'lucide-react';
import type { Kind } from '@/types/demo';
import { kinds, cats, postLabels, kindLabel } from '@/lib/demo-constants';
import { ProductPhoto } from '@/components/ui/demo-ui';
import { uid } from '@/lib/format';

export function DemoOverlays({ state }: { state: DemoAppState }) {
  const {
    products,
    setTxs,
    modal,
    setModal,
    selected,
    toast,
    setToast,
    formKind,
    setFormKind,
    setReports,
    reviewTx,
    rating,
    setRating,
    notify,
    submitListing,
    submitPost,
    submitOffer,
    overlay,
  } = state;
  return (
    <>
      {toast && (
        <div role="status" className="toast">
          <CheckCircle2 size={22} />
          {toast}
          <button onClick={() => setToast('')} aria-label="Đóng thông báo">
            <X size={18} />
          </button>
        </div>
      )}
      {modal === 'listing' &&
        overlay(
          'Đăng vật phẩm mới',
          <form className="modal-form" onSubmit={submitListing}>
            <label>
              Hình thức
              <select value={formKind} onChange={(e) => setFormKind(e.target.value as Kind)}>
                {kinds.slice(1).map((k) => (
                  <option value={k.key} key={k.key}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tên vật phẩm
              <input
                name="title"
                required
                minLength={5}
                maxLength={150}
                placeholder="Ví dụ: Giáo trình Kinh tế vi mô"
              />
            </label>
            <label>
              Danh mục
              <select name="category">
                {cats.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            {formKind !== 'WANTED' && (
              <label>
                Tình trạng
                <select name="condition">
                  <option>Như mới</option>
                  <option>Còn tốt</option>
                  <option>Đã qua sử dụng</option>
                </select>
              </label>
            )}
            {(formKind === 'SALE' || formKind === 'WANTED') && (
              <label>
                {formKind === 'SALE' ? 'Giá bán (VNĐ)' : 'Ngân sách (VNĐ)'}
                <input
                  name="price"
                  type="number"
                  min={formKind === 'SALE' ? 1 : 0}
                  max={1000000000}
                  required
                  placeholder="65000"
                />
              </label>
            )}
            {formKind === 'EXCHANGE' && (
              <label>
                Muốn đổi lấy
                <input name="want" required placeholder="Vật phẩm bạn cần" />
              </label>
            )}
            <label>
              Mô tả
              <textarea
                name="description"
                rows={3}
                minLength={10}
                required
                placeholder="Mô tả tình trạng và nhu cầu..."
              />
            </label>
            <div className="notice-box">
              <ImagePlus size={20} /> Prototype dùng ảnh minh họa theo danh mục.
            </div>
            <button className="primary full" type="submit">
              Gửi duyệt bài đăng
            </button>
          </form>,
        )}
      {modal === 'post' &&
        overlay(
          'Đăng nhu cầu kết nối',
          <form className="modal-form" onSubmit={submitPost}>
            <label>
              Loại nhu cầu
              <select name="kind">
                {Object.entries(postLabels).map(([v, l]) => (
                  <option value={v} key={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tiêu đề
              <input name="title" required minLength={5} />
            </label>
            <label>
              Nội dung
              <textarea name="body" required minLength={10} rows={4} />
            </label>
            <label>
              Thẻ (phân cách bằng dấu phẩy)
              <input name="tags" placeholder="Next.js, Đồ án" />
            </label>
            <button className="primary full" type="submit">
              Đăng nhu cầu demo
            </button>
          </form>,
        )}
      {modal === 'offer' &&
        selected &&
        overlay(
          'Gửi đề nghị',
          <form className="modal-form" onSubmit={submitOffer}>
            <div className="offer-preview">
              <ProductPhoto p={selected} />
              <div>
                <b>{selected.title}</b>
                <p>
                  {selected.owner} · {kindLabel(selected.kind)}
                </p>
              </div>
            </div>
            {selected.kind === 'EXCHANGE' ? (
              <>
                <label>
                  Vật phẩm muốn đổi
                  <select required name="item">
                    <option value="">Chọn vật phẩm đang hoạt động</option>
                    {products
                      .filter(
                        (p) =>
                          p.mine &&
                          p.status === 'ACTIVE' &&
                          (p.kind === 'SALE' || p.kind === 'EXCHANGE'),
                      )
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Tiền bù bạn trả (VNĐ, tùy chọn)
                  <input name="amount" type="number" min="0" defaultValue={0} />
                </label>
              </>
            ) : (
              selected.kind !== 'GIVEAWAY' && (
                <>
                  {selected.kind === 'WANTED' && (
                    <label>
                      Vật phẩm bạn có
                      <select required name="item">
                        <option value="">Chọn bài SALE của bạn</option>
                        {products
                          .filter((p) => p.mine && p.status === 'ACTIVE' && p.kind === 'SALE')
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Mức giá đề nghị (VNĐ)
                    <input
                      name="amount"
                      type="number"
                      min="1"
                      max="1000000000"
                      required
                      defaultValue={selected.price}
                    />
                  </label>
                </>
              )
            )}
            <label>
              Lời nhắn
              <textarea name="message" rows={3} required placeholder="Chào bạn, mình muốn..." />
            </label>
            <div className="notice-box">
              <ShieldCheck size={20} /> Giao dịch trực tiếp tại trường, không thu tiền trên website.
            </div>
            <button className="primary full" type="submit">
              Gửi đề nghị demo
            </button>
          </form>,
        )}
      {modal === 'report' &&
        overlay(
          'Báo cáo bài đăng',
          <form
            className="modal-form"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              setReports((old) => [
                {
                  id: uid(),
                  target: selected?.title || 'Bài đăng',
                  text: String(f.get('reason')),
                  status: 'Chờ xử lý',
                },
                ...old,
              ]);
              setModal(null);
              notify('Đã gửi báo cáo demo.');
            }}
          >
            <label>
              Lý do báo cáo
              <textarea required minLength={5} name="reason" rows={4} />
            </label>
            <button type="submit" className="primary full">
              Gửi báo cáo
            </button>
          </form>,
        )}
      {modal === 'review' &&
        overlay(
          'Đánh giá giao dịch',
          <div className="modal-form">
            <p>Trải nghiệm giao dịch của bạn thế nào?</p>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} aria-label={n + ' sao'} onClick={() => setRating(n)}>
                  <Star size={33} fill={n <= rating ? '#fbbf24' : 'none'} color="#fbbf24" />
                </button>
              ))}
            </div>
            <button
              className="primary full"
              onClick={() => {
                setTxs((old) => old.map((t) => (t.id === reviewTx ? { ...t, review: rating } : t)));
                setModal(null);
                notify('Cảm ơn bạn đã đánh giá.');
              }}
            >
              Gửi đánh giá
            </button>
          </div>,
        )}
    </>
  );
}
