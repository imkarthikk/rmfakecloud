// Empty-state illustrations: flat, two-tone blue with an ink outline. 96px, token-driven.
const svg = { width: 96, height: 96, viewBox: "0 0 96 96", fill: "none", "aria-hidden": true, focusable: false };
const line = { stroke: "var(--ink)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

export function EmptyFolderIllustration() {
  return (
    <svg {...svg}>
      <path d="M14 30a4 4 0 0 1 4-4h20l6 6h34a4 4 0 0 1 4 4v38H14V30Z" fill="color-mix(in srgb, var(--folder) 82%, var(--folder-dark))" {...line} />
      <path d="M10 44a4 4 0 0 1 4-4h68a4 4 0 0 1 4 4l-4 30a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4l-4-30Z" fill="var(--folder)" {...line} />
    </svg>
  );
}

export function UploadIllustration() {
  return (
    <svg {...svg}>
      <path d="M24 14h32l16 16v48a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z" fill="var(--surface)" {...line} />
      <path d="M56 14v12a4 4 0 0 0 4 4h12" fill="var(--folder)" {...line} />
      <circle cx="46" cy="56" r="14" fill="var(--folder)" {...line} />
      <path d="M46 63V49m-6 6 6-6 6 6" {...line} />
    </svg>
  );
}

export function NothingFoundIllustration() {
  return (
    <svg {...svg}>
      <path d="M18 20h30l12 12v42a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z" fill="var(--surface)" {...line} />
      <path d="M48 20v8a4 4 0 0 0 4 4h8" {...line} />
      <path d="M22 44h20M22 52h14" {...line} opacity=".35" />
      <circle cx="56" cy="58" r="14" fill="var(--folder)" {...line} />
      <path d="M66 68l12 12" {...line} strokeWidth="4" />
    </svg>
  );
}
