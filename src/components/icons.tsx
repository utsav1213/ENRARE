import type { ReactNode } from "react";

const paths = {
  search: <><circle cx="10" cy="10" r="6.5" /><path d="m15 15 6 6" /></>,
  pin: <><path d="M12 22s7-7.6 7-12.5a7 7 0 1 0-14 0C5 14.400 12 22 12 22Z" /><circle cx="12" cy="9.500" r="2.800" /></>,
  bell: <><path d="M3 20h18M4 16.500a8 8 0 0 1 16 0ZM12 8.500V6M10 6h4" /></>,
  heart: <path d="M12 20S3.500 14.500 3.500 8.800A4.500 4.500 0 0 1 12 6.800a4.500 4.500 0 0 1 8.500 2C20.500 14.500 12 20 12 20Z" />,
  user: <><circle cx="12" cy="8" r="4.500" /><path d="M3.500 21c.6-4.500 4-7 8.500-7s7.900 2.500 8.500 7" /></>,
  bag: <path d="M4.500 8h15v13h-15ZM8.500 8V6a3.500 3.500 0 0 1 7 0v2" />,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  left: <path d="m15 4-8 8 8 8" />,
  right: <path d="m9 4 8 8-8 8" />,
  down: <path d="m4 8.500 8 7 8-7" />,
  expand: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  play: <path d="M7 4.500v15l12-7.500Z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  chat: <path d="M12 3.500a8.500 8.500 0 1 1-4.500 15.700L3.500 20.500v-8.500A8.500 8.500 0 0 1 12 3.500ZM9 10.500h6M9 13.500h6" />,
  facebook: <><circle cx="12" cy="12" r="9.500" /><path d="M12 21v-10.500c0-2 1-3 3.200-3M9 12.500h5.500" /></>,
  pinterest: <path d="m9.500 21 3-12M8 13.500C5.500 9.500 8 4 13 4c4 0 6 2.800 5.500 6-.6 4-3.200 6-5.500 5.500-1.200-.2-2-1-2.200-2" />,
  tiktok: <path d="M13.500 3v12.500a4 4 0 1 1-4-4M13.500 3c.3 3 2.200 5 5.500 5.300" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="4.500" /><circle cx="12" cy="12" r="4.200" /><path d="M17 7h.01" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {paths[name]}
    </svg>
  );
}
