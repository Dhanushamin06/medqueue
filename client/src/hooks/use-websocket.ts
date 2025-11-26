import { useState, useEffect, useCallback, useRef } from "react";
import type { Patient, QueueStats, WebSocketMessage } from "@shared/schema";

interface UseWebSocketResult {
  patients: Patient[];
  stats: QueueStats;
  isConnected: boolean;
  lastCalledPatient: Patient | null;
  clearLastCalledPatient: () => void;
  requestSync: () => void;
}

const defaultStats: QueueStats = {
  total: 0,
  waiting: 0,
  inConsultation: 0,
  completed: 0,
  avgWaitTime: 0,
};

export function useWebSocket(): UseWebSocketResult {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [stats, setStats] = useState<QueueStats>(defaultStats);
  const [isConnected, setIsConnected] = useState(false);
  const [lastCalledPatient, setLastCalledPatient] = useState<Patient | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        
        switch (message.type) {
          case "QUEUE_UPDATE":
            setPatients(message.patients);
            setStats(message.stats);
            break;
          case "PATIENT_REGISTERED":
            setPatients((prev) => [...prev, message.patient].sort((a, b) => a.queueNumber - b.queueNumber));
            break;
          case "PATIENT_CALLED":
            setLastCalledPatient(message.patient);
            setPatients((prev) =>
              prev.map((p) => (p.id === message.patient.id ? message.patient : p))
            );
            break;
          case "PATIENT_STATUS_CHANGED":
          case "PATIENT_COMPLETED":
            setPatients((prev) =>
              prev.map((p) => (p.id === message.patient.id ? message.patient : p))
            );
            break;
          case "PONG":
            break;
        }
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
      wsRef.current = null;
      
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log("Attempting to reconnect...");
        connect();
      }, 3000);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const requestSync = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "SYNC_REQUEST" }));
    }
  }, []);

  const clearLastCalledPatient = useCallback(() => {
    setLastCalledPatient(null);
  }, []);

  return {
    patients,
    stats,
    isConnected,
    lastCalledPatient,
    clearLastCalledPatient,
    requestSync,
  };
}
