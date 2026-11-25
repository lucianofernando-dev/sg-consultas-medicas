import { useClinic } from "@/src/context/clinic-context";
import { DOCTORS, SPECIALTIES } from "@/src/data/mock-data";
import { Appointment, AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CustomButton from "./custom-button";
import FeedbackModal from "../screens/feedback-modal";
import { InputForm } from "./input";

interface AddAppointmentsModalProps {
  visible: boolean; // Controla a visibilidade do modal
  onClose: () => void; // Fecha o modal
  editingAppointment?: Appointment | null; // Quando preenchido, ativa o modo de edição
  preselectedPatientId?: string; // Pré-seleciona um paciente (usado na ficha do paciente)
  onSuccess?: (message: string) => void; // Notifica a tela pai após agendar/atualizar
}

// Modal de formulário para criação ou edição de consultas médicas
export const AddAppointmentsModal = ({
  visible,
  onClose,
  editingAppointment = null,
  preselectedPatientId,
  onSuccess,
}: AddAppointmentsModalProps) => {
  const { patients, appointments, addAppointment, updateAppointment } = useClinic();

  // Estados do formulário de agendamento
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [doctor, setDoctor] = useState<string>(DOCTORS[0].name);
  const [specialty, setSpecialty] = useState<string>(SPECIALTIES[0]);
  const [date, setDate] = useState<string>("2026-11-25");
  const [time, setTime] = useState<string>("10:00");
  const [status, setStatus] = useState<AppointmentStatus>("agendada");
  const [notes, setNotes] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Estado do modal de erro para campos inválidos ou conflito de horário
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);

  // Preenche os campos no modo de edição ou inicializa valores padrão ao criar
  useEffect(() => {
    if (visible) {
      if (editingAppointment) {
        setSelectedPatientId(editingAppointment.patientId);
        setDoctor(editingAppointment.doctor);
        setSpecialty(editingAppointment.specialty);
        setDate(editingAppointment.date);
        setTime(editingAppointment.time);
        setStatus(editingAppointment.status);
        setNotes(editingAppointment.notes || "");
      } else {
        setSelectedPatientId(
          preselectedPatientId || (patients[0] ? patients[0].id : "")
        );
        setDoctor(DOCTORS[0].name);
        setSpecialty(DOCTORS[0].specialty);
        setDate("2026-11-25");
        setTime("10:00");
        setStatus("agendada");
        setNotes("");
      }
      setErrors({});
    }
  }, [visible, editingAppointment, preselectedPatientId, patients]);

  // Valida formato de data/hora, verifica conflito de horário e guarda o agendamento
  const handleSave = () => {
    const newErrors: { [key: string]: string } = {};
    if (!selectedPatientId)
      newErrors.patient = "Selecione um paciente registado.";
    if (!doctor.trim()) newErrors.doctor = "Informe o nome do médico.";
    if (!date.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date.trim()))
      newErrors.date = "Use o formato AAAA-MM-DD (ex: 2026-11-25).";
    if (!time.trim() || !/^\d{2}:\d{2}$/.test(time.trim()))
      newErrors.time = "Use o formato HH:MM (ex: 10:30).";

    // Validação adicional de valores reais de mês/dia e hora/minuto
    if (!newErrors.date) {
      const [, m, d] = date.trim().split("-").map(Number);
      if (m < 1 || m > 12 || d < 1 || d > 31) {
        newErrors.date = "Data inválida. Verifique o mês e o dia.";
      }
    }
    if (!newErrors.time) {
      const [hh, mm] = time.trim().split(":").map(Number);
      if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
        newErrors.time = "Hora inválida. Use valores entre 00:00 e 23:59.";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setErrorModalMessage(
        "Existem campos inválidos ou por preencher. Verifique os dados da consulta."
      );
      return;
    }

    // Verifica se o mesmo médico já tem outra consulta ativa na mesma data e hora
    const hasConflict = appointments.some(
      (a) =>
        a.id !== editingAppointment?.id &&
        a.status !== "cancelada" &&
        a.doctor.toLowerCase() === doctor.trim().toLowerCase() &&
        a.date === date.trim() &&
        a.time === time.trim()
    );

    if (hasConflict) {
      setErrorModalMessage(
        `${doctor.trim()} já possui uma consulta agendada para ${date.trim()} às ${time.trim()}. Escolha outro horário.`
      );
      return;
    }

    const patientObj = patients.find((p) => p.id === selectedPatientId);
    const patientName = patientObj ? patientObj.name : "Paciente";

    if (editingAppointment) {
      updateAppointment(editingAppointment.id, {
        patientId: selectedPatientId,
        patientName,
        doctor: doctor.trim(),
        specialty: specialty.trim(),
        date: date.trim(),
        time: time.trim(),
        status,
        notes: notes.trim() || undefined,
      });
      onClose();
      if (onSuccess) {
        onSuccess(`Consulta de ${patientName} atualizada com sucesso.`);
      }
    } else {
      addAppointment({
        patientId: selectedPatientId,
        patientName,
        doctor: doctor.trim(),
        specialty: specialty.trim(),
        date: date.trim(),
        time: time.trim(),
        status,
        notes: notes.trim() || undefined,
      });
      onClose();
      if (onSuccess) {
        onSuccess(`Consulta marcada para ${patientName} com ${doctor.trim()}.`);
      }
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-black/50 justify-center items-center px-5"
      >
        <View className="w-full max-h-[90%] bg-white rounded-2xl p-5 shadow-xl">
          {/* Cabeçalho do Modal */}
          <View className="flex-row items-center justify-between pb-4 mb-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              {editingAppointment ? "Editar Consulta" : "Agendar Nova Consulta"}
            </Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Seleção horizontal de Paciente */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
                Paciente *
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {patients.map((p) => {
                    const isSelected = p.id === selectedPatientId;
                    return (
                      <TouchableOpacity
                        key={p.id}
                        onPress={() => {
                          setSelectedPatientId(p.id);
                          if (errors.patient)
                            setErrors({ ...errors, patient: "" });
                        }}
                        className={`px-3.5 py-2.5 rounded-xl border flex-row items-center ${
                          isSelected
                            ? "bg-blue-600 border-blue-600"
                            : "bg-gray-100 border-gray-300"
                        }`}
                      >
                        <Ionicons
                          name="person"
                          size={14}
                          color={isSelected ? "#FFFFFF" : "#4B5563"}
                        />
                        <Text
                          className={`font-bold text-sm ml-1.5 ${
                            isSelected ? "text-white" : "text-gray-800"
                          }`}
                        >
                          {p.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
              {errors.patient && (
                <Text className="text-xs font-medium text-red-500 mt-1 ml-1">
                  {errors.patient}
                </Text>
              )}
            </View>

            {/* Seleção Rápida de Médico (preenche especialidade automaticamente) */}
            <View className="mb-3">
              <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
                Médico Responsável *
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2 mb-2">
                  {DOCTORS.map((doc) => {
                    const isSelected = doctor === doc.name;
                    return (
                      <TouchableOpacity
                        key={doc.name}
                        onPress={() => {
                          setDoctor(doc.name);
                          setSpecialty(doc.specialty);
                        }}
                        className={`px-3 py-2 rounded-xl border ${
                          isSelected
                            ? "bg-blue-50 border-blue-600"
                            : "bg-gray-100 border-gray-300"
                        }`}
                      >
                        <Text
                          className={`font-bold text-xs ${
                            isSelected ? "text-blue-700" : "text-gray-700"
                          }`}
                        >
                          {doc.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
              <InputForm
                placeholder="Nome do Médico"
                leftIcon="medical-outline"
                value={doctor}
                onChangeText={setDoctor}
                error={errors.doctor}
              />
            </View>

            {/* Seleção de Especialidade */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
                Especialidade
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {SPECIALTIES.map((spec) => {
                    const isSelected = specialty === spec;
                    return (
                      <TouchableOpacity
                        key={spec}
                        onPress={() => setSpecialty(spec)}
                        className={`px-3 py-2 rounded-xl border ${
                          isSelected
                            ? "bg-emerald-600 border-emerald-600"
                            : "bg-gray-100 border-gray-300"
                        }`}
                      >
                        <Text
                          className={`font-bold text-xs ${
                            isSelected ? "text-white" : "text-gray-700"
                          }`}
                        >
                          {spec}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            {/* Campos de Data e Hora */}
            <View className="flex-row gap-3">
              <View className="flex-1">
                <InputForm
                  label="Data (AAAA-MM-DD) *"
                  placeholder="2026-11-25"
                  leftIcon="calendar-outline"
                  value={date}
                  onChangeText={(t) => {
                    setDate(t);
                    if (errors.date) setErrors({ ...errors, date: "" });
                  }}
                  error={errors.date}
                />
              </View>
              <View className="w-[40%]">
                <InputForm
                  label="Hora *"
                  placeholder="10:30"
                  leftIcon="time-outline"
                  value={time}
                  onChangeText={(t) => {
                    setTime(t);
                    if (errors.time) setErrors({ ...errors, time: "" });
                  }}
                  error={errors.time}
                />
              </View>
            </View>

            {/* Seleção de Estado Inicial da Consulta */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
                Estado da Consulta
              </Text>
              <View className="flex-row gap-2">
                {(["agendada", "realizada", "cancelada"] as AppointmentStatus[]).map(
                  (st) => {
                    const active = status === st;
                    const labelMap: Record<AppointmentStatus, string> = {
                      agendada: "Agendada",
                      realizada: "Realizada",
                      cancelada: "Cancelada",
                    };
                    return (
                      <TouchableOpacity
                        key={st}
                        onPress={() => setStatus(st)}
                        className={`flex-1 py-2.5 rounded-xl border items-center ${
                          active
                            ? "bg-blue-600 border-blue-600"
                            : "bg-gray-100 border-gray-300"
                        }`}
                      >
                        <Text
                          className={`font-bold text-xs ${
                            active ? "text-white" : "text-gray-700"
                          }`}
                        >
                          {labelMap[st]}
                        </Text>
                      </TouchableOpacity>
                    );
                  }
                )}
              </View>
            </View>

            {/* Observações adicionais */}
            <InputForm
              label="Motivo / Observações (Opcional)"
              placeholder="Sintomas, exames a apresentar..."
              leftIcon="document-text-outline"
              value={notes}
              onChangeText={setNotes}
            />
          </ScrollView>

          {/* Rodapé com botões Cancelar e Agendar/Atualizar */}
          <View className="flex-row gap-3 mt-4 pt-3 border-t border-gray-100">
            <View className="flex-1">
              <CustomButton
                title="Cancelar"
                variant="secondary"
                onPress={onClose}
              />
            </View>
            <View className="flex-1">
              <CustomButton
                title={editingAppointment ? "Atualizar" : "Agendar"}
                variant="primary"
                leftIcon="checkmark-circle-outline"
                onPress={handleSave}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Erro para campos inválidos ou conflito de horário */}
      <FeedbackModal
        visible={Boolean(errorModalMessage)}
        type="error"
        title="Erro no Agendamento"
        message={errorModalMessage || ""}
        confirmText="Entendi"
        onConfirm={() => setErrorModalMessage(null)}
      />
    </Modal>
  );
};

export default AddAppointmentsModal;
