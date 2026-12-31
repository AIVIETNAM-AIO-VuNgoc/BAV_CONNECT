"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackendNotice, EmptyState } from "@/components/ui";
import { backendMessage } from "@/services/api";

export const postTopics = {
  SALE: "Mua bán",
  EXCHANGE: "Trao đổi",
  GIVEAWAY: "Cho tặng",
  WANTED: "Tìm vật phẩm",
  TEAM: "Tìm đồng đội",
  STUDY: "Học tập",
  SHARE: "Chia sẻ",
  FOUND: "Đồ thất lạc",
};

export function FeedScreen({ own = false }: { own?: boolean }) {
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const filters = [
    ["ALL", "Tất cả"],
    ["LISTING", "Vật phẩm"],
    ["SOCIAL", "Chia sẻ & kết nối"],
    ["SAVED", "Đã lưu"],
  ];
  const filterButtons = (className: string) =>
    filters.map(([key, label]) => (
      <button
        className={`${className} ${filter === key ? "active" : ""}`}
        type="button"
        onClick={() => setFilter(key)}
        key={key}
      >
        {label}
      </button>
    ));
  return (
    <section className="social-campus" id="campus-feed">
      <div className="social-feed-heading">
        <div>
          <h2>{own ? "Bài viết của tôi" : "Bảng tin Campus"}</h2>
          <p>Chia sẻ, trao đổi và kết nối cùng sinh viên BAV.</p>
        </div>
        <Link href="/posts/new" className="pixel-btn small">
          + Đăng bài
        </Link>
      </div>
      <div className="social-layout">
        <aside className="social-side">
          <section className="social-side-panel">
            <h3>Khám phá</h3>
            {filterButtons("social-side-link")}
            <hr />
            <Link className="social-side-link" href="/marketplace">
              Marketplace
            </Link>
            <Link className="social-side-link" href="/groups">
              Cộng đồng
            </Link>
            <Link className="social-side-link" href="/matching">
              Smart Matching
            </Link>
          </section>
          <section className="social-side-panel">
            <h3>Chủ đề</h3>
            {Object.entries(postTopics).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`social-side-link ${filter === key ? "active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </section>
        </aside>
        <div className="social-feed">
          <div className="social-compose">
            <div className="social-compose-top">
              <img
                src="/assets/avatars/pixel-1.png"
                className="social-avatar-img"
                alt=""
              />
              <Link className="social-compose-trigger" href="/posts/new">
                Bạn muốn chia sẻ điều gì?
              </Link>
            </div>
            <div className="social-compose-actions">
              <Link className="social-link" href="/posts/new?type=SHARE">
                ▧ Hình ảnh
              </Link>
              <Link className="social-link" href="/marketplace/new">
                ▣ Vật phẩm
              </Link>
              <Link className="social-link" href="/posts/new?type=TEAM">
                ✦ Tìm kết nối
              </Link>
            </div>
          </div>
          <div className="social-filter-bar">{filterButtons("filter")}</div>
          <div className="social-feed-search">
            <input
              type="search"
              aria-label="Tìm bài viết"
              placeholder="Tìm bài viết..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="social-board">
            <EmptyState title="Chưa có bài viết để hiển thị" kind="books" />
          </div>
        </div>
        <aside className="social-side social-right">
          <section className="social-side-panel">
            <h3>Cộng đồng Campus</h3>
            <p>Chưa kết nối backend.</p>
            <Link className="text-btn" href="/groups">
              Khám phá cộng đồng
            </Link>
          </section>
          <section className="social-side-panel">
            <h3>Vật phẩm nổi bật</h3>
            <p>Chưa kết nối backend.</p>
            <Link className="text-btn" href="/marketplace">
              Xem Marketplace
            </Link>
          </section>
          <section className="social-side-panel">
            <h3>Đúng nhu cầu. Đúng người.</h3>
            <img
              className="social-side-art"
              src="/assets/match-voxel.png"
              alt="Ghép nối sách và máy tính"
            />
            <Link className="pixel-btn secondary small full" href="/matching">
              Thử Smart Matching
            </Link>
          </section>
        </aside>
      </div>
    </section>
  );
}

function PhotoPreview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);
  return url ? <img src={url} alt={file.name} /> : null;
}

export function PostForm({
  initialTopic = "SHARE",
  editing = false,
}: {
  initialTopic?: string;
  editing?: boolean;
}) {
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState<{ kind: string; body: string } | null>(
    null,
  );
  return (
    <>
      <form
        id="social-create"
        className="panel"
        hidden={!!preview}
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          const body = String(fields.get("body") || "").trim();
          if (!body) {
            setMessage("Nhập nội dung bài viết.");
            return;
          }
          setMessage("");
          setPreview({ kind: String(fields.get("kind")), body });
        }}
      >
        <fieldset disabled={editing}>
          <label>
            Chủ đề
            <select name="kind" defaultValue={editing ? "" : initialTopic}>
              {editing && (
                <option disabled value="">
                  Chờ tải chủ đề
                </option>
              )}
              {Object.entries(postTopics)
                .filter(([key]) =>
                  ["TEAM", "STUDY", "SHARE", "FOUND", "WANTED"].includes(key),
                )
                .map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Nội dung
            <textarea
              name="body"
              required
              maxLength={1500}
              rows={5}
              placeholder={
                editing ? "Chờ tải nội dung" : "Chia sẻ với cộng đồng BAV..."
              }
            />
          </label>
          <label>
            Hình ảnh (tùy chọn)
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const next = Array.from(e.target.files || []);
                e.target.value = "";
                if (
                  next.length + files.length > 3 ||
                  next.some(
                    (file) =>
                      file.size > 10 * 1024 * 1024 ||
                      !["image/jpeg", "image/png", "image/webp"].includes(
                        file.type,
                      ),
                  )
                ) {
                  setMessage(
                    "Chọn tối đa 3 ảnh JPG, PNG, WebP, mỗi ảnh tối đa 10 MB.",
                  );
                  return;
                }
                setFiles([...files, ...next]);
                setMessage("");
              }}
            />
          </label>
          <div className="social-preview">
            {files.map((file, index) => (
              <div key={index}>
                <PhotoPreview file={file} />
                <button
                  type="button"
                  aria-label="Bỏ ảnh"
                  onClick={() => setFiles(files.filter((_, i) => i !== index))}
                >
                  ×
                </button>
                {index > 0 && (
                  <button
                    type="button"
                    className="post-cover-button"
                    onClick={() =>
                      setFiles([file, ...files.filter((_, i) => i !== index)])
                    }
                  >
                    Đưa lên đầu
                  </button>
                )}
              </div>
            ))}
          </div>
          <p className="meta">
            Tối đa 3 ảnh · Bài viết công khai, hậu kiểm bởi Admin.
          </p>
          {!preview && message && <BackendNotice message={message} />}
          <button type="submit" className="pixel-btn full">
            {editing ? "Xem trước thay đổi" : "Xem trước bài viết"}
          </button>
        </fieldset>
      </form>
      {preview && (
        <section className="social-review">
          <h3>Xem trước bài viết</h3>
          <span className="badge">
            {postTopics[preview.kind as keyof typeof postTopics]}
          </span>
          <p style={{ whiteSpace: "pre-wrap" }}>{preview.body}</p>
          <div className="social-preview">
            {files.map((file, index) => (
              <div key={index}>
                <PhotoPreview file={file} />
              </div>
            ))}
          </div>
          <div className="split-actions">
            <button
              className="pixel-btn secondary"
              onClick={() => {
                setPreview(null);
                setMessage("");
              }}
            >
              Quay lại chỉnh sửa
            </button>
            <button
              className="pixel-btn"
              onClick={() => setMessage(backendMessage)}
            >
              Đăng bài
            </button>
          </div>
          {message && <BackendNotice message={message} />}
        </section>
      )}
    </>
  );
}
