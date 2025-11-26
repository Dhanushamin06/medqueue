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
import { ArrowLeft, Coffee, Search, Loader2, Home } from "lucide-react";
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
        <header className="border-b bg-card shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <Link href="/">
                  <Button variant="ghost" size="icon" data-testid="button-back">
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                </Link>
                <div>
                  <h1 className="text-3xl font-bold">Patient Portal</h1>
                  <p className="text-sm text-muted-foreground">Check your queue status</p>
                </div>
              </div>
              <Badge variant="outline" className="text-sm px-3 py-1">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
                {isConnected ? "Connected" : "Offline"}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
              <div className="mx-auto bg-blue-500/10 rounded-full p-4 w-fit mb-4">
                <Search className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-2xl">Find Your Queue</CardTitle>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="queueNumber" className="font-medium">Your Queue Number</Label>
                  <Input
                    id="queueNumber"
                    type="number"
                    placeholder="42"
                    value={queueNumber}
                    onChange={e => setQueueNumber(e.target.value)}
                    className="text-center text-3xl h-16 font-bold"
                    required
                    data-testid="input-queue-number"
                  />
                  <p className="text-xs text-muted-foreground text-center">Enter the number you received from reception</p>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold gap-2" 
                  size="lg"
                  disabled={isSearching}
                  data-testid="button-find-queue"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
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
      <header className="border-b bg-card shadow-sm">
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
                <h1 className="text-3xl font-bold">Queue #{myPatient.queueNumber}</h1>
                <p className="text-sm text-muted-foreground">{myPatient.name}</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm px-3 py-1">
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
              {isConnected ? "Live" : "Offline"}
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
            <Card className="shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-500/10 rounded-lg p-3">
                      <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <Label htmlFor="away-mode" className="cursor-pointer font-medium">
                        Temporary Break
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Washroom, food, pharmacy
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
              </CardContent>
            </Card>
          )}

          {myPatient.status === "called" && myPatient.roomNumber && (
            <Card className="shadow-lg border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
              <CardContent className="pt-6 text-center space-y-4">
                <div className="bg-green-500/20 rounded-full p-6 w-fit mx-auto animate-pulse">
                  <Home className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-lg font-medium text-foreground">You're Called!</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                    Room {myPatient.roomNumber}
                  </p>
                </div>
                {myPatient.doctorName && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {myPatient.doctorName} is ready
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <div className="text-center text-sm text-muted-foreground">
            <p>You'll receive an alert when it's your turn</p>
          </div>
        </div>
      </main>

      <CallNotificationModal
        isOpen={showNotification}
        queueNumber={myPatient.queueNumber}
        doctorName={myPatient.doctorName?.replace("Dr. ", "") || "Doctor"}
        roomNumber={myPatient.roomNumber || "TBA"}
        onDismiss={handleDismissNotification}
      />
    </div>
  );
}
