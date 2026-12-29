"use client";

import { useActionState } from "react";
import { adminLoginAction } from "@/app/admin-actions";

const inputClass = "mt-1.5 w-full border border-ink/40 px-4 py-3 outline-none focus:border-ink";

export function AdminLoginForm() {
  const [error, action, pending] = useActionState(adminLoginAction, null);
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        Username
        <input required name="username" autoComplete="username" autoCapitalize="none" maxLength={200} className={inputClass} />
      </label>
      <label className="block">
        Password
        <input required type="password" name="password" autoComplete="current-password" maxLength={200} className={inputClass} />
      </label>
      <button type="submit" disabled={pending} className="btn-dark w-full disabled:opacity-60">{pending ? "Logging in…" : "Log in"}</button>
      <p role="alert" className={error && !pending ? "bg-tile p-4 font-light" : "sr-only"}>{!pending && error}</p>
    </form>
  );
}
