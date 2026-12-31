"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Modal } from "./ui";

export function FormRoute({
  title,
  parent,
  background,
  children,
}: {
  title: string;
  parent: string;
  background: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <>
      {background}
      <Modal
        title={title}
        className="route-dialog"
        onClose={() => router.replace(parent, { scroll: false })}
      >
        {children}
      </Modal>
    </>
  );
}
