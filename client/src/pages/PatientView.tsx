import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PatientStatusCard from "@/components/PatientStatusCard";
import CallNotificationModal from "@/components/CallNotificationModal";
import { ArrowLeft, Coffee, Search, Loader2 } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import { updatePatientStatus, getPatientByQueue } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Patient } from "@shared/schema";

export default function PatientView() {
  const { patients, isConnected, lastCalledPatient, clearLastCalledPatient } = useWebSocket();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const [queueNumber, setQueueNumber] = useState<string>("");
  const [myPatient, setMyPatient] = useState<Patient | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (myPatient) {
      const updated = patients.find(p => p.id === myPatient.id);
      if (updated) {
        setMyPatient(updated);
      }
    }
  }, [patients, myPatient?.id]);

  useEffect(() => {
    if (lastCalledPatient && myPatient && lastCalledPatient.id === myPatient.id) {
      setShowNotification(true);
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("You are called!", {
          body: `Please proceed to Room ${lastCalledPatient.roomNumber}`,
          icon: "/favicon.png"
        });
      }
    }
  }, [lastCalledPatient, myPatient?.id]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(queueNumber, 10);
    if (isNaN(num)) {
      toast({ title: "Invalid Queue Number", description: "Please enter a valid number", variant: "destructive" });
      return;
    }

    setIsSearching(true);
    try {
      const patient = await getPatientByQueue(num);
      setMyPatient(patient);
      toast({ title: "Found!", description: `Welcome, ${patient.name}` });
    } catch (error) {
      toast({ 
        title: "Not Found", 
        description: "No patient found with that queue number",
        variant: "destructive" 
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleAwayToggle = async (checked: boolean) => {
    if (!myPatient) return;
    
    setIsUpdating(true);
    try {
      const newStatus = checked ? "away" : "waiting";
      await updatePatientStatus(myPatient.id, newStatus);
      toast({ 
        title: checked ? "Marked as Away" : "Back in Queue", 
        description: checked ? "Your position is saved" : "You're back in the waiting queue" 
      });
    } catch (error) {
      toast({ 
        title: "Failed", 
        description: "Could not update your status",
        variant: "destructive" 
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDismissNotification = () => {
    setShowNotification(false);
    clearLastCalledPatient();
  };

  const getPosition = () => {
    if (!myPatient) return 0;
    const waiting = patients.filter(p => 
      p.department === myPatient.department && 
      p.status === "waiting" && 
      p.queueNumber < myPatient.queueNumber
    );
    return waiting.length + 1;
  };

  const getEstimatedWait = () => {
    const position = getPosition();
    return position * 5;
  };

  if (!myPatient) {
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
                  <h1 className="text-xl font-bold">Patient View</h1>
                  <p className="text-sm text-muted-foreground">Enter your queue number</p>
                </div>
              </div>
              <Badge variant="outline" className="text-sm">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Find Your Queue</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="queueNumber">Queue Number</Label>
                  <Input
                    id="queueNumber"
                    type="number"
                    placeholder="Enter your queue number"
                    value={queueNumber}
                    onChange={e => setQueueNumber(e.target.value)}
                    className="text-center text-2xl h-16"
                    required
                    data-testid="input-queue-number"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={isSearching}
                  data-testid="button-find-queue"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Find My Queue
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setMyPatient(null)}
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Queue #{myPatient.queueNumber}</h1>
                <p className="text-sm text-muted-foreground">{myPatient.name}</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm">
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <PatientStatusCard
            queueNumber={myPatient.queueNumber}
            status={myPatient.status}
            department={myPatient.department}
            estimatedWaitTime={getEstimatedWait()}
            position={getPosition()}
          />

          {(myPatient.status === "waiting" || myPatient.status === "away") && (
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
                checked={myPatient.status === "away"}
                onCheckedChange={handleAwayToggle}
                disabled={isUpdating}
                data-testid="switch-away-mode"
              />
            </div>
          )}

          {myPatient.status === "called" && myPatient.roomNumber && (
            <Card className="border-green-500 bg-green-50 dark:bg-green-950">
              <CardContent className="pt-6 text-center">
                <p className="text-lg font-medium text-green-700 dark:text-green-300">
                  Please proceed to <strong>Room {myPatient.roomNumber}</strong>
                </p>
                {myPatient.doctorName && (
                  <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                    {myPatient.doctorName} is waiting for you
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <div className="text-center text-sm text-muted-foreground">
            <p>You'll be notified when it's your turn</p>
          </div>
        </div>
      </main>

      <CallNotificationModal
        isOpen={showNotification}
        queueNumber={myPatient.queueNumber}
        doctorName={myPatient.doctorName?.replace("Dr. ", "") || "Unknown"}
        roomNumber={myPatient.roomNumber || "Unknown"}
        onDismiss={handleDismissNotification}
      />
    </div>
  );
}
