import { faq } from "@/data/faq";
import { Plus } from "lucide-react";

export default function Faq() {
  return (
    <div className="faq">
      {faq.map((f) => (
        <details key={f.q} data-reveal>
          <summary>
            {f.q}
            <span className="plus" aria-hidden="true">
              <Plus size={20} />
            </span>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
