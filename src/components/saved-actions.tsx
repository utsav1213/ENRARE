"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteSavedAction } from "@/app/actions";
import { savedKey, useSelection } from "@/lib/selection-store";
import { DeleteDialog, Dialog, outlineButton } from "./admin-ui";

/** Puts a saved catalogue back into the selection, or deletes it. */
export function SavedActions({ customerId, savedId, designIds }: { customerId: string; savedId: string; designIds: string[] }) {
  const router = useRouter();
  const selection = useSelection(customerId);
  const editing = useSelection(savedKey(customerId));
  const [asking, setAsking] = useState<"replace" | "delete" | null>(null);

  const open = () => {
    selection.save(designIds);
    editing.save([savedId]);
    router.push("/catalogue");
  };
  const unsaved = selection.ids.length > 0 && editing.ids[0] !== savedId;

  return (
    <div className="grid grid-cols-2 gap-3 border-t border-line py-4 sm:flex">
      <button type="button" disabled={designIds.length === 0} onClick={() => (unsaved ? setAsking("replace") : open())} className="btn-dark px-4 disabled:opacity-60">Continue</button>
      <button type="button" onClick={() => setAsking("delete")} className={outlineButton}>Delete</button>
      {asking === "replace" && (
        <Dialog title="Replace your selection?" busy={false} onClose={() => setAsking(null)}>
          <p className="mb-6 font-light">You have {selection.ids.length} {selection.ids.length === 1 ? "design" : "designs"} selected now. Opening this saved catalogue takes their place. To keep them, save them first.</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setAsking(null)} className={outlineButton}>Cancel</button>
            <button type="button" onClick={open} className="btn-dark px-4">Replace</button>
          </div>
        </Dialog>
      )}
      {asking === "delete" && (
        <DeleteDialog
          title="Delete this saved catalogue?"
          text="It will be removed for good. Catalogues you already submitted are kept."
          work={async () => {
            const problem = await deleteSavedAction(savedId);
            if (!problem && editing.ids[0] === savedId) editing.save([]);
            return problem;
          }}
          onClose={() => setAsking(null)}
        />
      )}
    </div>
  );
}
