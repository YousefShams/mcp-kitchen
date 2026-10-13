/** Line icons for the side tabs. Stroke uses currentColor so the tab sets the color. */

const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

export function BookIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z" />
      <path d="M8 8h6" />
    </svg>
  );
}

export function BracesIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M9 4c-2 0-2 1-2 3v3c0 1-1 2-2 2 1 0 2 1 2 2v3c0 2 0 3 2 3" />
      <path d="M15 4c2 0 2 1 2 3v3c0 1 1 2 2 2-1 0-2 1-2 2v3c0 2 0 3-2 3" />
    </svg>
  );
}

export function RestartIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v5h-5" />
    </svg>
  );
}

export function MusicOnIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M11 5v14l9-4V9l-9-4z" />
      <path d="M5 10v4" />
      <path d="M8 9v6" />
    </svg>
  );
}

export function MusicOffIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M11 5v14l9-4V9l-9-4z" />
      <path d="M4 4l16 16" />
    </svg>
  );
}
