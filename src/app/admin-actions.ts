"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as catalogue from "@/server/admin-catalogue";
import { loginAdmin, logoutAdmin } from "@/server/auth";

/** Every catalogue function checks for the admin itself. */
async function thenRefresh(work: Promise<string | null>) {
  const error = await work;
  if (!error) refresh();
  return error;
}

export async function adminLoginAction(_previous: string | null, form: FormData) {
  const [username, password] = ["username", "password"].map((name) => {
    const value = form.get(name);
    return typeof value === "string" ? value.slice(0, 200) : "";
  });
  const error = await loginAdmin(username.trim(), password);
  if (error) return error;
  redirect("/admin");
}

export async function adminLogoutAction() {
  await logoutAdmin();
  redirect("/admin/login");
}

export async function saveCategoryAction(id: string | null, name: string) {
  return thenRefresh(catalogue.saveCategory(id, name));
}

export async function deleteCategoryAction(id: string) {
  return thenRefresh(catalogue.deleteCategory(id));
}

export async function saveDesignAction(form: FormData) {
  return thenRefresh(catalogue.saveDesign(form));
}

export async function setDesignHiddenAction(id: string, hidden: boolean) {
  return thenRefresh(catalogue.setDesignHidden(id, hidden));
}

export async function deleteDesignAction(id: string) {
  return thenRefresh(catalogue.deleteDesign(id));
}
