"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { backendMessage, services } from "@/services/api";

export function PixelIcon({
  name,
  className = "icon",
}: {
  name: string;
  className?: string;
}) {
  return <img src={`/assets/${name}.png`} className={className} alt="" />;
}

export function PageHead({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  const path = usePathname();
  const pixel =
    ["/marketplace", "/marketplace/new", "/matching"].includes(path) ||
    /^\/(groups|messages)(\/|$)/.test(path);
  return (
    <div className={pixel ? "page-head pixel-page-head" : "page-head"}>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const stateIcons: Readonly<Record<string, string>> = {
  posts: "books",
  trade: "swap",
  saved: "heart",
  own: "bag",
  admin: "calc",
};

export function PixelArt({
  kind,
  mini = false,
}: {
  kind: string;
  mini?: boolean;
}) {
  const icon = stateIcons[kind] ?? kind;
  return (
    <span
      className={`pixel-state-art art-${kind}${mini ? " mini" : ""}`}
      aria-hidden="true"
    >
      <span className="pixel-state-tile" />
      <PixelIcon name={icon} className="" />
      <i />
      <b />
    </span>
  );
}

export function EmptyState({
  title = "Chưa có dữ liệu",
  kind = "search",
  className = "",
  children,
}: {
  title?: string;
  kind?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`empty ${className}`}>
      <PixelArt kind={kind} />
      <h3>{title}</h3>
      <p>Chưa kết nối backend để tải dữ liệu.</p>
      {children}
    </div>
  );
}

export function BackendNotice({
  message = backendMessage,
}: {
  message?: string;
}) {
  return (
    <p className="notice" role="status">
      {message}
    </p>
  );
}

export function ApiButton({
  children,
  operation,
  className = "pixel-btn",
}: {
  children: ReactNode;
  operation: string;
  className?: string;
}) {
  const [message, setMessage] = useState("");
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          const result = services.mutation(operation);
          if (result.status === "unavailable") setMessage(result.error.message);
        }}
      >
        {children}
      </button>
      {message && <BackendNotice message={message} />}
    </>
  );
}

export function Modal({
  title,
  children,
  onClose,
  className,
  adminSection,
}: {
  title: string;
  adminSection?: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    const trigger = document.activeElement;
    node?.showModal();
    node
      ?.querySelector<HTMLElement>("[data-initial-focus]")
      ?.focus({ preventScroll: true });
    return () => {
      if (node?.open) node.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className={adminSection ? "ac-drawer" : className}
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        // React bubbles cancel from nested dialogs, such as the profile lightbox.
        event.stopPropagation();
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
    >
      <div className={adminSection ? "ac-drawer-head" : "dialog-head"}>
        {adminSection ? (
          <div>
            <small>{adminSection}</small>
            <h2>{title}</h2>
          </div>
        ) : (
          <h2 tabIndex={-1} autoFocus>
            {title}
          </h2>
        )}
        <button
          type="button"
          className={adminSection ? "ac-btn ac-icon-btn" : "dialog-close"}
          aria-label="Đóng"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      {adminSection ? (
        <div className="ac-drawer-body">{children}</div>
      ) : (
        children
      )}
    </dialog>
  );
}

export function PendingDetail({
  title,
  id,
  children,
}: {
  title: string;
  id: string;
  children?: ReactNode;
}) {
  return (
    <>
      <PageHead title={title} />
      <BackendNotice />
      <div className="panel">
        <EmptyState title="Dữ liệu chưa khả dụng" />
        {children}
        <small>Mã tham chiếu {id}</small>
      </div>
    </>
  );
}
