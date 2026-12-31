export function PasswordEye({ durationMs }: { durationMs: number }) {
  return (
    <svg
      className="password-eye"
      style={{ animationDuration: `${durationMs}ms` }}
      width="22"
      height="22"
      viewBox="0 0 22 22"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <g className="password-eye-shape">
        <path
          fill="currentColor"
          d="M8 5h6v1h2v1h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v1h-2v1H8v-1H6v-1H4v-1H3v-1H2v-1H1v-2h1V9h1V8h1V7h2V6h2z"
        />
        <path
          fill="white"
          d="M8 6h6v1h2v1h2v1h1v1h1v2h-1v1h-1v1h-2v1h-2v1H8v-1H6v-1H4v-1H3v-1H2v-2h1V9h1V8h2V7h2z"
        />
        <path
          fill="#d6c9ff"
          d="M5 13h2v1h2v1h4v-1h2v-1h2v1h-1v1h-2v1H8v-1H6v-1H5z"
        />
        <path
          fill="#592bd1"
          d="M9 7h4v1h1v1h1v4h-1v1h-1v1H9v-1H8v-1H7V9h1V8h1z"
        />
        <path fill="#817bff" d="M9 7h4v1h1v1h1v2H7V9h1V8h1z" />
        <path fill="#15213f" d="M10 9h2v1h1v2h-1v1h-2v-1H9v-2h1z" />
        <path fill="white" d="M9 8h2v2H9z" />
      </g>
      <g className="password-eye-slash" strokeLinecap="square">
        <path d="M5 5l12 12" stroke="white" strokeWidth="3.5" />
        <path d="M5 5l12 12" stroke="var(--eye-slash)" strokeWidth="2" />
      </g>
    </svg>
  );
}
