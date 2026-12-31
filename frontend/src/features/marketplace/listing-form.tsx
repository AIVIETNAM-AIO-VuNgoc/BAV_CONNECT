"use client";

import { useState, type ChangeEvent } from "react";
import { BackendNotice } from "@/components/ui";
import type { ListingKind, ItemCondition } from "@/types/api";
import { backendMessage } from "@/services/api";

export const listingKinds = {
  SALE: "Mua bán",
  EXCHANGE: "Trao đổi",
  GIVEAWAY: "Miễn phí",
  WANTED: "Cần tìm",
} as const;
// Fixed form choices from V59. Live category identifiers will come from the API.
export const categoryChoices = [
  "Giáo trình",
  "Đồ học tập",
  "Công nghệ",
  "Đồ sinh hoạt",
  "Thể thao",
  "Phụ kiện",
];
export const conditionLabels: Record<ItemCondition, string> = {
  LIKE_NEW: "Như mới",
  GOOD: "Còn tốt",
  USED: "Đã qua sử dụng",
};
export const conditionChoices = Object.values(conditionLabels);
// “Nhu cầu” is a display filter for wanted posts, not an item condition.
export const marketConditions = [...conditionChoices, "Nhu cầu"];

const photoRequirement =
  "Bài mua bán và trao đổi phải có ít nhất 1 ảnh vật phẩm thật.";

export function ListingForm() {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<ListingKind>("SALE");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(categoryChoices[0]);
  const [condition, setCondition] = useState<ItemCondition>("GOOD");
  const [wanted, setWanted] = useState("");
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const needsImage = kind === "SALE" || kind === "EXCHANGE";
  async function readPhotos(files: FileList | null) {
    if (!files || busy) return;
    const selected = Array.from(files);
    if (photos.length + selected.length > 5) {
      setError("Tối đa 5 ảnh vật phẩm.");
      return;
    }
    if (
      selected.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 10 * 1024 * 1024,
      )
    ) {
      setError("Chọn ảnh JPG, PNG hoặc WebP tối đa 10 MB.");
      return;
    }
    setBusy(true);
    try {
      const added = await Promise.all(
        selected.map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = () => reject(new Error("Không thể đọc ảnh."));
              reader.readAsDataURL(file);
            }),
        ),
      );
      setPhotos((current) => [...current, ...added]);
      setError("");
    } catch {
      setError("Không thể đọc ảnh.");
    } finally {
      setBusy(false);
    }
  }
  function reset() {
    setCategory(categoryChoices[0]);
    setCondition("GOOD");
    setStep(0);
    setKind("SALE");
    setTitle("");
    setPrice("");
    setWanted("");
    setBody("");
    setPhotos([]);
    setError("");
  }
  return (
    <>
      <ol className="stepper">
        {["Thông tin", "Hình ảnh & mô tả", "Xem lại"].map((label, index) => (
          <li
            key={label}
            className={index === step ? "current" : index < step ? "done" : ""}
          >
            <span>{index < step ? "✓" : index + 1}</span>
            <small>{label}</small>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (
            step === 0 &&
            (title.trim().length < 5 || (kind === "EXCHANGE" && !wanted.trim()))
          ) {
            setError(
              "Nhập tên vật phẩm từ 5 ký tự và nội dung muốn trao đổi nếu có.",
            );
            return;
          }
          if (step === 1 && !body.trim()) {
            setError("Nhập mô tả vật phẩm.");
            return;
          }
          if (step === 1 && needsImage && !photos.length) {
            setError(photoRequirement);
            return;
          }
          if (step < 2) {
            setStep(step + 1);
            setError("");
          } else setError(backendMessage);
        }}
      >
        <fieldset hidden={step !== 0}>
          <label>
            Hình thức
            <select
              value={kind}
              onChange={(event) => {
                setKind(event.target.value as ListingKind);
                setPrice("");
                setWanted("");
                setError("");
              }}
            >
              {Object.entries(listingKinds).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tên vật phẩm
            <input
              value={title}
              required={step === 0}
              minLength={5}
              maxLength={150}
              placeholder="Ví dụ: Giáo trình kinh tế vi mô"
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label>
            Danh mục
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categoryChoices.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>
          {kind !== "WANTED" && (
            <label>
              Tình trạng
              <select
                value={condition}
                onChange={(event) =>
                  setCondition(event.target.value as ItemCondition)
                }
              >
                {Object.entries(conditionLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {["SALE", "WANTED"].includes(kind) && (
            <label>
              Giá / ngân sách (VNĐ)
              <input
                type="number"
                min={1}
                max={1000000000}
                step="1"
                value={price}
                required={step === 0 && kind === "SALE"}
                onChange={(event) => setPrice(event.target.value)}
              />
            </label>
          )}
          {kind === "EXCHANGE" && (
            <label>
              Muốn đổi lấy
              <input
                value={wanted}
                required={step === 0}
                maxLength={200}
                onChange={(event) => setWanted(event.target.value)}
              />
            </label>
          )}
          {needsImage && <p className="meta">{photoRequirement}</p>}
        </fieldset>
        <fieldset hidden={step !== 1}>
          <div
            className="upload-zone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void readPhotos(event.dataTransfer.files);
            }}
          >
            <label>
              Ảnh thật của vật phẩm {needsImage && "*"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={busy}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  void readPhotos(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
            <small>Kéo thả hoặc chọn ảnh · Tối đa 5 ảnh · JPG, PNG, WebP</small>
          </div>
          <div className="upload-previews">
            {photos.map((photo, index) => (
              <div className="upload-preview" key={index}>
                <img src={photo} alt={`Ảnh ${index + 1}`} />
                <button
                  type="button"
                  onClick={() =>
                    setPhotos(
                      photos.filter((_, position) => position !== index),
                    )
                  }
                >
                  Xóa ảnh {index + 1}
                </button>
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos([
                        photo,
                        ...photos.filter((_, position) => position !== index),
                      ])
                    }
                  >
                    Làm ảnh bìa
                  </button>
                )}
              </div>
            ))}
          </div>
          <label>
            Mô tả
            <textarea
              value={body}
              rows={4}
              maxLength={1500}
              required={step === 1}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
        </fieldset>
        {step === 2 && (
          <section className="listing-preview">
            <h3>{title}</h3>
            <p>
              {listingKinds[kind]} · {category}
              {kind !== "WANTED" && ` · ${conditionLabels[condition]}`}
            </p>
            <p>
              {price
                ? `${Number(price).toLocaleString("vi-VN")}đ`
                : listingKinds[kind]}
            </p>
            {wanted && <p>Muốn đổi lấy {wanted}</p>}
            <p>{body}</p>
            <div className="upload-previews">
              {photos.map((photo, index) => (
                <img key={index} src={photo} alt={`Ảnh ${index + 1}`} />
              ))}
            </div>
            <BackendNotice />
          </section>
        )}
        <p className="field-error" role="alert">
          {error}
        </p>
        <div className="split-actions">
          {step > 0 && (
            <button
              type="button"
              className="pixel-btn secondary"
              onClick={() => setStep(step - 1)}
            >
              Quay lại
            </button>
          )}
          <button
            type="button"
            className="text-btn"
            onClick={reset}
            disabled={busy}
          >
            Xóa bản nháp
          </button>
          <button type="submit" className="pixel-btn" disabled={busy}>
            {busy ? "Đang đọc ảnh…" : step === 2 ? "Đăng vật phẩm" : "Tiếp tục"}
          </button>
        </div>
        {step < 2 && (
          <p className="meta">Bản nháp chỉ được giữ khi đang mở biểu mẫu.</p>
        )}
      </form>
    </>
  );
}
