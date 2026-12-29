"use server";

import { redirect } from "next/navigation";
import { loginCustomer, logoutCustomer } from "@/server/auth";
import { submitSelection, type SubmitResult } from "@/server/submissions";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

export type LoginState = { error: string; mobile: string } | null;

export async function loginAction(_previous: LoginState, form: FormData): Promise<LoginState> {
  const mobile = text(form, "mobile").slice(0, 30);
  const error = await loginCustomer(mobile, text(form, "password").trim());
  if (error) return { error, mobile };
  redirect("/catalogue");
}

export async function logoutAction() {
  await logoutCustomer();
  redirect("/login");
}

export async function submitSelectionAction(ids: string[]): Promise<SubmitResult> {
  return submitSelection(ids);
}
