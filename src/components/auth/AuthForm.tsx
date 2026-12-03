"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Loader2, Github } from "lucide-react";
import { Button, Field, Notice, PageHeader } from "@/components/ui";
import { toast } from "sonner";
import {
  signIn,
  signUp,
  sendVerificationEmail,
  signInWithProvider,
} from "@/lib/auth-client";

/** Only same-origin relative paths: blocks open redirects through ?next=. */
const safeNext = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) ? value : "/dashboard/my-roadmaps";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

const RESEND_DELAY = 30;

export default function AuthForm({
  register = false,
  githubEnabled = false,
  googleEnabled = false,
}: {
  register?: boolean;
  githubEnabled?: boolean;
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [unverified, setUnverified] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const resetDone = !register && params.get("reset") === "1";

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resend(email: string) {
    setCooldown(RESEND_DELAY);
    try {
      const res = await sendVerificationEmail({
        email,
        callbackURL: "/dashboard",
      });
      if (res.error) throw new Error();
      toast.success("Lien renvoyé.");
    } catch {
      setCooldown(0);
      toast.error("Envoi impossible. Réessaie dans un instant.");
    }
  }

  async function provider(name: "google" | "github") {
    setLoading(true);
    try {
      const res = await signInWithProvider(name);
      if (res?.error) throw new Error();
    } catch {
      setError(`Connexion ${name === "google" ? "Google" : "GitHub"} indisponible.`);
      setLoading(false);
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setUnverified("");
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
        if (!register && res.error.status === 403) {
          setUnverified(email);
          return;
        }
        setError(
          register
            ? "Impossible de créer le compte. Vérifie tes informations ou utilise une autre adresse."
            : "Adresse ou mot de passe incorrect.",
        );
        return;
      }
      if (register && !res.data?.token) {
        setSentTo(email);
        setCooldown(RESEND_DELAY);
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

  const resendButton = (email: string) => (
    <Button
      variant="text"
      disabled={cooldown > 0}
      onClick={() => resend(email)}
    >
      {cooldown > 0 ? `Renvoyer le lien (${cooldown} s)` : "Renvoyer le lien"}
    </Button>
  );

  if (sentTo) {
    return (
      <div className="auth-card">
        <PageHeader
          title="Vérifie ta boîte mail."
          lead={`Nous avons envoyé un lien de confirmation à ${sentTo}. Il est valable 24 heures.`}
        />
        <p>{resendButton(sentTo)}</p>
        <p className="muted auth-switch">
          <Button variant="text" className="accent" href="/login">
            Retour à la connexion
          </Button>
        </p>
      </div>
    );
  }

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
        {resetDone && (
          <Notice tone="success">
            Mot de passe modifié. Connecte-toi avec le nouveau.
          </Notice>
        )}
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
        {!register && (
          <div className="auth-forgot">
            <Button variant="text" className="accent" href="/forgot-password">
              Mot de passe oublié ?
            </Button>
          </div>
        )}
        {unverified && (
          <Notice
            tone="info"
            action={resendButton(unverified)}
          >
            Confirme d’abord ton adresse : nous venons de te renvoyer un lien à{" "}
            {unverified}.
          </Notice>
        )}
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
      {googleEnabled && (
        <Button
          variant="ghost"
          className="btn--block"
          disabled={loading}
          icon={<GoogleIcon />}
          onClick={() => provider("google")}
        >
          Continuer avec Google
        </Button>
      )}
      {githubEnabled && (
        <Button
          variant="ghost"
          className="btn--block"
          disabled={loading}
          icon={<Github size={18} aria-hidden />}
          onClick={() => provider("github")}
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
