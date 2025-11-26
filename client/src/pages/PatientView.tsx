import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import PatientStatusCard from "@/components/PatientStatusCard";
import CallNotificationModal from "@/components/CallNotificationModal";
import { ArrowLeft, Coffee } from "lucide-react";
import { type PatientStatus } from "@/components/StatusBadge";

export default function PatientView() {
  //todo: remove mock functionality
  const [status, setStatus] = useState<PatientStatus>("waiting");
  const [isAway, setIsAway] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  
  const queueNumber = 42;
  const department = "Cardiology";
  const estimatedWaitTime = 15;
  const position = 3;

  const handleAwayToggle = (checked: boolean) => {
    setIsAway(checked);
    setStatus(checked ? "away" : "waiting");
    console.log("Away status:", checked);
  };

  const handleSimulateCall = () => {
    setStatus("called");
    setShowNotification(true);
    console.log("Simulating patient call");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">Queue #{queueNumber}</h1>
                <p className="text-sm text-muted-foreground">Your current status</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
              Connected
            </Badge>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <PatientStatusCard
            queueNumber={queueNumber}
            status={status}
            department={department}
            estimatedWaitTime={estimatedWaitTime}
            position={position}
          />

          <div className="flex items-center justify-between p-4 bg-card rounded-md border">
            <div className="flex items-center gap-3">
              <Coffee className="w-5 h-5 text-muted-foreground" />
              <div>
                <Label htmlFor="away-mode" className="cursor-pointer">
                  Away Mode
                </Label>
                <p className="text-xs text-muted-foreground">
                  Canteen, washroom, pharmacy
                </p>
              </div>
            </div>
            <Switch
              id="away-mode"
              checked={isAway}
              onCheckedChange={handleAwayToggle}
              data-testid="switch-away-mode"
            />
          </div>

          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              You'll be notified when it's your turn
            </p>
            
            {/* Demo button to simulate being called - todo: remove mock functionality */}
            <Button 
              variant="outline" 
              onClick={handleSimulateCall}
              className="text-xs"
              data-testid="button-simulate-call"
            >
              [Demo: Simulate Being Called]
            </Button>
          </div>
        </div>
      </main>

      <CallNotificationModal
        isOpen={showNotification}
        queueNumber={queueNumber}
        doctorName="Sarah Johnson"
        roomNumber="203"
        onDismiss={() => {
          setShowNotification(false);
          setStatus("in-consultation");
        }}
      />
    </div>
  );
}
