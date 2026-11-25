import AddAppointmentsModal from "@/src/components/add-appointments-modal";
import AppointmentsCard from "@/src/components/appointments-card";
import Card from "@/src/components/card";
import CustomButton from "@/src/components/custom-button";
import FeedbackModal from "@/src/screens/feedback-modal";
import { useClinic } from "@/src/context/clinic-context";
import { Appointment, AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela de ficha detalhada do paciente: exibe dados pessoais, notas clínicas e histórico de consultas
export default function PatientDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    getPatientById,
    deletePatient,
    appointments,
    updateAppointmentStatus,
  } = useClinic();
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Estados para modais de confirmação e feedback
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    appointment: Appointment;
    nextStatus: AppointmentStatus;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deletedAndRedirect, setDeletedAndRedirect] = useState(false);

  const patient = getPatientById(String(id));

  // Tela de erro caso o paciente não seja encontrado
  if (!patient) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-6">
        <Ionicons name="person-outline" size={48} color="#9CA3AF" />
        <Text className="text-lg font-bold text-gray-800 mt-3">
          Paciente não encontrado
        </Text>
        <CustomButton
          title="Voltar"
          className="mt-4 w-40"
          onPress={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  // Filtra todas as consultas pertencentes a este paciente
  const patientAppointments = appointments.filter(
    (a) => a.patientId === patient.id
  );

  // Confirma a mudança rápida de estado numa consulta do histórico
  const handleConfirmQuickStatus = () => {
    if (!pendingStatusChange) return;
    const { appointment, nextStatus } = pendingStatusChange;
    updateAppointmentStatus(appointment.id, nextStatus);
    setPendingStatusChange(null);
    setSuccessMessage(
      nextStatus === "realizada"
        ? `Consulta marcada como realizada.`
        : `Consulta cancelada com sucesso.`
    );
  };

  // Elimina o paciente após confirmação explícita
  const handleConfirmDeletePatient = () => {
    const patientName = patient.name;
    deletePatient(patient.id);
    setShowDeleteConfirm(false);
    setDeletedAndRedirect(true);
    setSuccessMessage(`A ficha de ${patientName} foi removida do sistema.`);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Cartão de Perfil do Paciente */}
        <Card className="bg-white border-gray-200 items-center py-6 mb-4">
          <View className="w-20 h-20 rounded-full bg-blue-100 border border-blue-200 items-center justify-center mb-3">
            <Ionicons name="person" size={38} color="#2563EB" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 text-center">
            {patient.name}
          </Text>
          <Text className="text-sm font-semibold text-gray-500 mt-1">
            {patient.age} anos • Grupo Sanguíneo {patient.bloodType || "N/D"}
          </Text>
        </Card>

        {/* Cartão com Informações de Contacto e Identificação */}
        <Card className="bg-white border-gray-200 mb-4 gap-3">
          <View className="flex-row items-center">
            <Ionicons name="call-outline" size={20} color="#2563EB" />
            <Text className="text-sm font-semibold text-gray-800 ml-3">
              {patient.phone}
            </Text>
          </View>

          <View className="flex-row items-center">
            <Ionicons name="location-outline" size={20} color="#2563EB" />
            <Text className="text-sm font-semibold text-gray-800 ml-3">
              {patient.address}
            </Text>
          </View>

          {patient.bi && (
            <View className="flex-row items-center">
              <Ionicons name="card-outline" size={20} color="#2563EB" />
              <Text className="text-sm font-semibold text-gray-800 ml-3">
                BI: {patient.bi}
              </Text>
            </View>
          )}

          {patient.notes && (
            <View className="pt-2 border-t border-gray-100">
              <Text className="text-xs font-bold uppercase text-gray-500 mb-1">
                Notas Clínicas
              </Text>
              <Text className="text-sm text-gray-700">{patient.notes}</Text>
            </View>
          )}
        </Card>

        {/* Botões de Ação: Agendar Consulta e Eliminar Ficha */}
        <View className="gap-3 mb-6">
          <CustomButton
            title="Agendar Consulta para Paciente"
            leftIcon="calendar-outline"
            onPress={() => setShowScheduleModal(true)}
          />
          <CustomButton
            title="Eliminar Ficha do Paciente"
            variant="danger"
            leftIcon="trash-outline"
            onPress={() => setShowDeleteConfirm(true)}
          />
        </View>

        {/* Histórico de Consultas do Paciente */}
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Consultas deste Paciente ({patientAppointments.length})
        </Text>

        {patientAppointments.length === 0 ? (
          <Card className="items-center py-6 bg-gray-100 border-gray-300 mb-8">
            <Text className="text-gray-600 font-medium">
              Nenhuma consulta registada para este paciente.
            </Text>
          </Card>
        ) : (
          <View className="pb-8">
            {patientAppointments.map((item) => (
              <AppointmentsCard
                key={item.id}
                patientName={item.patientName}
                date={item.date}
                time={item.time}
                doctor={item.doctor}
                specialty={item.specialty}
                status={item.status}
                onPress={() => router.push(`/appointment/${item.id}`)}
                onQuickStatusChange={(nextStatus) =>
                  setPendingStatusChange({ appointment: item, nextStatus })
                }
              />
            ))}
          </View>
        )}

        {/* Modal de Agendamento já pré-selecionado com este paciente */}
        <AddAppointmentsModal
          visible={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          preselectedPatientId={patient.id}
          onSuccess={(msg) => setSuccessMessage(msg)}
        />
      </ScrollView>

      {/* Modal de Confirmação para Eliminar Paciente */}
      <FeedbackModal
        visible={showDeleteConfirm}
        type="warning"
        title="Eliminar Paciente"
        message={`Tem a certeza que deseja remover ${patient.name} da lista de pacientes? Esta ação não pode ser desfeita.`}
        confirmText="Sim, eliminar"
        cancelText="Cancelar"
        confirmVariant="danger"
        onConfirm={handleConfirmDeletePatient}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {/* Modal de Confirmação para Alteração de Estado de Consulta */}
      <FeedbackModal
        visible={Boolean(pendingStatusChange)}
        type={
          pendingStatusChange?.nextStatus === "cancelada" ? "warning" : "confirm"
        }
        title={
          pendingStatusChange?.nextStatus === "cancelada"
            ? "Cancelar Consulta"
            : "Concluir Consulta"
        }
        message={
          pendingStatusChange
            ? pendingStatusChange.nextStatus === "cancelada"
              ? `Deseja cancelar a consulta de ${pendingStatusChange.appointment.patientName}?`
              : `Confirmar que a consulta de ${pendingStatusChange.appointment.patientName} foi realizada?`
            : ""
        }
        confirmText={
          pendingStatusChange?.nextStatus === "cancelada"
            ? "Sim, cancelar"
            : "Sim, confirmar"
        }
        cancelText="Voltar"
        confirmVariant={
          pendingStatusChange?.nextStatus === "cancelada" ? "danger" : "success"
        }
        onConfirm={handleConfirmQuickStatus}
        onCancel={() => setPendingStatusChange(null)}
      />

      {/* Modal de Sucesso */}
      <FeedbackModal
        visible={Boolean(successMessage)}
        type="success"
        title="Operação Concluída"
        message={successMessage || ""}
        confirmText="OK"
        onConfirm={() => {
          setSuccessMessage(null);
          if (deletedAndRedirect) {
            router.back();
          }
        }}
      />
    </SafeAreaView>
  );
}
