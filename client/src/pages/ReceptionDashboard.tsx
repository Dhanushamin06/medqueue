import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import QueueCard from "@/components/QueueCard";
import { ArrowLeft, Users, Clock, CheckCircle, Loader2 } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import { registerPatient } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { departments, type Department } from "@shared/schema";

export default function ReceptionDashboard() {
  const { patients, stats, isConnected } = useWebSocket();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    department: "" as Department | ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.department) {
      toast({ title: "Error", description: "Please select a department", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const patient = await registerPatient({
        name: formData.name,
        phone: formData.phone,
        department: formData.department as Department
      });
      toast({ 
        title: "Patient Registered", 
        description: `Queue #${patient.queueNumber} assigned to ${patient.name}` 
      });
      setFormData({ name: "", phone: "", department: "" });
    } catch (error) {
      toast({ 
        title: "Registration Failed", 
        description: error instanceof Error ? error.message : "Could not register patient",
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activePatients = patients.filter(p => p.status !== "completed");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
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
          <Badge variant="outline" className="text-sm">
            <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-green-500" : "bg-red-500"}`} />
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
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
                      disabled={isSubmitting}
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
                      disabled={isSubmitting}
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={formData.department}
                      onValueChange={dept => setFormData({ ...formData, department: dept as Department })}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="department" data-testid="select-department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg" 
                    disabled={isSubmitting}
                    data-testid="button-register"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      "Register Patient"
                    )}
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
                      <p className="text-2xl font-bold" data-testid="text-avg-wait">{stats.avgWaitTime}m</p>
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
                <CardTitle>Current Queue ({activePatients.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {activePatients.map(patient => (
                  <QueueCard
                    key={patient.id}
                    patient={patient}
                  />
                ))}
                {activePatients.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No patients in queue. Register a patient to get started.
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
