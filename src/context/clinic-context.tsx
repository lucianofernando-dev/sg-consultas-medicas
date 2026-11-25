import { INITIAL_APPOINTMENTS, INITIAL_PATIENTS } from "@/src/data/mock-data";
import { Appointment, AppointmentStatus, Patient } from "@/src/types";
import React, { createContext, useContext, useState } from "react";

// Contrato de dados e ações expostas pelo contexto global da clínica
interface ClinicContextData {
  patients: Patient[];
  appointments: Appointment[];
  addPatient: (patient: Omit<Patient, "id" | "createdAt">) => Patient;
  updatePatient: (id: string, data: Partial<Omit<Patient, "id" | "createdAt">>) => void;
  deletePatient: (id: string) => void;
  getPatientById: (id: string) => Patient | undefined;
  addAppointment: (appointment: Omit<Appointment, "id">) => Appointment;
  updateAppointment: (id: string, data: Partial<Omit<Appointment, "id">>) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  cancelAppointment: (id: string) => void;
  getAppointmentById: (id: string) => Appointment | undefined;
}

// Criação do contexto React para partilha de estado entre todas as telas
const ClinicContext = createContext<ClinicContextData>({} as ClinicContextData);

// Provedor global que mantém pacientes e consultas em memória durante a sessão
export const ClinicProvider = ({ children }: { children: React.ReactNode }) => {
  // Estados principais inicializados com dados simulados
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  // Regista um novo paciente gerando ID único baseado no timestamp e data atual
  const addPatient = (patientData: Omit<Patient, "id" | "createdAt">): Patient => {
    const newPatient: Patient = {
      ...patientData,
      id: `p${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  };

  // Atualiza os dados de um paciente existente e sincroniza o nome nas consultas associadas
  const updatePatient = (
    id: string,
    data: Partial<Omit<Patient, "id" | "createdAt">>
  ) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
    if (data.name) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.patientId === id ? { ...a, patientName: data.name! } : a
        )
      );
    }
  };

  // Remove um paciente da lista pelo ID
  const deletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  // Procura um paciente específico pelo ID
  const getPatientById = (id: string) => patients.find((p) => p.id === id);

  // Cria uma nova consulta médica e adiciona ao topo da lista
  const addAppointment = (
    appointmentData: Omit<Appointment, "id">
  ): Appointment => {
    const newAppointment: Appointment = {
      ...appointmentData,
      id: `a${Date.now()}`,
    };
    setAppointments((prev) => [newAppointment, ...prev]);
    return newAppointment;
  };

  // Atualiza os campos de uma consulta existente
  const updateAppointment = (
    id: string,
    data: Partial<Omit<Appointment, "id">>
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...data } : a))
    );
  };

  // Altera rapidamente o estado (agendada, realizada, cancelada) de uma consulta
  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  };

  // Atalho semântico para marcar uma consulta como cancelada
  const cancelAppointment = (id: string) => {
    updateAppointmentStatus(id, "cancelada");
  };

  // Procura uma consulta específica pelo ID
  const getAppointmentById = (id: string) =>
    appointments.find((a) => a.id === id);

  return (
    <ClinicContext.Provider
      value={{
        patients,
        appointments,
        addPatient,
        updatePatient,
        deletePatient,
        getPatientById,
        addAppointment,
        updateAppointment,
        updateAppointmentStatus,
        cancelAppointment,
        getAppointmentById,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

// Hook personalizado para consumir o contexto da clínica de forma simples
export const useClinic = () => useContext(ClinicContext);
