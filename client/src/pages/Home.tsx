import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Stethoscope, User } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-foreground">MedQueueNet</h1>
          <p className="text-lg text-muted-foreground">
            Hospital Queue Management System
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover-elevate">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>Reception</CardTitle>
              <CardDescription>
                Register patients and manage queue flow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/reception">
                <Button className="w-full" size="lg" data-testid="button-reception">
                  Access Reception
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                <Stethoscope className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>Doctor</CardTitle>
              <CardDescription>
                View queue and call patients for consultation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/doctor">
                <Button className="w-full" size="lg" data-testid="button-doctor">
                  Access Doctor View
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                <User className="w-8 h-8 text-primary" />
              </div>
              <CardTitle>Patient</CardTitle>
              <CardDescription>
                Check your queue status and position
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/patient">
                <Button className="w-full" size="lg" data-testid="button-patient">
                  Access Patient View
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <p>Local network synchronization • No internet required</p>
        </div>
      </div>
    </div>
  );
}
