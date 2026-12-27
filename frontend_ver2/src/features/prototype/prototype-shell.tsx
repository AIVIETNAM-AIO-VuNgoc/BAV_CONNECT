"use client";

import { useEffect, useState } from "react";

/**
 * Transitional boundary: the original V35 runtime owns the DOM inside #app, #toast,
 * and #dialog. Keep these three IDs and mount only once. Never import the runtime
 * at module scope; it reads window/document/localStorage immediately.
 */
export function PrototypeShell() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void import("./runtime/app.js").catch((error: unknown) => {
      console.error("BAV Connect demo could not initialize", error);
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div id="app" />
      <div id="toast" role="status" />
      <dialog id="dialog" />
      <noscript>BAV Connect cần JavaScript để chạy bản trải nghiệm.</noscript>
      {failed && (
        <div role="alert" className="mx-auto max-w-lg p-6 text-center">
          Không thể tải bản trải nghiệm. Hãy tải lại trang.
        </div>
      )}
    </>
  );
}
