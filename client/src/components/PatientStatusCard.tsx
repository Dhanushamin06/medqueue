import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge, { type PatientStatus } from "./StatusBadge";
import { Clock } from "lucide-react";

interface PatientStatusCardProps {
  queueNumber: number;
  status: PatientStatus;
  department: string;
  estimatedWaitTime: number;
  position: number;
}

export default function PatientStatusCard({
  queueNumber,
  status,
  department,
  estimatedWaitTime,
  position
}: PatientStatusCardProps) {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center space-y-4">
        <CardTitle className="text-xl font-semibold">Your Queue Status</CardTitle>
        <div className="text-8xl font-bold text-primary" data-testid="text-queue-number">
          #{queueNumber}
        </div>
        <StatusBadge status={status} className="mx-auto" />
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div>
          <p className="text-sm text-muted-foreground">Department</p>
          <p className="text-lg font-medium" data-testid="text-department">{department}</p>
        </div>
        
        {status === "waiting" && (
          <>
            <div>
              <p className="text-sm text-muted-foreground">Position in Queue</p>
              <p className="text-3xl font-bold" data-testid="text-position">{position}</p>
            </div>
            
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="w-5 h-5" />
              <span className="text-base" data-testid="text-estimated-wait">
                Estimated wait: ~{estimatedWaitTime} minutes
              </span>
            </div>
          </>
        )}
        
        {status === "called" && (
          <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 rounded-md p-6">
            <p className="text-2xl font-bold text-green-700 dark:text-green-300">
              Please proceed to the consultation room
            </p>
          </div>
        )}
        
        {status === "away" && (
          <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-900 rounded-md p-4">
            <p className="text-sm text-amber-700 dark:text-amber-300">
              You're marked as away. Return to waiting area when ready.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
