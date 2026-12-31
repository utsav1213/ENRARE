"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { ChosenDesign } from "@/lib/designs";
import { loginCustomer, logoutCustomer } from "@/server/auth";
import { deleteSaved, saveCatalogue } from "@/server/saved";
import { submitSelection, type SubmitResult } from "@/server/submissions";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

export type LoginState = { error: string; login: string } | null;

export async function loginAction(_previous: LoginState, form: FormData): Promise<LoginState> {
  const login = text(form, "login").slice(0, 30);
  const error = await loginCustomer(login, text(form, "password").trim());
  if (error) return { error, login };
  redirect("/catalogue");
}

export async function logoutAction() {
  await logoutCustomer();
  redirect("/login");
}

export async function submitSelectionAction(chosen: ChosenDesign[], savedId: string | null): Promise<SubmitResult> {
  return submitSelection(chosen, savedId);
}

export async function saveCatalogueAction(chosen: ChosenDesign[], savedId: string | null) {
  return saveCatalogue(chosen, savedId);
}

export async function deleteSavedAction(id: string) {
  const problem = await deleteSaved(id);
  if (!problem) refresh();
  return problem;
}
