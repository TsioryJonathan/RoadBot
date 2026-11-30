/** Plain list with signal dots. */
export default function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="bullets">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
