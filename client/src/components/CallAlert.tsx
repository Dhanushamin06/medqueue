import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Phone, X } from "lucide-react";

interface CallAlertProps {
  isOpen: boolean;
  patientName: string;
  patientQueue: number;
  onAccept: () => void;
  onReject: () => void;
}

export default function CallAlert({
  isOpen,
  patientName,
  patientQueue,
  onAccept,
  onReject
}: CallAlertProps) {
  useEffect(() => {
    if (isOpen) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 1000;
      oscillator.type = "sine";
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);

      const interval = setInterval(() => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        osc.start(audioContext.currentTime);
        osc.stop(audioContext.currentTime + 0.5);
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [isOpen]);

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="sm:max-w-md border-red-500 bounce-in">
        <AlertDialogHeader className="text-center">
          <div className="mx-auto bg-red-500 rounded-full p-4 w-fit mb-4 pulse-ring">
            <Phone className="w-8 h-8 text-white animate-pulse" />
          </div>
          <AlertDialogTitle className="text-2xl font-bold text-red-600 dark:text-red-400">
            Incoming Call!
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base mt-4 space-y-3">
            <p className="text-4xl font-bold text-foreground">#{patientQueue}</p>
            <p className="text-lg font-medium text-foreground">{patientName}</p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex gap-3 pt-4">
          <AlertDialogCancel onClick={onReject} className="flex-1 gap-2" data-testid="button-reject-call">
            <X className="w-4 h-4" />
            Reject
          </AlertDialogCancel>
          <AlertDialogAction onClick={onAccept} className="flex-1 gap-2 bg-green-600 hover:bg-green-700" data-testid="button-accept-call">
            <Phone className="w-4 h-4" />
            Accept
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
