import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { LoginFrame } from "@/components/login-frame";
import { getCustomer } from "@/server/auth";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  if (await getCustomer()) redirect("/catalogue");
  return <LoginFrame><LoginForm /></LoginFrame>;
}
