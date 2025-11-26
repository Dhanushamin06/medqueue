import QueueCard from "../QueueCard";

export default function QueueCardExample() {
  return (
    <div className="space-y-4 max-w-3xl">
      <QueueCard
        patient={{
          id: "1",
          queueNumber: 42,
          name: "Sarah Johnson",
          department: "Cardiology",
          status: "waiting",
          waitTime: 15,
          phone: "+1 555-0123"
        }}
        showActions
        onCallNext={() => console.log("Call next triggered")}
        onMarkAway={() => console.log("Mark away triggered")}
      />
      <QueueCard
        patient={{
          id: "2",
          queueNumber: 43,
          name: "Michael Chen",
          department: "Orthopedics",
          status: "in-consultation",
          waitTime: 45,
          phone: "+1 555-0124"
        }}
        showActions
        onMarkComplete={() => console.log("Mark complete triggered")}
      />
    </div>
  );
}
