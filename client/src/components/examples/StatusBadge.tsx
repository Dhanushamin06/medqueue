import StatusBadge from "../StatusBadge";

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-3">
      <StatusBadge status="waiting" />
      <StatusBadge status="called" />
      <StatusBadge status="in-consultation" />
      <StatusBadge status="away" />
      <StatusBadge status="completed" />
    </div>
  );
}
