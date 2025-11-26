import { useState } from "react";
import CallNotificationModal from "../CallNotificationModal";
import { Button } from "@/components/ui/button";

export default function CallNotificationModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>Show Notification</Button>
      <CallNotificationModal
        isOpen={isOpen}
        queueNumber={42}
        doctorName="Sarah Johnson"
        roomNumber="203"
        onDismiss={() => setIsOpen(false)}
      />
    </div>
  );
}
