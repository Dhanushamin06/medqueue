import PatientStatusCard from "../PatientStatusCard";

export default function PatientStatusCardExample() {
  return (
    <div className="space-y-6">
      <PatientStatusCard
        queueNumber={42}
        status="waiting"
        department="Cardiology"
        estimatedWaitTime={15}
        position={3}
      />
    </div>
  );
}
