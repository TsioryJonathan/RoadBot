import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function Page() {
  if (await getSession()) redirect("/dashboard");
  return (
    <Suspense>
      <AuthForm register githubEnabled={Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)} />
    </Suspense>
  );
}
