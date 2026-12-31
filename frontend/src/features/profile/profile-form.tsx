"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent,
} from "react";
import { BackendNotice, Modal } from "@/components/ui";
import { backendMessage } from "@/services/api";
import { avatarPresets } from "./profile-screen";

type ImagePosition = { x: number; y: number };
function PositionPreview({
  src,
  alt,
  className,
  position,
  onChange,
  onOpen,
}: {
  src: string;
  alt: string;
  className?: string;
  position: ImagePosition;
  onChange: (value: ImagePosition) => void;
  onOpen: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{
    id: number;
    startX: number;
    startY: number;
    origin: ImagePosition;
    dx: number;
    dy: number;
  } | null>(null);
  const moved = useRef(false);
  function begin(e: PointerEvent<HTMLButtonElement>) {
    moved.current = false;
    const img = image.current;
    if (e.button !== 0 || !img?.naturalWidth || !img.naturalHeight) return;
    const scale = Math.max(
      img.clientWidth / img.naturalWidth,
      img.clientHeight / img.naturalHeight,
    );
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origin: position,
      dx: img.naturalWidth * scale - img.clientWidth,
      dy: img.naturalHeight * scale - img.clientHeight,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const x = e.clientX - start.startX,
      y = e.clientY - start.startY;
    if (!moved.current && Math.hypot(x, y) < 3) return;
    moved.current = true;
    const coordinate = (value: number, delta: number, overflow: number) =>
      overflow > 1
        ? Math.max(0, Math.min(100, value - (delta * 100) / overflow))
        : value;
    onChange({
      x: coordinate(start.origin.x, x, start.dx),
      y: coordinate(start.origin.y, y, start.dy),
    });
  }
  return (
    <button
      type="button"
      className={className}
      aria-label={alt}
      onPointerDown={begin}
      onPointerMove={move}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onClick={(e) => {
        if (!moved.current || e.detail === 0) onOpen();
      }}
    >
      <img
        ref={image}
        draggable={false}
        src={src}
        alt={alt}
        style={{ objectPosition: `${position.x}% ${position.y}%` }}
      />
    </button>
  );
}

function CropControls({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ImagePosition;
  onChange: (position: ImagePosition) => void;
}) {
  return (
    <div className="profile-position-controls">
      <p className="meta">Kéo ảnh để căn vị trí hoặc dùng thanh trượt.</p>
      <div className="profile-position-sliders">
        <label>
          Ngang
          <input
            type="range"
            min="0"
            max="100"
            aria-label={`Căn ngang ${label}`}
            value={Math.round(value.x)}
            onChange={(event) =>
              onChange({ ...value, x: Number(event.target.value) })
            }
          />
        </label>
        <label>
          Dọc
          <input
            type="range"
            min="0"
            max="100"
            aria-label={`Căn dọc ${label}`}
            value={Math.round(value.y)}
            onChange={(event) =>
              onChange({ ...value, y: Number(event.target.value) })
            }
          />
        </label>
      </div>
      <button
        className="text-btn profile-center-image"
        type="button"
        onClick={() => onChange({ x: 50, y: 50 })}
      >
        Căn giữa ảnh
      </button>
    </div>
  );
}

const center = { x: 50, y: 50 };

function usePreviewImage() {
  const [src, setSrc] = useState("");
  const [position, setPosition] = useState(center);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );

  function reset() {
    setSrc("");
    setPosition(center);
    setError("");
  }
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setError("Chọn ảnh JPG, PNG hoặc WebP tối đa 10 MB.");
      return;
    }
    setSrc(URL.createObjectURL(file));
    setPosition(center);
    setError("");
  }
  return { src, position, setPosition, error, choose, reset };
}

export function ProfileForm() {
  const [preset, setPreset] = useState(1);
  const avatar = usePreviewImage();
  const cover = usePreviewImage();
  const [zoom, setZoom] = useState("");
  const [message, setMessage] = useState("");
  const avatarSource = avatar.src || `/assets/avatars/pixel-${preset}.png`;
  function selectPreset(index: number) {
    avatar.reset();
    setPreset(index);
  }
  return (
    <>
      <form
        id="profile-form"
        className="profile-edit-form"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(backendMessage);
        }}
      >
        <p className="meta">
          API chưa kết nối. Ảnh và thông tin chỉ hiển thị trong bản xem trước.
        </p>
        <section className="profile-cover-editor">
          <label htmlFor="profile-cover-file">Ảnh bìa</label>
          <div
            id="profile-cover-preview"
            className="profile-cover-preview social-cover cover-editor-preview"
            aria-label="Xem trước ảnh bìa"
          >
            {cover.src && (
              <PositionPreview
                src={cover.src}
                alt="Xem ảnh bìa đầy đủ"
                className="position-active"
                position={cover.position}
                onChange={cover.setPosition}
                onOpen={() => setZoom(cover.src)}
              />
            )}
          </div>
          {cover.src && (
            <CropControls
              label="ảnh bìa"
              value={cover.position}
              onChange={cover.setPosition}
            />
          )}
          <div className="cover-editor-actions">
            <input
              id="profile-cover-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={cover.choose}
            />
            <button className="text-btn" type="button" onClick={cover.reset}>
              Dùng ảnh bìa mặc định
            </button>
          </div>
          <small className="meta">
            JPG, PNG, WebP · Tối đa 10 MB. Ảnh ngang hiển thị đẹp nhất.
          </small>
          {cover.error && (
            <p role="alert" className="field-error">
              {cover.error}
            </p>
          )}
        </section>
        <div className="avatar-editor">
          <button
            type="button"
            id="avatar-preview"
            className="profile-avatar-preview"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setZoom(avatarSource);
            }}
            aria-label="Xem ảnh đại diện đầy đủ"
          >
            <img
              src={avatarSource}
              className={`person-avatar ${avatar.src ? "avatar-photo" : "avatar-pixel"}`}
              alt=""
              style={{
                objectPosition: `${avatar.position.x}% ${avatar.position.y}%`,
              }}
            />
          </button>
          <div>
            <b>Ảnh đại diện</b>
            <small className="meta">
              Chọn nhân vật pixel hoặc tải ảnh của bạn.
            </small>
            <label
              className="avatar-upload-label"
              htmlFor="profile-avatar-file"
            >
              Tải ảnh riêng
            </label>
            <input
              id="profile-avatar-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={avatar.choose}
            />
          </div>
        </div>
        {avatar.error && (
          <p role="alert" className="field-error">
            {avatar.error}
          </p>
        )}
        {avatar.src && (
          <div className="avatar-crop-section">
            <PositionPreview
              src={avatar.src}
              alt="Căn ảnh đại diện"
              className="avatar-crop-frame position-active"
              position={avatar.position}
              onChange={avatar.setPosition}
              onOpen={() => setZoom(avatar.src)}
            />
            <CropControls
              label="ảnh đại diện"
              value={avatar.position}
              onChange={avatar.setPosition}
            />
          </div>
        )}
        <div
          className="avatar-presets"
          role="group"
          aria-label="Nhân vật pixel"
        >
          {avatarPresets.map((label, index) => (
            <button
              className="avatar-choice"
              type="button"
              key={label}
              aria-pressed={!avatar.src && preset === index + 1}
              data-preset={index + 1}
              onClick={() => selectPreset(index + 1)}
            >
              <img src={`/assets/avatars/pixel-${index + 1}.png`} alt="" />
              <small>{label}</small>
            </button>
          ))}
        </div>
        <button
          className="text-btn avatar-reset"
          type="button"
          onClick={() => selectPreset(1)}
        >
          Dùng avatar mặc định
        </button>
        <label>
          Tên hiển thị
          <input name="display_name" maxLength={70} required />
        </label>
        <label>
          Email công khai
          <input name="public_email" type="email" maxLength={254} />
        </label>
        <label>
          Mã sinh viên
          <input name="student_code" maxLength={24} />
        </label>
        <label>
          Khoa
          <input name="faculty" maxLength={100} />
        </label>
        <label>
          Ngành (công khai)
          <input
            name="major"
            maxLength={100}
            placeholder="Ví dụ: Công nghệ thông tin"
          />
        </label>
        <label>
          Khóa
          <input name="cohort" maxLength={20} />
        </label>
        <label>
          Giới thiệu
          <textarea name="bio" rows={3} maxLength={280} />
        </label>
        {message && <BackendNotice message={message} />}
        <button className="pixel-btn full" type="submit">
          Lưu thay đổi
        </button>
      </form>
      {zoom && (
        <Modal
          title="Xem ảnh đầy đủ"
          className="profile-image-dialog"
          onClose={() => setZoom("")}
        >
          <div className="profile-image-view">
            <img
              className={`profile-lightbox-image ${zoom.startsWith("/assets/avatars/") ? "avatar-pixel" : ""}`}
              src={zoom}
              alt="Ảnh đầy đủ"
            />
          </div>
        </Modal>
      )}
    </>
  );
}
