"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiButton, BackendNotice, EmptyState, Modal } from "@/components/ui";
import { backendMessage, services } from "@/services/api";

export function ListingDetail({ id }: { id: string }) {
  const [modal, setModal] = useState("");
  const [message, setMessage] = useState("");
  services.listing(id);
  return (
    <>
      <nav className="breadcrumbs" aria-label="Vị trí">
        <Link className="text-btn" href="/marketplace">
          Marketplace
        </Link>
        <span>/</span>
        <span>Chi tiết vật phẩm</span>
      </nav>
      <div className="detail section">
        <section className="panel gallery-panel">
          <div className="detail-gallery">
            <div className="product-image gallery-main">
              <EmptyState title="Ảnh vật phẩm chưa khả dụng" kind="bag" />
            </div>
            <div className="gallery-thumbs" />
          </div>
        </section>
        <section className="panel detail-info">
          <h1>Vật phẩm chưa khả dụng</h1>
          <div className="meta">Danh mục và tình trạng chưa khả dụng</div>
          <div className="product-price">—</div>
          <BackendNotice />
          <div className="seller-box">
            <div>
              <b>Người đăng</b>
              <small>Chưa tải hồ sơ</small>
            </div>
          </div>
          <div className="detail-actions">
            <button
              className="pixel-btn"
              type="button"
              onClick={() => setModal("offer")}
            >
              Gửi đề nghị
            </button>
            <Link className="pixel-btn secondary" href="/messages">
              Nhắn tin
            </Link>
          </div>
          <div className="minor-actions">
            <ApiButton operation="posts.bookmark" className="text-btn">
              Lưu vật phẩm
            </ApiButton>
            <button
              className="text-btn"
              type="button"
              onClick={() => setModal("share")}
            >
              Chia sẻ
            </button>
            <button
              className="text-btn"
              type="button"
              onClick={() => setModal("report")}
            >
              Báo cáo
            </button>
          </div>
        </section>
      </div>
      <section className="panel">
        <h2>Bình luận</h2>
        <EmptyState title="Bình luận chưa khả dụng" kind="chat" />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setMessage(backendMessage);
          }}
        >
          <label>
            Viết bình luận
            <textarea required maxLength={2000} rows={3} />
          </label>
          <button className="pixel-btn" type="submit">
            Gửi bình luận
          </button>
        </form>
        {message && <BackendNotice message={message} />}
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Vật phẩm tương tự</h2>
            <p>Khám phá những món đồ liên quan.</p>
          </div>
        </div>
        <div className="pegboard pegboard-similar">
          <div className="products peg-products">
            <EmptyState
              className="peg-empty"
              title="Chưa có vật phẩm tương tự"
              kind="bag"
            />
          </div>
        </div>
      </section>
      <div className="mobile-action">
        <Link href="/messages" className="pixel-btn secondary">
          Nhắn tin
        </Link>
        <button className="pixel-btn" onClick={() => setModal("offer")}>
          Gửi đề nghị
        </button>
      </div>
      {modal && (
        <Modal
          title={
            {
              offer: "Gửi đề nghị giao dịch",
              share: "Chia sẻ vật phẩm",
              report: "Báo cáo bài đăng",
            }[modal] || ""
          }
          onClose={() => {
            setModal("");
            setMessage("");
          }}
        >
          {modal === "share" ? (
            <>
              <label>
                Liên kết
                <input
                  readOnly
                  value={`/marketplace/${encodeURIComponent(id)}`}
                />
              </label>
              <ApiButton operation="posts.share">Chia sẻ</ApiButton>
            </>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setMessage(backendMessage);
              }}
            >
              {modal === "offer" ? (
                <>
                  <label>
                    Giá đề nghị (₫)
                    <input type="number" min={0} name="price" />
                  </label>
                  <label>
                    Vật phẩm đem đổi
                    <select disabled>
                      <option>Chưa tải vật phẩm của bạn</option>
                    </select>
                  </label>
                  <label>
                    Lời nhắn
                    <textarea name="message" maxLength={1000} required />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    Lý do
                    <select required>
                      <option value="MISLEADING">
                        Thông tin không chính xác
                      </option>
                      <option value="INAPPROPRIATE">
                        Nội dung không phù hợp
                      </option>
                      <option value="SPAM">Spam</option>
                      <option value="HARASSMENT">Quấy rối</option>
                      <option value="OTHER">Khác</option>
                    </select>
                  </label>
                  <label>
                    Thông tin bổ sung
                    <textarea rows={3} maxLength={2000} />
                  </label>
                </>
              )}
              {message && <BackendNotice message={message} />}
              <button className="pixel-btn full" type="submit">
                {modal === "offer" ? "Gửi đề nghị" : "Gửi báo cáo"}
              </button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
