"use client";

import { StatusScreen } from "@/components/status-screen";
export default function ErrorBoundary({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="wrap">
      <StatusScreen code="500" onRetry={reset} />
    </main>
  );
}
