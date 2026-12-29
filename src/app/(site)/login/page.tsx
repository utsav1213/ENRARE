import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCustomer } from "@/server/auth";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  if (await getCustomer()) redirect("/catalogue");
  return (
    <div className="grid lg:min-h-[680px] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image src="/placeholder/looks/portrait.webp" alt="" fill preload sizes="50vw" className="object-cover object-[50%_25%]" />
      </div>
      <div className="mx-auto w-full max-w-md self-center px-5 py-14">
        <LoginForm />
      </div>
    </div>
  );
}
