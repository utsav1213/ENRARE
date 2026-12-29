import Image from "next/image";
import type { ReactNode } from "react";

export function LoginFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid lg:min-h-[680px] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image src="/placeholder/looks/portrait.webp" alt="" fill preload sizes="50vw" className="object-cover object-[50%_25%]" />
      </div>
      <div className="mx-auto w-full max-w-md self-center px-5 py-14">{children}</div>
    </div>
  );
}
