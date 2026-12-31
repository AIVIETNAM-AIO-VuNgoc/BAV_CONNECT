export default function Loading() {
  return (
    <div
      className="wrap pixel-skeleton sk-market"
      role="status"
      aria-label="Đang tải"
    >
      <span className="sr-only-v50">Đang tải…</span>
      {[0, 1, 2].map((index) => (
        <div className="sk-peg-card" key={index}>
          <i className="sk-pin" />
          <div className="sk-paper">
            <span />
            <b />
            <b />
            <b />
          </div>
        </div>
      ))}
    </div>
  );
}
