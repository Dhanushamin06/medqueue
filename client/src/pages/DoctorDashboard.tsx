import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import QueueCard, { type QueuePatient } from "@/components/QueueCard";
import { ArrowLeft, Users, Clock } from "lucide-react";

//todo: remove mock functionality
const mockPatients: QueuePatient[] = [
  { id: "1", queueNumber: 42, name: "Sarah Johnson", department: "Cardiology", status: "waiting", waitTime: 15, phone: "+1 555-0123" },
  { id: "2", queueNumber: 43, name: "Michael Chen", department: "Cardiology", status: "waiting", waitTime: 45, phone: "+1 555-0124" },
  { id: "3", queueNumber: 44, name: "Emily Davis", department: "Cardiology", status: "waiting", waitTime: 5, phone: "+1 555-0125" },
  { id: "4", queueNumber: 45, name: "James Wilson", department: "Cardiology", status: "away", waitTime: 30, phone: "+1 555-0126" },
];

export default function DoctorDashboard() {
  const [patients, setPatients] = useState<QueuePatient[]>(mockPatients);
  const [department, setDepartment] = useState("Cardiology");
  const [currentPatient, setCurrentPatient] = useState<QueuePatient | null>(null);

  const handleCallNext = (patient: QueuePatient) => {
    setPatients(patients.map(p => 
      p.id === patient.id ? { ...p, status: "in-consultation" as const } : p
    ));
    setCurrentPatient({ ...patient, status: "in-consultation" });
    console.log("Called patient:", patient.name);
  };

  const handleMarkComplete = (patient: QueuePatient) => {
    setPatients(patients.map(p => 
      p.id === patient.id ? { ...p, status: "completed" as const } : p
    ));
    if (currentPatient?.id === patient.id) {
      setCurrentPatient(null);
    }
    console.log("Completed consultation:", patient.name);
  };

  const handleMarkAway = (patient: QueuePatient) => {
    setPatients(patients.map(p => 
      p.id === patient.id ? { ...p, status: "away" as const } : p
    ));
    console.log("Marked patient as away:", patient.name);
  };

  const waitingPatients = patients.filter(p => p.status === "waiting");
  const inConsultation = patients.filter(p => p.status === "in-consultation");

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
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="w-48" data-testid="select-department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cardiology">Cardiology</SelectItem>
                  <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                  <SelectItem value="Neurology">Neurology</SelectItem>
                  <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                Connected
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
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
                    {patients.filter(p => p.status === "completed").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Completed Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {currentPatient && (
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="text-primary">Current Patient</CardTitle>
            </CardHeader>
            <CardContent>
              <QueueCard
                patient={currentPatient}
                showActions
                onMarkComplete={() => handleMarkComplete(currentPatient)}
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Waiting Queue - {department}</CardTitle>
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
                No patients waiting in queue
              </div>
            )}
          </CardContent>
        </Card>

        {patients.filter(p => p.status === "away").length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Away Patients</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {patients.filter(p => p.status === "away").map(patient => (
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
