import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import QueueCard from "@/components/QueueCard";
import CallAlert from "@/components/CallAlert";
import { ArrowLeft, Users, Clock, Loader2, Phone, CheckCircle } from "lucide-react";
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
  const [callAlert, setCallAlert] = useState<{ open: boolean; patient: Patient | null }>({ open: false, patient: null });

  const handleCallNext = async (patient: Patient) => {
    setCallAlert({ open: true, patient });
  };

  const handleAcceptCall = async () => {
    if (!callAlert.patient) return;
    const patient = callAlert.patient;
    setCallAlert({ open: false, patient: null });
    setLoadingPatientId(patient.id);
    
    try {
      await updatePatientStatus(patient.id, "called", { doctorName, roomNumber });
      toast({ 
        title: "Patient Called", 
        description: `Queue #${patient.queueNumber} - ${patient.name} has been called` 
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

  const handleRejectCall = () => {
    setCallAlert({ open: false, patient: null });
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
      <header className="border-b bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Doctor Console</h1>
                <p className="text-sm text-muted-foreground">Manage consultations & calls</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Select value={department} onValueChange={(val) => setDepartment(val as typeof department)}>
                <SelectTrigger className="w-48 h-10" data-testid="select-department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-sm px-3 py-1">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <Card className="shadow-md">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Your Details
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="doctorName" className="font-medium">Your Name</Label>
                <Input
                  id="doctorName"
                  value={doctorName}
                  onChange={e => setDoctorName(e.target.value)}
                  placeholder="Dr. Smith"
                  data-testid="input-doctor-name"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roomNumber" className="font-medium">Consultation Room</Label>
                <Input
                  id="roomNumber"
                  value={roomNumber}
                  onChange={e => setRoomNumber(e.target.value)}
                  placeholder="101"
                  data-testid="input-room-number"
                  className="h-11"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="shadow-sm hover-elevate border-cyan-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-cyan-500/10 rounded-lg p-3">
                  <Clock className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground" data-testid="text-waiting-count">{waitingPatients.length}</p>
                  <p className="text-sm text-muted-foreground font-medium">Waiting</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm hover-elevate border-purple-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-purple-500/10 rounded-lg p-3">
                  <Phone className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground" data-testid="text-called-count">{calledPatients.length}</p>
                  <p className="text-sm text-muted-foreground font-medium">Called</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm hover-elevate border-blue-500/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/10 rounded-lg p-3">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground" data-testid="text-consultation-count">{inConsultation.length}</p>
                  <p className="text-sm text-muted-foreground font-medium">In Room</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {calledPatients.length > 0 && (
          <Card className="shadow-md border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
            <CardHeader>
              <CardTitle className="text-purple-600 dark:text-purple-400 flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Waiting to Enter ({calledPatients.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {calledPatients.map(patient => (
                <div key={patient.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border rounded-lg shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold text-primary">#{patient.queueNumber}</div>
                    <div>
                      <p className="font-semibold text-foreground">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">{patient.phone}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleStartConsultation(patient)}
                    disabled={loadingPatientId === patient.id}
                    size="lg"
                    className="gap-2"
                    data-testid={`button-start-${patient.id}`}
                  >
                    {loadingPatientId === patient.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Start
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {inConsultation.length > 0 && (
          <Card className="shadow-md border-blue-500 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
            <CardHeader>
              <CardTitle className="text-blue-600 dark:text-blue-400 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Current Consultation
              </CardTitle>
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

        <Card className="shadow-md">
          <CardHeader className="border-b bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950/20 dark:to-blue-950/20">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              Waiting Queue - {department} ({waitingPatients.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {waitingPatients.map(patient => (
              <div key={patient.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-3xl font-bold text-primary">#{patient.queueNumber}</div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{patient.name}</p>
                    <p className="text-sm text-muted-foreground">{patient.phone}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleCallNext(patient)}
                    disabled={loadingPatientId === patient.id}
                    size="lg"
                    className="gap-2 bg-green-600 hover:bg-green-700"
                    data-testid={`button-call-${patient.id}`}
                  >
                    {loadingPatientId === patient.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Phone className="w-5 h-5" />
                        Call
                      </>
                    )}
                  </Button>
                  <Button 
                    onClick={() => handleMarkAway(patient)}
                    disabled={loadingPatientId === patient.id}
                    variant="outline"
                    size="lg"
                    data-testid={`button-mark-away-${patient.id}`}
                  >
                    Away
                  </Button>
                </div>
              </div>
            ))}
            {waitingPatients.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No patients waiting</p>
              </div>
            )}
          </CardContent>
        </Card>

        {awayPatients.length > 0 && (
          <Card className="shadow-md border-amber-500/50">
            <CardHeader>
              <CardTitle className="text-amber-600 dark:text-amber-400">Away Patients ({awayPatients.length})</CardTitle>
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

      <CallAlert
        isOpen={callAlert.open}
        patientName={callAlert.patient?.name || ""}
        patientQueue={callAlert.patient?.queueNumber || 0}
        onAccept={handleAcceptCall}
        onReject={handleRejectCall}
      />
    </div>
  );
}
