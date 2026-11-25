// Estados possíveis para uma consulta médica no sistema
export type AppointmentStatus = "agendada" | "realizada" | "cancelada";

// Interface que representa os dados cadastrais de um paciente
export interface Patient {
  id: string;
  name: string;
  age: number;
  phone: string;
  address: string;
  bi?: string;
  bloodType?: string;
  notes?: string;
  createdAt: string;
}

// Interface que representa um agendamento de consulta médica
export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctor: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: AppointmentStatus;
  notes?: string;
}
