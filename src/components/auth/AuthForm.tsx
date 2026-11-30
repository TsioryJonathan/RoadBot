"use client";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Loader2, Github } from "lucide-react";
import { Button, Field, Notice, PageHeader } from "@/components/ui";
import { signIn, signUp, signInWithGithub } from "@/lib/auth-client";

/** Only same-origin relative paths: blocks open redirects through ?next=. */
const safeNext = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) ? value : "/dashboard/my-roadmaps";

export default function AuthForm({
  register = false,
  githubEnabled = false,
}: {
  register?: boolean;
  githubEnabled?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    try {
      const res = register
        ? await signUp.email({
            email,
            password,
            name: String(data.get("name")),
            username: String(data.get("username")),
          })
        : await signIn.email({ email, password });
      if (res.error) {
        setError(
          register
            ? "Impossible de créer le compte. Vérifie tes informations ou utilise une autre adresse."
            : "Adresse ou mot de passe incorrect.",
        );
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Connexion au service impossible. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  const other = `${register ? "/login" : "/register"}${next !== "/dashboard/my-roadmaps" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="auth-card">
      <PageHeader
        title={register ? "Fais place à la suite." : "Content de te revoir."}
        lead={
          register
            ? "Crée ton compte gratuit pour construire et retrouver tes parcours."
            : "Connecte-toi pour reprendre là où tu en étais."
        }
      />
      <form onSubmit={submit} className="form">
        {register && (
          <>
            <Field label="Ton nom">
              <input name="name" autoComplete="name" required maxLength={80} />
            </Field>
            <Field label="Nom d’utilisateur">
              <input
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                title="Lettres, chiffres et tirets bas uniquement"
              />
            </Field>
          </>
        )}
        <Field label="Adresse e-mail">
          <input name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Mot de passe">
          <span className="pw">
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={128}
            />
            <button
              type="button"
              aria-label={
                show ? "Masquer le mot de passe" : "Afficher le mot de passe"
              }
              aria-pressed={show}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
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
          {loading ? undefined : register ? "Créer mon compte" : "Me connecter"}
        </Button>
      </form>
      {githubEnabled && (
        <Button
          variant="ghost"
          className="btn--block"
          disabled={loading}
          icon={<Github size={18} aria-hidden />}
          onClick={async () => {
            setLoading(true);
            try {
              const res = await signInWithGithub();
              if (res.error) throw new Error();
            } catch {
              setError("Connexion GitHub indisponible.");
              setLoading(false);
            }
          }}
        >
          Continuer avec GitHub
        </Button>
      )}
      <p className="muted auth-switch">
        {register ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
        <Button variant="text" className="accent" href={other}>
          {register ? "Se connecter" : "Créer un compte"}
        </Button>
      </p>
    </div>
  );
}
