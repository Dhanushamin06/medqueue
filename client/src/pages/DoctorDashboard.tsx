import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import QueueCard from "@/components/QueueCard";
import { ArrowLeft, Users, Clock, Loader2 } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import { updatePatientStatus } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { departments, type Patient } from "@shared/schema";

export default function DoctorDashboard() {
  const { patients, stats, isConnected } = useWebSocket();
  const { toast } = useToast();
  const [department, setDepartment] = useState(departments[0]);
  const [loadingPatientId, setLoadingPatientId] = useState<string | null>(null);
  const [doctorName, setDoctorName] = useState("Dr. Smith");
  const [roomNumber, setRoomNumber] = useState("101");

  const handleCallNext = async (patient: Patient) => {
    setLoadingPatientId(patient.id);
    try {
      await updatePatientStatus(patient.id, "called", { doctorName, roomNumber });
      toast({ 
        title: "Patient Called", 
        description: `Queue #${patient.queueNumber} - ${patient.name} has been notified` 
      });
    } catch (error) {
      toast({ 
        title: "Failed to Call", 
        description: error instanceof Error ? error.message : "Could not call patient",
        variant: "destructive" 
      });
    } finally {
      setLoadingPatientId(null);
    }
  };

  const handleStartConsultation = async (patient: Patient) => {
    setLoadingPatientId(patient.id);
    try {
      await updatePatientStatus(patient.id, "in-consultation");
      toast({ 
        title: "Consultation Started", 
        description: `Now seeing ${patient.name}` 
      });
    } catch (error) {
      toast({ 
        title: "Failed", 
        description: error instanceof Error ? error.message : "Could not start consultation",
        variant: "destructive" 
      });
    } finally {
      setLoadingPatientId(null);
    }
  };

  const handleMarkComplete = async (patient: Patient) => {
    setLoadingPatientId(patient.id);
    try {
      await updatePatientStatus(patient.id, "completed");
      toast({ 
        title: "Consultation Complete", 
        description: `${patient.name} has been marked as complete` 
      });
    } catch (error) {
      toast({ 
        title: "Failed", 
        description: error instanceof Error ? error.message : "Could not complete consultation",
        variant: "destructive" 
      });
    } finally {
      setLoadingPatientId(null);
    }
  };

  const handleMarkAway = async (patient: Patient) => {
    setLoadingPatientId(patient.id);
    try {
      await updatePatientStatus(patient.id, "away");
      toast({ 
        title: "Patient Marked Away", 
        description: `${patient.name} marked as temporarily away` 
      });
    } catch (error) {
      toast({ 
        title: "Failed", 
        description: error instanceof Error ? error.message : "Could not update status",
        variant: "destructive" 
      });
    } finally {
      setLoadingPatientId(null);
    }
  };

  const departmentPatients = patients.filter(p => p.department === department && p.status !== "completed");
  const waitingPatients = departmentPatients.filter(p => p.status === "waiting");
  const calledPatients = departmentPatients.filter(p => p.status === "called");
  const inConsultation = departmentPatients.filter(p => p.status === "in-consultation");
  const awayPatients = departmentPatients.filter(p => p.status === "away");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Doctor Dashboard</h1>
                <p className="text-sm text-muted-foreground">Manage patient consultations</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Select value={department} onValueChange={(val) => setDepartment(val as typeof department)}>
                <SelectTrigger className="w-48" data-testid="select-department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-sm">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Doctor Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="doctorName">Your Name</Label>
                <Input
                  id="doctorName"
                  value={doctorName}
                  onChange={e => setDoctorName(e.target.value)}
                  placeholder="Dr. Smith"
                  data-testid="input-doctor-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roomNumber">Room Number</Label>
                <Input
                  id="roomNumber"
                  value={roomNumber}
                  onChange={e => setRoomNumber(e.target.value)}
                  placeholder="101"
                  data-testid="input-room-number"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 dark:bg-blue-950 rounded-md p-3">
                  <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold" data-testid="text-waiting-count">{waitingPatients.length}</p>
                  <p className="text-sm text-muted-foreground">Waiting</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 rounded-md p-3">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold" data-testid="text-consultation-count">{inConsultation.length}</p>
                  <p className="text-sm text-muted-foreground">In Consultation</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 dark:bg-green-950 rounded-md p-3">
                  <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold" data-testid="text-completed-count">
                    {patients.filter(p => p.department === department && p.status === "completed").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Completed Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {calledPatients.length > 0 && (
          <Card className="border-green-500">
            <CardHeader>
              <CardTitle className="text-green-600 dark:text-green-400">Called Patients - Waiting to Enter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {calledPatients.map(patient => (
                <div key={patient.id} className="flex items-center justify-between p-4 border rounded-md">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold text-primary">#{patient.queueNumber}</div>
                    <div>
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">{patient.phone}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleStartConsultation(patient)}
                    disabled={loadingPatientId === patient.id}
                    data-testid={`button-start-${patient.id}`}
                  >
                    {loadingPatientId === patient.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Start Consultation"
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {inConsultation.length > 0 && (
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="text-primary">Current Consultation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {inConsultation.map(patient => (
                <QueueCard
                  key={patient.id}
                  patient={patient}
                  showActions
                  onMarkComplete={() => handleMarkComplete(patient)}
                />
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Waiting Queue - {department} ({waitingPatients.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {waitingPatients.map(patient => (
              <QueueCard
                key={patient.id}
                patient={patient}
                showActions
                onCallNext={() => handleCallNext(patient)}
                onMarkAway={() => handleMarkAway(patient)}
              />
            ))}
            {waitingPatients.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No patients waiting in queue for {department}
              </div>
            )}
          </CardContent>
        </Card>

        {awayPatients.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Away Patients ({awayPatients.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {awayPatients.map(patient => (
                <QueueCard
                  key={patient.id}
                  patient={patient}
                />
              ))}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
