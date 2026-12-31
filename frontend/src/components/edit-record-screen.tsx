"use client";

import Link from "next/link";
import { FormRoute } from "./form-route";
import { PostDetail } from "@/features/feed/post-detail";
import { PostForm } from "@/features/feed/feed-screen";
import { ProfileScreen } from "@/features/profile/profile-screen";
import {
  categoryChoices,
  conditionLabels,
  listingKinds,
} from "@/features/marketplace/listing-form";
import { services } from "@/services/api";

function ListingEditor() {
  return (
    <form id="edit-listing-form" className="edit-listing-form">
      <fieldset disabled>
        <label>
          Tên vật phẩm
          <input
            name="title"
            minLength={5}
            maxLength={150}
            required
            placeholder="Chờ tải vật phẩm"
          />
        </label>
        <div className="edit-field-grid">
          <label>
            Hình thức
            <select name="kind" defaultValue="">
              <option disabled value="">
                Chờ tải
              </option>
              {Object.entries(listingKinds).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Danh mục
            <select name="category" defaultValue="">
              <option disabled value="">
                Chờ tải
              </option>
              {categoryChoices.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            Tình trạng
            <select name="condition" defaultValue="">
              <option disabled value="">
                Chờ tải
              </option>
              {Object.entries(conditionLabels).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Giá / ngân sách (VNĐ)
            <input type="number" min={1} max={1000000000} name="price" />
          </label>
        </div>
        <label>
          Muốn đổi lấy
          <input name="want" maxLength={300} />
        </label>
        <label>
          Mô tả
          <textarea name="body" rows={4} required maxLength={1500} />
        </label>
        <label>
          Ảnh thật của vật phẩm
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
      </fieldset>
      <div className="split-actions">
        <Link className="pixel-btn secondary" href="/profile/items" replace>
          Hủy
        </Link>
        <button className="pixel-btn" type="button" disabled>
          Xem trước thay đổi
        </button>
      </div>
    </form>
  );
}

export function EditRecordScreen({
  id,
  entity,
}: {
  id: string;
  entity: "post" | "listing";
}) {
  const listing = entity === "listing";
  const result = listing ? services.listing(id) : services.post(id);
  return (
    <FormRoute
      title={listing ? "Chỉnh sửa vật phẩm" : "Chỉnh sửa bài viết"}
      parent={listing ? "/profile/items" : `/posts/${encodeURIComponent(id)}`}
      background={listing ? <ProfileScreen /> : <PostDetail id={id} />}
    >
      {result.status === "unavailable" && (
        <p className="meta" role="status">
          {result.error.message} Chờ tải bản gốc để chỉnh sửa.
        </p>
      )}
      {listing ? <ListingEditor /> : <PostForm editing />}
    </FormRoute>
  );
}
