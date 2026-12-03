import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ForgotForm from "@/components/auth/ForgotForm";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default async function Page() {
  if (await getSession()) redirect("/dashboard");
  return <ForgotForm />;
}
