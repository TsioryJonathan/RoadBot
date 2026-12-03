import "server-only";

export const emailEnabled = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Minimal branded layout: one message, one button, plain-text fallback. */
export function actionEmail(opts: {
  title: string;
  intro: string;
  action: string;
  url: string;
  outro: string;
}) {
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f2ec;font-family:system-ui,sans-serif;color:#16181d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:16px;padding:32px">
<tr><td style="font-weight:700;font-size:18px;padding-bottom:24px">RoadBot</td></tr>
<tr><td style="font-size:22px;font-weight:700;padding-bottom:16px">${escape(opts.title)}</td></tr>
<tr><td style="font-size:16px;line-height:1.5;padding-bottom:24px">${escape(opts.intro)}</td></tr>
<tr><td style="padding-bottom:24px"><a href="${escape(opts.url)}" style="display:inline-block;background:#f5c518;color:#16181d;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:999px">${escape(opts.action)}</a></td></tr>
<tr><td style="font-size:14px;line-height:1.5;color:#5b5f68">${escape(opts.outro)}<br><br>Lien direct : <a href="${escape(opts.url)}" style="color:#5b5f68;word-break:break-all">${escape(opts.url)}</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${opts.title}\n\n${opts.intro}\n\n${opts.action} : ${opts.url}\n\n${opts.outro}`;
  return { html, text };
}

/**
 * Send through Resend's REST API. Without configuration, development prints the
 * link so flows can be tested locally; production only logs that nothing was sent.
 */
export async function sendEmail(msg: {
  to: string;
  subject: string;
  html: string;
  text: string;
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
