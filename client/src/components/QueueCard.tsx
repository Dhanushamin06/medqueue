import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import StatusBadge, { type PatientStatus } from "./StatusBadge";
import { Clock, Phone } from "lucide-react";

export interface QueuePatient {
  id: string;
  queueNumber: number;
  name: string;
  department: string;
  status: PatientStatus;
  waitTime: number;
  phone?: string;
}

interface QueueCardProps {
  patient: QueuePatient;
  showActions?: boolean;
  onCallNext?: () => void;
  onMarkComplete?: () => void;
  onMarkAway?: () => void;
}

export default function QueueCard({ 
  patient, 
  showActions = false,
  onCallNext,
  onMarkComplete,
  onMarkAway
}: QueueCardProps) {
  const initials = patient.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="hover-elevate" data-testid={`card-patient-${patient.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-center gap-4">
          <div className="text-4xl font-bold text-primary" data-testid={`text-queue-number-${patient.id}`}>
            #{patient.queueNumber}
          </div>
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-medium" data-testid={`text-patient-name-${patient.id}`}>
              {patient.name}
            </h3>
            <p className="text-sm text-muted-foreground">{patient.department}</p>
          </div>
        </div>
        <StatusBadge status={patient.status} />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span data-testid={`text-wait-time-${patient.id}`}>{patient.waitTime} min</span>
            </div>
            {patient.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span>{patient.phone}</span>
              </div>
            )}
          </div>
          {showActions && patient.status === "waiting" && (
            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={onCallNext}
                data-testid={`button-call-${patient.id}`}
              >
                Call Next
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={onMarkAway}
                data-testid={`button-mark-away-${patient.id}`}
              >
                Mark Away
              </Button>
            </div>
          )}
          {showActions && patient.status === "in-consultation" && (
            <Button 
              size="sm" 
              variant="default"
              onClick={onMarkComplete}
              data-testid={`button-complete-${patient.id}`}
            >
              Mark Complete
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
