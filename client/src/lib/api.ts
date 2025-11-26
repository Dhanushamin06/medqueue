import type { InsertPatient, Patient, PatientStatus } from "@shared/schema";

const API_BASE = "/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }
  return response.json();
}

export async function registerPatient(data: InsertPatient): Promise<Patient> {
  const response = await fetch(`${API_BASE}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<Patient>(response);
}

export async function updatePatientStatus(
  id: string,
  status: PatientStatus,
  extras?: { doctorName?: string; roomNumber?: string }
): Promise<Patient> {
  const response = await fetch(`${API_BASE}/patients/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, ...extras }),
  });
  return handleResponse<Patient>(response);
}

export async function getPatients(): Promise<Patient[]> {
  const response = await fetch(`${API_BASE}/patients`);
  return handleResponse<Patient[]>(response);
}

export async function getPatientByQueue(queueNumber: number): Promise<Patient> {
  const response = await fetch(`${API_BASE}/patients/queue/${queueNumber}`);
  return handleResponse<Patient>(response);
}

export async function getPatientsByDepartment(department: string): Promise<Patient[]> {
  const response = await fetch(`${API_BASE}/patients/department/${encodeURIComponent(department)}`);
  return handleResponse<Patient[]>(response);
}
