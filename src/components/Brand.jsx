import { Link } from "react-router-dom";
export function CupMark({ size = 47 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 54 54"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="var(--red)" strokeWidth="2.3" strokeLinecap="round">
        <path d="M17 15c-5-6 5-6 1-12" />
        <path d="M25 13c-3-5 5-6 2-11" />
        <path d="M32 16c-2-4 5-5 3-10" />
      </g>
      <path
        d="M7 21c0-2 32-2 32 0l-2 12c-1 8-7 12-15 12S9 39 8 32z"
        fill="currentColor"
      />
      <path
        d="M38 24c13-3 15 12-3 12"
        stroke="currentColor"
        strokeWidth="3.8"
      />
      <ellipse
        cx="23"
        cy="21"
        rx="15.1"
        ry="2.7"
        fill="var(--cream)"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M4 46c13 5 30 5 42-1M13 29c0 3 1 6 3 8"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M12 27c0 3 1 6 2 8"
        stroke="var(--cream)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Namma Cup home">
      <CupMark />
      <span>
        Namma Cup<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function CoffeeSeal() {
  const points = Array.from({ length: 120 }, (_, i) => {
    const a = (i * Math.PI) / 60,
      r = 47.6 + Math.cos(a * 20) * 1.6;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg
      className="coffee-seal"
      viewBox="0 0 100 100"
      aria-label="Freshly brewed, made with love"
      role="img"
    >
      <defs>
        <path
          id="seal-type"
          d="M50,50m-34,0a34,34 0 1,1 68,0a34,34 0 1,1 -68,0"
        />
      </defs>
      <polygon points={points} fill="var(--cream)" />
      <circle
        cx="50"
        cy="50"
        r="42.5"
        fill="none"
        stroke="var(--green)"
        strokeWidth="0.7"
      />
      <text
        fill="var(--green)"
        fontSize="8.6"
        fontWeight="700"
        letterSpacing="2.4"
      >
        <textPath href="#seal-type" textLength="211">
          FRESHLY BREWED · MADE WITH LOVE ·{" "}
        </textPath>
      </text>
      <g
        fill="none"
        stroke="var(--green)"
        strokeWidth="2.3"
        strokeLinecap="round"
        transform="rotate(-16 50 50)"
      >
        <ellipse cx="50" cy="50" rx="10" ry="16" fill="var(--green)" />
        <path d="M54 36c-9 6 1 17-8 28" stroke="var(--cream)" />
      </g>
      <g fill="var(--red)">
        <path d="m28 47 1.3 3.5L33 52l-3.7 1.4L28 57l-1.3-3.6L23 52l3.7-1.5z" />
        <path d="m73 43 1.2 3.2L77.5 47.5l-3.3 1.2L73 52l-1.2-3.3-3.3-1.2 3.3-1.3z" />
      </g>
    </svg>
  );
}
