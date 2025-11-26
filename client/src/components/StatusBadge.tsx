import { Badge } from "@/components/ui/badge";
import { Clock, Bell, UserCheck, Coffee, CheckCircle } from "lucide-react";

export type PatientStatus = "waiting" | "called" | "in-consultation" | "away" | "completed";

interface StatusBadgeProps {
  status: PatientStatus;
  className?: string;
}

const statusConfig: Record<PatientStatus, { 
  label: string; 
  icon: typeof Clock; 
  variant: "default" | "secondary" | "destructive" | "outline";
  className: string;
}> = {
  waiting: {
    label: "WAITING",
    icon: Clock,
    variant: "secondary",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  called: {
    label: "CALLED",
    icon: Bell,
    variant: "default",
    className: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 animate-pulse",
  },
  "in-consultation": {
    label: "IN CONSULTATION",
    icon: UserCheck,
    variant: "default",
    className: "bg-primary/10 text-primary",
  },
  away: {
    label: "AWAY",
    icon: Coffee,
    variant: "outline",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
  completed: {
    label: "COMPLETED",
    icon: CheckCircle,
    variant: "outline",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400",
  },
};

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge 
      variant={config.variant}
      className={`text-sm font-medium uppercase tracking-wide ${config.className} ${className}`}
      data-testid={`badge-status-${status}`}
    >
      <Icon className="w-3 h-3 mr-1.5" />
      {config.label}
    </Badge>
  );
}
