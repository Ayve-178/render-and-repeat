/**
 * Brand logomark: a gradient tile with rising signal bars — a nod to the render
 * metrics the app is built around. Pure SVG so it stays crisp and adapts to the
 * theme via CSS variables on the gradient stops.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role="img"
      aria-label="Render and Repeat"
    >
      <defs>
        <linearGradient id="rr-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--accent-strong)" }} />
          <stop offset="1" style={{ stopColor: "var(--cyan)" }} />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#rr-grad)" />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8.5"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.2"
      />
      {/* Varied bar heights — a stat/bar-chart mark, not a signal meter. */}
      <g fill="#ffffff">
        <rect x="8" y="15" width="3.2" height="9" rx="1.1" />
        <rect x="13" y="9" width="3.2" height="15" rx="1.1" />
        <rect x="18" y="18" width="3.2" height="6" rx="1.1" />
        <rect x="22.8" y="12" width="3.2" height="12" rx="1.1" />
      </g>
    </svg>
  );
}
