/** Parse "2 mois", "6 semaines", "1 an et demi", "3-4 mois" into months (indicative). */
export function parseMonths(duration: string): number {
  const text = duration.toLowerCase().replace(",", ".");
  const nums = text.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  if (!nums.length) return /demi/.test(text) ? 0.5 : 1;
  const n = nums.length > 1 ? (nums[0] + nums[1]) / 2 : nums[0];
  let m = n;
  if (/\bans?\b|année/.test(text)) m = n * 12;
  else if (/semaine/.test(text)) m = n / 4.345;
  else if (/jour/.test(text)) m = n / 30;
  if (/et demi/.test(text)) m += /\bans?\b/.test(text) ? 6 : 0.5;
  return Math.max(0.25, Math.round(m * 10) / 10);
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  const whole = Math.floor(months);
  d.setMonth(d.getMonth() + whole);
  d.setDate(d.getDate() + Math.round((months - whole) * 30));
  return d;
}

export type Milestone = { title: string; start: Date; end: Date };

export function schedule(
  steps: { title: string; months: number }[],
  start: Date,
): Milestone[] {
  let cursor = start;
  return steps.map((s) => {
    const end = addMonths(cursor, s.months);
    const m = { title: s.title, start: cursor, end };
    cursor = end;
    return m;
  });
}

export const fmtDay = (d: Date) =>
  d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const fmtMonth = (d: Date) =>
  d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

const pad = (n: number) => String(n).padStart(2, "0");
const icsDate = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const esc = (s: string) =>
  s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

/** All-day calendar events, one per step deadline. */
export function buildIcs(
  title: string,
  milestones: Milestone[],
  uidSeed: string,
): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+/, "");
  const events = milestones.map((m, i) => {
    const next = new Date(m.end);
    next.setDate(next.getDate() + 1);
    return [
      "BEGIN:VEVENT",
      `UID:${uidSeed}-${i}@roadbot`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(m.end)}`,
      `DTEND;VALUE=DATE:${icsDate(next)}`,
      `SUMMARY:${esc(`Étape ${i + 1} terminée : ${m.title}`)}`,
      `DESCRIPTION:${esc(`${title} — objectif indicatif généré par RoadBot.`)}`,
      "END:VEVENT",
    ].join("\r\n");
  });
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//RoadBot//FR",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}

export function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
