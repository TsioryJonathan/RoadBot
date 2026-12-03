import "server-only";

export const emailEnabled = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export { actionEmail } from "@/lib/email-templates";

/**
 * Send through Resend's REST API. Without configuration, development prints the
 * link so flows can be tested locally; production only logs that nothing was sent.
 */
export async function sendEmail(msg: {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}) {
  if (!emailEnabled()) {
    if (process.env.NODE_ENV !== "production")
      console.info(`[email:dev] To ${msg.to} — ${msg.subject}\n${msg.text}`);
    else console.warn("Email not sent: RESEND_API_KEY or EMAIL_FROM missing");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [msg.to],
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      ...(msg.headers ? { headers: msg.headers } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  // Never log recipients or links in production; status is enough to debug.
  if (!res.ok) throw new Error(`Email provider returned HTTP ${res.status}`);
}

/** For auth hooks: a provider outage must not fail sign-up or leak whether an account exists. */
export async function sendEmailSafely(msg: Parameters<typeof sendEmail>[0]) {
  try {
    await sendEmail(msg);
  } catch (error) {
    console.error(
      "Email delivery failed:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}
