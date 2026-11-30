export default function ProgressRing({
  done,
  total,
  size = 160,
}: {
  done: number;
  total: number;
  size?: number;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <div
      className="progress-ring"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${done} étapes terminées sur ${total}`}
    >
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} stroke="var(--kerb-hi)" strokeWidth="10" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={r}
          stroke="var(--signal)"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dashoffset 0.8s var(--ease)" }}
        />
      </svg>
      <p>
        <b className="num">{Math.round(pct * 100)}</b>
        <span>%</span>
      </p>
    </div>
  );
}
