import { Loader2 } from "lucide-react";
export default function Loading() {
  return (
    <div className="loading-panel" role="status">
      <Loader2 className="animate-spin" />
      <p>On prépare la suite…</p>
    </div>
  );
}
