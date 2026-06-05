type IconProps = {
  name: string;
  size?: number | string;
  className?: string;
};

const icons: Record<string, string> = {
  home: `
    <path d="M3 10.75 12 3l9 7.75" />
    <path d="M5.5 9.5V21h13V9.5" />
    <path d="M10 21v-6h4v6" />
  `,
  cloud: `
    <path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.2A4 4 0 1 1 17 18Z" />
  `,
  puzzle: `
    <path d="M10 4H6a2 2 0 0 0-2 2v4h3a2 2 0 1 1 0 4H4v4a2 2 0 0 0 2 2h4v-3a2 2 0 1 1 4 0v3h4a2 2 0 0 0 2-2v-4h-3a2 2 0 1 1 0-4h3V6a2 2 0 0 0-2-2h-4v3a2 2 0 1 1-4 0Z" />
  `,
  workflow: `
    <circle cx="6" cy="6" r="2.25" />
    <circle cx="18" cy="6" r="2.25" />
    <circle cx="6" cy="18" r="2.25" />
    <circle cx="18" cy="18" r="2.25" />
    <path d="M8.3 6h7.4M6 8.3v7.4M18 8.3v7.4M8.3 18h7.4" />
  `,
  calendar: `
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M8 3v4M16 3v4M4 10h16" />
  `,
  user: `
    <path d="M20 21a8 8 0 0 0-16 0" />
    <circle cx="12" cy="8" r="4" />
  `,
  search: `
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  `,
  moon: `
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.75 6.75 0 0 0 20 14.5Z" />
  `,
  sun: `
    <circle cx="12" cy="12" r="4.25" />
    <path d="M12 2.5v2.25M12 19.25v2.25M21.5 12h-2.25M4.75 12H2.5M18.72 5.28l-1.59 1.59M6.87 17.13l-1.59 1.59M18.72 18.72l-1.59-1.59M6.87 6.87 5.28 5.28" />
  `,
  arrowRight: `
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  `,
  file: `
    <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.41Z" />
    <path d="M14 3.5V8h4" />
  `,
  folder: `
    <path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h4l2 2h6A2.5 2.5 0 0 1 20.5 9.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5Z" />
  `,
  eye: `
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  `,
  share: `
    <path d="M15 8 21 3v6" />
    <path d="M21 3l-8 8" />
    <path d="M19 13v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h5" />
  `,
  grid: `
    <rect x="4" y="4" width="6" height="6" rx="1.5" />
    <rect x="14" y="4" width="6" height="6" rx="1.5" />
    <rect x="4" y="14" width="6" height="6" rx="1.5" />
    <rect x="14" y="14" width="6" height="6" rx="1.5" />
  `,
  flame: `
    <path d="M12 3c1 3-1.5 4.5-.8 7 .35 1.25 1.6 2 2.8 2 1.7 0 3-1.3 3-3 0-3-2-4.5-2-7 3 1.5 6 5 6 9a9 9 0 1 1-18 0c0-2.8 1.4-5.1 3.4-6.8-.15 2.8 1.1 4.3 2.6 4.3 1.5 0 2.65-1.1 2.65-2.5C11.65 4.95 11.2 4.1 12 3Z" />
  `,
  book: `
    <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5Z" />
    <path d="M5 5.5V20.5A2.5 2.5 0 0 1 7.5 18H19" />
  `,
  clock: `
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3.5 2" />
  `,
  github: `
    <path d="M9 19c-4 1.2-4-2-6-2" />
    <path d="M15 22v-3.6c0-1 .1-1.5-.4-2.2 3.3-.35 6.9-1.6 6.9-7.2A5.6 5.6 0 0 0 20 5.2 5.2 5.2 0 0 0 19.9 2S18.8 1.7 16 3.6A13 13 0 0 0 8 3.6C5.2 1.7 4.1 2 4.1 2A5.2 5.2 0 0 0 4 5.2 5.6 5.6 0 0 0 2.5 9c0 5.6 3.6 6.85 6.9 7.2-.5.7-.5 1.3-.4 2.2V22" />
  `,
  message: `
    <path d="M7 18.5H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5h16A1.5 1.5 0 0 1 21.5 7v10a1.5 1.5 0 0 1-1.5 1.5h-9l-4 3Z" />
  `,
  mail: `
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4.5 7 7.5 6 7.5-6" />
  `,
  rss: `
    <path d="M5 19a2 2 0 1 0 0 .01Z" />
    <path d="M4.5 11.5A8 8 0 0 1 12.5 19.5" />
    <path d="M4.5 4.5A15 15 0 0 1 19.5 19.5" />
  `,
  compass: `
    <circle cx="12" cy="12" r="8.5" />
    <path d="m15.5 8.5-2.3 6.7-6.7 2.3 2.3-6.7Z" />
  `,
  target: `
    <circle cx="12" cy="12" r="7.5" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3" />
  `,
  refresh: `
    <path d="M3 12a9 9 0 0 1 15.36-6.36L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15.36 6.36L3 16" />
    <path d="M3 21v-5h5" />
  `,
  spark: `
    <path d="m12 3 1.7 4.8L18.5 9l-4.8 1.2L12 15l-1.7-4.8L5.5 9l4.8-1.2Z" />
    <path d="m18 14 .9 2.6L21.5 17l-2.6.6L18 20l-.9-2.4-2.6-.6 2.6-.4Z" />
  `,
  shareNodes: `
    <circle cx="6" cy="12" r="2.25" />
    <circle cx="17.5" cy="6.5" r="2.25" />
    <circle cx="17.5" cy="17.5" r="2.25" />
    <path d="M8.05 11.05 15.45 7.45M8.05 12.95l7.4 3.6" />
  `,
  chat: `
    <path d="M12 20.5c4.7 0 8.5-3.1 8.5-7S16.7 6.5 12 6.5 3.5 9.6 3.5 13.5c0 1.8.8 3.4 2.2 4.6l-.7 3.4 3.6-1.7c1 .45 2.15.7 3.4.7Z" />
  `,
  messages: `
    <path d="M8.5 18.5H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1.5" />
    <path d="M8.5 18.5 5 21v-2.5" />
    <path d="M13 11.5h6a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2h-3l-3 2v-2h0a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2Z" />
  `,
  kube: `
    <circle cx="12" cy="12" r="2.8" />
    <path d="M12 3.5v5.7M12 14.8v5.7M4.64 7.75l4.95 2.85M14.41 13.4l4.95 2.85M4.64 16.25l4.95-2.85M14.41 10.6l4.95-2.85" />
    <path d="M7.1 5.05 12 2.5l4.9 2.55v5.45L12 13l-4.9-2.5Z" />
  `,
};

export default function Icon({name, size = 18, className}: IconProps): JSX.Element {
  const content = icons[name] ?? icons.home;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{__html: content}}
    />
  );
}
