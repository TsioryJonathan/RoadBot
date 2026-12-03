// Pure email templates (no server-only import) so they can be unit-tested.
export const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Block = { heading: string; lines: string[] };

/** Minimal branded layout: a message, optional blocks, one button, plain-text fallback. */
export function actionEmail(opts: {
  title: string;
  intro: string;
  action: string;
  url: string;
  outro: string;
  blocks?: Block[];
  /** Small print with an optional link (e.g. unsubscribe). */
  footer?: { text: string; link?: { label: string; url: string } };
}) {
  const blocksHtml = (opts.blocks ?? [])
    .map(
      (b) =>
        `<tr><td style="padding:0 0 16px"><div style="border:1px solid #e6e2d6;border-radius:12px;padding:16px">
<div style="font-weight:700;font-size:16px;padding-bottom:8px">${escape(b.heading)}</div>
${b.lines.map((l) => `<div style="font-size:15px;line-height:1.5">${escape(l)}</div>`).join("")}
</div></td></tr>`,
    )
    .join("");
  const footerHtml = opts.footer
    ? `<tr><td style="font-size:12px;line-height:1.5;color:#8a8d94;padding-top:24px">${escape(opts.footer.text)}${
        opts.footer.link
          ? ` <a href="${escape(opts.footer.link.url)}" style="color:#8a8d94">${escape(opts.footer.link.label)}</a>`
          : ""
      }</td></tr>`
    : "";
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f2ec;font-family:system-ui,sans-serif;color:#16181d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:16px;padding:32px">
<tr><td style="font-weight:700;font-size:18px;padding-bottom:24px">RoadBot</td></tr>
<tr><td style="font-size:22px;font-weight:700;padding-bottom:16px">${escape(opts.title)}</td></tr>
<tr><td style="font-size:16px;line-height:1.5;padding-bottom:24px">${escape(opts.intro)}</td></tr>
${blocksHtml}
<tr><td style="padding-bottom:24px"><a href="${escape(opts.url)}" style="display:inline-block;background:#f5c518;color:#16181d;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:999px">${escape(opts.action)}</a></td></tr>
<tr><td style="font-size:14px;line-height:1.5;color:#5b5f68">${escape(opts.outro)}<br><br>Lien direct : <a href="${escape(opts.url)}" style="color:#5b5f68;word-break:break-all">${escape(opts.url)}</a></td></tr>
${footerHtml}
</table></td></tr></table></body></html>`;
  const text = [
    opts.title,
    opts.intro,
    ...(opts.blocks ?? []).map((b) => [b.heading, ...b.lines].join("\n")),
    `${opts.action} : ${opts.url}`,
    opts.outro,
    ...(opts.footer
      ? [
          `${opts.footer.text}${opts.footer.link ? ` ${opts.footer.link.label} : ${opts.footer.link.url}` : ""}`,
        ]
      : []),
  ].join("\n\n");
  return { html, text };
}
