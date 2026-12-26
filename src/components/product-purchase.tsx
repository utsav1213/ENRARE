"use client";

import Link from "next/link";
import { useState } from "react";
import { addToBag } from "@/lib/shop-store";
import type { SavedProduct } from "@/lib/types";

export function ProductPurchase({ item, sizes }: { item: SavedProduct; sizes: string[] }) {
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const needsSize = sizes.length > 0 && size === null;

  return (
    <div className="mt-6">
      {sizes.length > 0 && (
        <label className="mb-4 flex items-center justify-between border border-ink/60 px-4 py-2.5">
          <span>Size</span>
          <select value={size ?? ""} onChange={(e) => { setSize(e.target.value || null); setAdded(false); }} className="bg-white font-light">
            <option value="">Select a size</option>
            {sizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      )}
      <button type="button" disabled={needsSize} onClick={() => { addToBag(item, size); setAdded(true); }} className="btn-dark w-full disabled:cursor-not-allowed disabled:bg-ink/50">
        {needsSize ? "Select a size" : "Add to bag"}
      </button>
      <p role="status" className="mt-3 min-h-6">
        {added && <>Added to your bag. <Link href="/bag" className="underline underline-offset-4">View bag</Link></>}
      </p>
    </div>
  );
}
