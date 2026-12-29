"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions";

const inputClass = "mt-1.5 w-full border border-ink/40 px-4 py-3 outline-none focus:border-ink";

/** Customers cannot sign up: the admin creates every account. */
export function LoginForm({ mobile, welcome }: { mobile?: string; welcome?: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <h1 className="text-[30px] leading-tight tracking-normal lg:text-[38px]">Private Catalogue</h1>
      <p className="mb-8 mt-2 font-light text-muted">
        {welcome && <span className="block font-normal text-ink">{welcome}</span>}
        Log in with the details we sent you on WhatsApp.
      </p>

      <form action={action} className="space-y-5">
        <label className="block">
          Mobile number
          <input required type="tel" name="mobile" autoComplete="username" maxLength={30} defaultValue={state?.mobile ?? mobile} className={inputClass} />
        </label>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="password">Password</label>
            <button type="button" aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)} className="text-sm underline underline-offset-4">
              {showPassword ? "Hide" : "Show"} password
            </button>
          </div>
          <input required id="password" type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" maxLength={200} className={inputClass} />
        </div>
        <button type="submit" disabled={pending} className="btn-dark w-full disabled:opacity-60">{pending ? "Opening…" : "Open catalogue"}</button>
        <p role="alert" className={state && !pending ? "bg-tile p-4 font-light" : "sr-only"}>{!pending && state?.error}</p>
      </form>

      <p className="mt-6 border-t border-line pt-6 text-center font-light">
        Access is by invitation only.{" "}
        <Link href="/info/contact" className="underline underline-offset-4">Contact us</Link>
      </p>
      <p className="mt-2 text-center">
        <Link href="/admin/login" className="inline-block p-3 underline underline-offset-4">Admin login</Link>
      </p>
    </>
  );
}
