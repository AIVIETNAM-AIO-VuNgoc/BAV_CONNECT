"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { BackendNotice, PixelArt, Modal } from "@/components/ui";
import { services } from "@/services/api";

export const adminTables = {
  users: {
    title: "Người dùng",
    subtitle: "Quản lý tài khoản sinh viên và trạng thái truy cập.",
    columns: ["Người dùng", "Vai trò", "Vật phẩm", "Trạng thái"],
    filters: ["ACTIVE", "SUSPENDED", "USER", "ADMIN"],
  },
  listings: {
    title: "Vật phẩm",
    subtitle: "Hậu kiểm vật phẩm đã đăng, không yêu cầu duyệt trước.",
    columns: ["Vật phẩm", "Người đăng", "Hình thức", "Trạng thái"],
    filters: ["ACTIVE", "HIDDEN", "RESERVED", "COMPLETED", "DELETED"],
  },
  community: {
    title: "Cộng đồng",
    subtitle: "Theo dõi và xử lý các nhóm cộng đồng vi phạm.",
    columns: ["Nhóm", "Người tạo", "Thành viên", "Trạng thái"],
    filters: ["ACTIVE", "HIDDEN", "DELETED"],
  },
  social: {
    title: "Bài viết",
    subtitle: "Hậu kiểm bảng tin Campus và bài đăng xã hội.",
    columns: ["Bài viết", "Người đăng", "Chủ đề", "Trạng thái"],
    filters: ["ACTIVE", "HIDDEN", "DELETED"],
  },
  comments: {
    title: "Bình luận",
    subtitle: "Xem xét, ẩn hoặc khôi phục bình luận vi phạm.",
    columns: ["Bình luận", "Người đăng", "Bài viết", "Trạng thái"],
    filters: ["ACTIVE", "HIDDEN", "DELETED"],
  },
  transactions: {
    title: "Giao dịch",
    subtitle:
      "Theo dõi giao dịch giữa người dùng. Admin không xác nhận thay hai bên.",
    columns: ["Giao dịch", "Vật phẩm", "Giá trị", "Trạng thái"],
    // V59 splits ACCEPTED by the proposer/owner confirmation timestamps.
    // These two filter keys are local to this view, never offer_status values.
    filters: ["PENDING", "acceptedUnconfirmed", "acceptedByOne", "COMPLETED"],
  },
  reports: {
    title: "Báo cáo vi phạm",
    subtitle: "Xem xét báo cáo, xử lý vi phạm và ghi nhận quyết định.",
    columns: ["Báo cáo", "Đối tượng", "Lý do", "Trạng thái"],
    filters: ["OPEN", "REVIEWING", "RESOLVED", "DISMISSED"],
  },
  categories: {
    title: "Danh mục",
    subtitle: "Quản lý danh mục hiển thị trong Marketplace.",
    columns: ["Danh mục", "Vật phẩm", "Trạng thái"],
    filters: ["ENABLED", "DISABLED"],
  },
  audit: {
    title: "Nhật ký hoạt động",
    subtitle: "Lịch sử thao tác quản trị.",
    columns: ["Hành động", "Đối tượng", "Người thực hiện", "Thời gian"],
    filters: [],
  },
};
const statusLabels: Record<string, string> = {
  ACTIVE: "Đang hoạt động",
  SUSPENDED: "Tạm khóa",
  USER: "USER",
  ADMIN: "ADMIN",
  HIDDEN: "Đã ẩn",
  DELETED: "Đã xóa mềm",
  RESERVED: "Giữ chỗ",
  COMPLETED: "Hoàn thành",
  OPEN: "Mới",
  REVIEWING: "Đang xử lý",
  RESOLVED: "Đã xử lý",
  DISMISSED: "Bác bỏ",
  ENABLED: "Đang sử dụng",
  DISABLED: "Đã tắt",
  PENDING: "Chờ phản hồi",
  acceptedUnconfirmed: "Giữ chỗ",
  acceptedByOne: "Chờ xác nhận",
};

function AdminHeading({
  action,
  title,
  subtitle,
}: {
  title: string;
  action?: ReactNode;
  subtitle: string;
}) {
  return (
    <div className="ac-page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function AdminTableScreen({
  module,
}: {
  module: keyof typeof adminTables;
}) {
  const config = adminTables[module];
  const bulk = module === "listings" || module === "community";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState("desc");
  const [add, setAdd] = useState(false);
  const [message, setMessage] = useState("");
  services.admin(module);
  return (
    <>
      <AdminHeading title={config.title} subtitle={config.subtitle} />
      <section className="ac-panel ac-table-panel">
        <div className="ac-toolbar">
          <label className="ac-search">
            <span>⌕</span>
            <input
              data-ac-input="search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm kiếm..."
              aria-label={`Tìm kiếm ${config.title}`}
            />
          </label>
          <select
            data-ac-input="filter"
            aria-label="Lọc trạng thái"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            {config.filters.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
          <select
            data-ac-input="sort"
            aria-label="Sắp xếp"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="desc">Thứ tự mặc định</option>
            <option value="asc">Đảo thứ tự</option>
            <option value="name">Tên / mã A–Z</option>
          </select>
          {module === "categories" && (
            <button
              type="button"
              className="ac-btn ac-primary"
              onClick={() => setAdd(true)}
            >
              + Thêm danh mục
            </button>
          )}
        </div>
        <div id="ac-table">
          <div
            className="ac-table-scroll"
            tabIndex={0}
            role="region"
            aria-label={config.title}
          >
            <table>
              <thead>
                <tr>
                  {bulk && (
                    <th>
                      <input
                        type="checkbox"
                        aria-label="Chọn tất cả trang này"
                        disabled
                      />
                    </th>
                  )}
                  {config.columns.map((label) => (
                    <th key={label}>{label}</th>
                  ))}
                  <th>
                    <span className="ac-sr">Chi tiết</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    colSpan={config.columns.length + (bulk ? 2 : 1)}
                    className="ac-empty"
                  >
                    <div className="ac-empty-content">
                      <PixelArt kind="admin" mini />
                      <p role="status">
                        API chưa kết nối. Dữ liệu chưa khả dụng.
                      </p>
                      <button
                        type="button"
                        className="ac-btn"
                        onClick={() => {
                          setQuery("");
                          setFilter("ALL");
                          setSort("desc");
                        }}
                      >
                        Xóa bộ lọc
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="ac-pagination">
            <span>Chưa tải dữ liệu</span>
            <div>
              <button className="ac-btn" type="button" disabled>
                Trước
              </button>
              <button className="ac-btn" type="button" disabled>
                Sau
              </button>
            </div>
          </div>
        </div>
      </section>
      {add && (
        <Modal
          adminSection={config.title}
          title="Thêm danh mục"
          onClose={() => {
            setAdd(false);
            setMessage("");
          }}
        >
          <form
            id="ac-category-form"
            onSubmit={(event) => {
              event.preventDefault();
              const result = services.mutation("admin.categories.create");
              if (result.status === "unavailable")
                setMessage(result.error.message);
            }}
          >
            <label>
              Tên danh mục
              <input
                name="name"
                data-initial-focus
                required
                pattern=".*\S.*"
                maxLength={45}
              />
            </label>
            <label>
              Mô tả
              <textarea name="description" maxLength={200} rows={3} />
            </label>
            <label>
              Biểu tượng
              <select name="icon">
                {[
                  ["books", "Giáo trình"],
                  ["calc", "Đồ học tập"],
                  ["laptop", "Công nghệ"],
                  ["bag", "Đồ sinh hoạt"],
                  ["racket", "Thể thao"],
                  ["headphones", "Phụ kiện"],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Thứ tự hiển thị
              <input
                name="sort_order"
                type="number"
                min={1}
                max={999}
                required
              />
            </label>
            {message && <BackendNotice message={message} />}
            <div className="ac-modal-footer">
              <button
                className="ac-btn"
                type="button"
                onClick={() => {
                  setAdd(false);
                  setMessage("");
                }}
              >
                Hủy
              </button>
              <button className="ac-btn ac-primary" type="submit">
                Tạo danh mục
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function ActivityChart({ period }: { period: string }) {
  // Keep the date axis when the API has not supplied counts.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const count = Number(period);
  return (
    <div className="ac-chart">
      {today &&
        Array.from({ length: count }, (_, i) => {
          const day = new Date(today);
          day.setDate(day.getDate() - (count - 1 - i));
          const label = day.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
          });
          return (
            <div key={i} className="ac-bar-col">
              <small>
                {count === 7 || i % 5 === 0 || i === count - 1 ? label : ""}
              </small>
            </div>
          );
        })}
      <span className="ac-chart-message" role="status">
        API chưa kết nối
      </span>
    </div>
  );
}

export function AdminOverview() {
  const [period, setPeriod] = useState("7");
  const metrics = [
    ["Người dùng", "avatar", "users"],
    ["Vật phẩm đang hiển thị", "bag", "listings"],
    ["Giao dịch hoàn thành", "swap", "transactions"],
    ["Báo cáo cần xử lý", "bell", "reports"],
  ];
  return (
    <>
      <AdminHeading
        title="Tổng quan"
        subtitle="Theo dõi hoạt động và các vấn đề cần xử lý tại campus."
        action={
          <Link className="ac-btn ac-primary" href="/admin/reports">
            Xử lý báo cáo
          </Link>
        }
      />
      <div className="ac-stats">
        {metrics.map(([label, icon, module]) => (
          <Link
            key={module}
            className="ac-stat ac-panel"
            href={`/admin/${module}`}
          >
            <span className="ac-stat-icon">
              <img
                className="ac-pixel-icon"
                src={`/assets/${icon}.png`}
                alt=""
              />
            </span>
            <small>{label}</small>
            <strong aria-label="Chưa tải dữ liệu">—</strong>
            <span className="ac-link">Xem chi tiết →</span>
          </Link>
        ))}
      </div>
      <div className="ac-overview-grid">
        <section className="ac-panel ac-chart-panel">
          <div className="ac-panel-head">
            <div>
              <h2>Hoạt động đăng bài</h2>
              <p>Số lượng theo ngày</p>
            </div>
            <select
              data-ac-input="period"
              aria-label="Khoảng thời gian"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7">7 ngày</option>
              <option value="30">30 ngày</option>
            </select>
          </div>
          <ActivityChart period={period} />
        </section>
        <section className="ac-panel">
          <div className="ac-panel-head">
            <div>
              <h2>Trạng thái vật phẩm</h2>
              <p>Dữ liệu chưa khả dụng</p>
            </div>
          </div>
          {["ACTIVE", "RESERVED", "COMPLETED", "HIDDEN", "DELETED"].map(
            (status) => (
              <div key={status} className="ac-progress-row">
                <span className={`ac-badge ac-${status}`}>
                  <i />
                  {statusLabels[status]}
                </span>
                <strong>—</strong>
                <div className="ac-progress-track" />
              </div>
            ),
          )}
        </section>
      </div>
      <div className="ac-overview-grid">
        {[
          ["Báo cáo cần xử lý", "reports", "Xem tất cả"],
          ["Hoạt động quản trị", "audit", "Nhật ký"],
        ].map(([title, module, label]) => (
          <section key={module} className="ac-panel">
            <div className="ac-panel-head">
              <h2>{title}</h2>
              <Link className="ac-btn" href={`/admin/${module}`}>
                {label}
              </Link>
            </div>
            <p className="ac-empty">API chưa kết nối.</p>
          </section>
        ))}
      </div>
    </>
  );
}

export function AdminSettings() {
  const [message, setMessage] = useState("");
  return (
    <>
      <AdminHeading
        title="Cài đặt"
        subtitle="Cấu hình quy tắc đăng bài và hậu kiểm."
      />
      <div className="ac-settings">
        <section className="ac-panel">
          <h2>Chính sách đăng bài</h2>
          <div className="ac-setting-row">
            <div>
              <b>Đăng bài trực tiếp</b>
              <p>
                Vật phẩm hợp lệ được hiển thị ngay. Không có hàng đợi duyệt.
              </p>
            </div>
            <span className="ac-badge" title="Chưa tải cấu hình">
              <i />
              Chưa có dữ liệu
            </span>
          </div>
          <div className="ac-setting-row">
            <div>
              <b>Kiểm duyệt AI</b>
              <p>Chưa tích hợp. Admin xử lý dựa trên báo cáo thủ công.</p>
            </div>
            <span className="ac-badge ac-DISABLED">
              <i />
              Chưa tích hợp
            </span>
          </div>
        </section>
        <form
          id="ac-settings"
          className="ac-panel ac-settings-form"
          onSubmit={(event) => {
            event.preventDefault();
            const result = services.mutation("admin.settings.update");
            if (result.status === "unavailable")
              setMessage(result.error.message);
          }}
        >
          <h2>Kiểm tra cơ bản</h2>
          <label>
            Giới hạn bài đăng mới mỗi ngày
            <input
              name="max_posts"
              type="number"
              min={1}
              max={100}
              required
              placeholder="Chưa tải cấu hình"
            />
          </label>
          <label>
            Từ khóa bị chặn (phân cách bằng dấu phẩy)
            <textarea
              name="moderation_terms"
              placeholder="Ví dụ: từ khóa cấm"
            />
          </label>
          <label className="ac-check">
            <input type="checkbox" name="reports_enabled" /> Cho phép người dùng
            gửi báo cáo
          </label>
          {message && <BackendNotice message={message} />}
          <button type="submit" className="ac-btn ac-primary">
            Lưu cài đặt
          </button>
        </form>
      </div>
    </>
  );
}
