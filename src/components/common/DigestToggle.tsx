"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Notice, PageHeader } from "@/components/ui";

type Phase = "idle" | "busy" | "off" | "on" | "error";

export default function DigestToggle({ u, t }: { u: string; t: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [failed, setFailed] = useState(false);
  const [resubscribing, setResubscribing] = useState(false);
  const headRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (phase !== "busy") headRef.current?.querySelector("h1")?.focus();
  }, [phase]);

  useEffect(() => {
    headRef.current?.querySelector("h1")?.setAttribute("tabindex", "-1");
  });

  async function send(subscribe: boolean) {
    setResubscribing(subscribe);
    setFailed(false);
    setPhase("busy");
    const base = `/api/digest/unsubscribe?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}`;
    try {
      const res = await fetch(subscribe ? `${base}&action=subscribe` : base, {
        method: "POST",
      });
      if (res.ok) {
        setPhase(subscribe ? "on" : "off");
      } else {
        setFailed(true);
        setPhase(res.status === 400 ? "error" : subscribe ? "off" : "idle");
      }
    } catch {
      setFailed(true);
      setPhase(subscribe ? "off" : "idle");
    }
  }

  const busy = phase === "busy";
  const shown: Phase = busy ? (resubscribing ? "off" : "idle") : phase;

  const home = (
    <Button href="/" variant="text">
      Retour à l’accueil
    </Button>
  );

  return (
    <div ref={headRef}>
      {shown === "idle" && (
        <PageHeader
          title="Ne plus recevoir le récap ?"
          lead="Chaque semaine, RoadBot t’envoie ta prochaine étape et tes échéances. Tu peux arrêter quand tu veux."
        >
          <Button onClick={() => send(false)} disabled={busy}>
            Me désabonner
          </Button>
        </PageHeader>
      )}
      {shown === "off" && (
        <PageHeader
          title="C’est noté."
          lead="Tu ne recevras plus le récap hebdomadaire."
        >
          <Button variant="ghost" onClick={() => send(true)} disabled={busy}>
            Finalement, je le garde
          </Button>{" "}
          {home}
        </PageHeader>
      )}
      {shown === "on" && (
        <PageHeader
          title="Ravi de te garder."
          lead="Le récap reprendra la semaine prochaine."
        >
          {home}
        </PageHeader>
      )}
      {shown === "error" && (
        <PageHeader title="Ne plus recevoir le récap ?" />
      )}
      {failed && <Notice tone="error">Ce lien n’est plus valable.</Notice>}
    </div>
  );
}
