export function Chip({ children }: { children: React.ReactNode }) {
  return <li className="chip">{children}</li>;
}

/** A labelled list of short tags (skills, prerequisites…). */
export default function ChipList({
  items,
  label,
}: {
  items: string[];
  label?: string;
}) {
  if (!items.length) return null;
  return (
    <ul className="chips" aria-label={label}>
      {items.map((i) => (
        <Chip key={i}>{i}</Chip>
      ))}
    </ul>
  );
}
