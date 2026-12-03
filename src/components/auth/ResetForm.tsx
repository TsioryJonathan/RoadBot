"use client";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button, Field, Notice, PageHeader } from "@/components/ui";
import { resetPassword } from "@/lib/auth-client";

const INVALID = "Ce lien n’est plus valable. Demande-en un nouveau.";

export default function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [show, setShow] = useState(false);

  if (params.get("error") || !token || expired) {
    return (
      <div className="auth-card">
        <PageHeader title="Nouveau mot de passe." />
        <Notice tone="error">{INVALID}</Notice>
        <p className="auth-switch">
          <Button href="/forgot-password">Demander un nouveau lien</Button>
        </p>
      </div>
    );
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const newPassword = String(data.get("password"));
    if (newPassword !== String(data.get("confirm"))) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const res = await resetPassword({ newPassword, token: token! });
      if (res.error) {
        setExpired(true);
        return;
      }
      router.replace("/login?reset=1");
    } catch {
      setError("Connexion au service impossible. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  const toggle = (
    <button
      type="button"
      aria-label={show ? "Masquer les mots de passe" : "Afficher les mots de passe"}
      aria-pressed={show}
      onClick={() => setShow(!show)}
    >
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
  const input = (name: string) => (
    <input
      name={name}
      type={show ? "text" : "password"}
      autoComplete="new-password"
      required
      minLength={8}
      maxLength={128}
    />
  );

  return (
    <div className="auth-card">
      <PageHeader
        title="Choisis un nouveau mot de passe."
        lead="Au moins 8 caractères."
      />
      <form onSubmit={submit} className="form">
        <Field label="Nouveau mot de passe">
          <span className="pw">
            {input("password")}
            {toggle}
          </span>
        </Field>
        <Field label="Confirme le mot de passe">
          <span className="pw">{input("confirm")}</span>
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <Button
          type="submit"
          className="btn--block"
          disabled={loading}
          icon={
            loading ? (
              <Loader2 className="spin" size={18} aria-label="Chargement" />
            ) : undefined
          }
          iconEnd={loading ? undefined : <ArrowUpRight size={18} aria-hidden />}
        >
          {loading ? undefined : "Changer le mot de passe"}
        </Button>
      </form>
    </div>
  );
}
