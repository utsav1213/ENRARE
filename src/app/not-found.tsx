import Link from "next/link";
import { SiteFrame } from "@/components/site-frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <div className="px-4 py-24 text-center lg:py-36">
        <h1 className="text-[30px] tracking-normal lg:text-[38px]">Page not found</h1>
        <p className="mb-10 mt-6 text-lg font-light">We couldn’t find the page you were looking for.</p>
        <Link href="/" className="btn-dark">Back to home</Link>
      </div>
    </SiteFrame>
  );
}
