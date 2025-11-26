import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

interface CallNotificationModalProps {
  isOpen: boolean;
  queueNumber: number;
  doctorName: string;
  roomNumber: string;
  onDismiss: () => void;
}

export default function CallNotificationModal({
  isOpen,
  queueNumber,
  doctorName,
  roomNumber,
  onDismiss
}: CallNotificationModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onDismiss}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit animate-pulse">
            <Bell className="w-12 h-12 text-primary" />
          </div>
          <DialogTitle className="text-3xl font-bold" data-testid="text-notification-title">
            YOU ARE CALLED!
          </DialogTitle>
          <DialogDescription className="text-center space-y-3">
            <div className="text-6xl font-bold text-primary" data-testid="text-notification-queue">
              #{queueNumber}
            </div>
            <div className="text-lg space-y-1">
              <p className="font-medium" data-testid="text-doctor-name">
                Dr. {doctorName}
              </p>
              <p className="text-muted-foreground" data-testid="text-room-number">
                Room {roomNumber}
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <Button 
          onClick={onDismiss} 
          className="w-full"
          size="lg"
          data-testid="button-dismiss-notification"
        >
          Got it!
        </Button>
      </DialogContent>
    </Dialog>
  );
}
