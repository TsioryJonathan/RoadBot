"use client";
import { useState, useSyncExternalStore } from "react";
import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";

export default function ShareLink({
  planId,
  initialToken,
}: {
  planId: string;
  initialToken: string | null;
}) {
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(false);
  // Hydration-safe origin: empty on the server, real origin once mounted.
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const url = (t: string) => `${window.location.origin}/partage/${t}`;

  async function copy(t: string) {
    try {
      await navigator.clipboard.writeText(url(t));
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible. Sélectionne le lien à la main.");
    }
  }

  async function create() {
    setBusy(true);
    try {
      const r = await fetch(`/api/plans/${planId}/share`, { method: "POST" });
      const data = (await r.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!r.ok || !data.token) {
        toast.error(data.error ?? "Partage impossible. Réessaie.");
        return;
      }
      setToken(data.token);
      try {
        await navigator.clipboard.writeText(url(data.token));
      } catch {
        /* ignore */
      }
      toast.success("Lien copié");
    } catch {
      toast.error("Partage impossible. Réessaie.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke() {
    setBusy(true);
    try {
      const r = await fetch(`/api/plans/${planId}/share`, { method: "DELETE" });
      const data = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) {
        toast.error(data.error ?? "Désactivation impossible. Réessaie.");
        return;
      }
      setToken(null);
      toast.success("Lien désactivé. L’ancien lien ne fonctionne plus.");
    } catch {
      toast.error("Désactivation impossible. Réessaie.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="share-link">
      {token ? (
        <>
          <input
            className="share-url"
            readOnly
            aria-label="Lien de partage"
            value={`${origin}/partage/${token}`}
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="share-actions">
            <Button
              variant="ghost"
              size="sm"
              icon={<Copy size={16} aria-hidden />}
              disabled={busy}
              onClick={() => void copy(token)}
            >
              Copier
            </Button>
            <Button variant="text" disabled={busy} onClick={() => void revoke()}>
              Désactiver le lien
            </Button>
          </div>
        </>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          icon={<Link2 size={16} aria-hidden />}
          disabled={busy}
          onClick={() => void create()}
        >
          Créer un lien de partage
        </Button>
      )}
      <p className="help">
        Lecture seule. Ta date de départ et tes questions à l’IA ne sont pas
        partagées.
      </p>
    </div>
  );
}
