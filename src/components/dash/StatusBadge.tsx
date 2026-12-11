import { STATUS_LABEL } from "@/lib/format";

const CLS: Record<string, string> = {
  PENDING: "border-gold/40 bg-gold/10 text-gold",
  DONE: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  CANCELLED: "border-red-500/30 bg-red-500/10 text-red-300",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`chip ${CLS[status] ?? ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}
