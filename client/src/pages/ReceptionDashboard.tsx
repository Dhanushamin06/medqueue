import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import QueueCard, { type QueuePatient } from "@/components/QueueCard";
import { ArrowLeft, Users, Clock, CheckCircle } from "lucide-react";

//todo: remove mock functionality
const mockPatients: QueuePatient[] = [
  { id: "1", queueNumber: 42, name: "Sarah Johnson", department: "Cardiology", status: "waiting", waitTime: 15, phone: "+1 555-0123" },
  { id: "2", queueNumber: 43, name: "Michael Chen", department: "Orthopedics", status: "in-consultation", waitTime: 45, phone: "+1 555-0124" },
  { id: "3", queueNumber: 44, name: "Emily Davis", department: "Cardiology", status: "waiting", waitTime: 5, phone: "+1 555-0125" },
  { id: "4", queueNumber: 45, name: "James Wilson", department: "Neurology", status: "away", waitTime: 30, phone: "+1 555-0126" },
];

export default function ReceptionDashboard() {
  const [patients, setPatients] = useState<QueuePatient[]>(mockPatients);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    department: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPatient: QueuePatient = {
      id: String(patients.length + 1),
      queueNumber: Math.max(...patients.map(p => p.queueNumber), 0) + 1,
      name: formData.name,
      department: formData.department,
      status: "waiting",
      waitTime: 0,
      phone: formData.phone
    };
    setPatients([...patients, newPatient]);
    setFormData({ name: "", phone: "", department: "" });
    console.log("Patient registered:", newPatient);
  };

  const stats = {
    total: patients.length,
    waiting: patients.filter(p => p.status === "waiting").length,
    completed: patients.filter(p => p.status === "completed").length,
    avgWait: Math.round(patients.reduce((sum, p) => sum + p.waitTime, 0) / patients.length) || 0
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Reception Dashboard</h1>
              <p className="text-sm text-muted-foreground">Register and manage patient queue</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
              Connected
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Register New Patient</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Patient Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter full name"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="input-patient-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 555-0000"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      required
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={formData.department}
                      onValueChange={dept => setFormData({ ...formData, department: dept })}
                      required
                    >
                      <SelectTrigger id="department" data-testid="select-department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cardiology">Cardiology</SelectItem>
                        <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                        <SelectItem value="Neurology">Neurology</SelectItem>
                        <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                        <SelectItem value="General Medicine">General Medicine</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full" size="lg" data-testid="button-register">
                    Register Patient
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 rounded-md p-2">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" data-testid="text-total-patients">{stats.total}</p>
                      <p className="text-xs text-muted-foreground">Total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 dark:bg-blue-950 rounded-md p-2">
                      <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" data-testid="text-waiting-patients">{stats.waiting}</p>
                      <p className="text-xs text-muted-foreground">Waiting</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 dark:bg-green-950 rounded-md p-2">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" data-testid="text-completed-patients">{stats.completed}</p>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-100 dark:bg-amber-950 rounded-md p-2">
                      <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold" data-testid="text-avg-wait">{stats.avgWait}m</p>
                      <p className="text-xs text-muted-foreground">Avg Wait</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Card>
              <CardHeader>
                <CardTitle>Current Queue</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {patients.map(patient => (
                  <QueueCard
                    key={patient.id}
                    patient={patient}
                  />
                ))}
                {patients.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No patients in queue
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
