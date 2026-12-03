"use client";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Button, Field, Notice, PageHeader } from "@/components/ui";
import { requestPasswordReset } from "@/lib/auth-client";

export default function ForgotForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const email = String(new FormData(e.currentTarget).get("email"));
    try {
      // Same confirmation whatever the API answers: no account enumeration.
      await requestPasswordReset({ email, redirectTo: "/reset-password" });
      setSentTo(email);
    } catch {
      setError("Connexion au service impossible. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <PageHeader
        title="Mot de passe oublié ?"
        lead="Indique ton adresse e-mail, nous t’envoyons un lien pour en choisir un nouveau."
      />
      {sentTo ? (
        <Notice tone="success">
          Si un compte existe pour {sentTo}, un lien de réinitialisation vient
          d’être envoyé. Il est valable une heure.
        </Notice>
      ) : (
        <form onSubmit={submit} className="form">
          <Field label="Adresse e-mail">
            <input name="email" type="email" autoComplete="email" required />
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
            {loading ? undefined : "Recevoir un lien"}
          </Button>
        </form>
      )}
      <p className="muted auth-switch">
        <Button variant="text" className="accent" href="/login">
          Retour à la connexion
        </Button>
      </p>
    </div>
  );
}
