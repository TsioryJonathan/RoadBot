"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Loader2, Github } from "lucide-react";
import { signIn, signUp, signInWithGithub } from "@/lib/auth-client";
export default function AuthForm({
  register = false,
  githubEnabled = false,
}: {
  register?: boolean;
  githubEnabled?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")),
      password = String(data.get("password"));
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
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Connexion au service impossible. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="auth-card">
      <p className="eyebrow">
        {register ? "LE PREMIER PAS" : "TON ESPACE T’ATTEND"}
      </p>
      <h1>{register ? "Fais place à la suite." : "Content de te revoir."}</h1>
      <p>
        {register
          ? "Crée ton compte pour construire et retrouver tes parcours."
          : "Connecte-toi pour reprendre là où tu en étais."}
      </p>
      <form onSubmit={submit}>
        {register && (
          <>
            <label>
              Ton nom
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              Nom d’utilisateur
              <input
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                title="Lettres, chiffres et tirets bas uniquement"
              />
            </label>
          </>
        )}
        <label>
          Adresse e-mail
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Mot de passe
          <div className="relative">
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={128}
              className="pr-12"
            />
            <button
              type="button"
              className="absolute right-4 top-4"
              aria-label={
                show ? "Masquer le mot de passe" : "Afficher le mot de passe"
              }
              aria-pressed={show}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button" disabled={loading}>
          {loading ? (
            <Loader2 className="animate-spin" size={17} />
          ) : (
            <>
              {register ? "Créer mon compte" : "Me connecter"}
              <ArrowUpRight size={18} />
            </>
          )}
        </button>
      </form>
      {githubEnabled && (
        <button
          className="button button-ghost mb-6"
          disabled={loading}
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
          <Github size={18} />
          Continuer avec GitHub
        </button>
      )}
      <p>
        {register ? "Déjà un compte ?" : "Tu n’as pas encore de compte ?"}{" "}
        <Link href={register ? "/login" : "/register"}>
          {register ? "Se connecter" : "Créer un compte"}
        </Link>
      </p>
    </div>
  );
}
