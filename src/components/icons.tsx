import type { ReactNode } from "react";

const paths = {
  search: <><circle cx="10" cy="10" r="6.5" /><path d="m15 15 6 6" /></>,
  user: <><circle cx="12" cy="8" r="4.500" /><path d="M3.500 21c.6-4.500 4-7 8.500-7s7.900 2.500 8.500 7" /></>,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  left: <path d="m15 4-8 8 8 8" />,
  right: <path d="m9 4 8 8-8 8" />,
  down: <path d="m4 8.500 8 7 8-7" />,
  play: <path d="M7 4.500v15l12-7.500Z" />,
  pause: <path d="M8 5v14M16 5v14" />,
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
