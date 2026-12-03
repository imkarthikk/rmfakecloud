// Dropbox-style folder glyph. Colors come from tokens (--folder, --folder-dark) so dark mode follows.
export default function FolderIcon({ size = 40, shared = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false" style={{ flex: 'none', display: 'block' }}>
      <path d="M4 10a2 2 0 0 1 2-2h9.17a2 2 0 0 1 1.42.59l2.24 2.24a2 2 0 0 0 1.41.58H34a2 2 0 0 1 2 2V31H4V10Z"
        fill="color-mix(in srgb, var(--folder) 82%, var(--folder-dark))" />
      <rect x="4" y="14" width="32" height="19" rx="2" fill="var(--folder)" />
      {shared && (
        <g fill="var(--folder-dark)">
          <circle cx="17.5" cy="21" r="2.6" />
          <path d="M12.2 29.5a5.3 5.3 0 0 1 10.6 0Z" />
          <circle cx="24.2" cy="21.6" r="2.2" />
          <path d="M23.9 25.2a4.6 4.6 0 0 1 4.9 4.3h-4.6a6.6 6.6 0 0 0-1.9-4Z" />
        </g>
      )}
    </svg>
  );
}
