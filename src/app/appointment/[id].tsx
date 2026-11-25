import AddAppointmentsModal from "@/src/components/add-appointments-modal";
import Card from "@/src/components/card";
import CustomButton from "@/src/components/custom-button";
import FeedbackModal from "@/src/screens/feedback-modal";
import StatusBadge from "@/src/components/status-badge";
import { useClinic } from "@/src/context/clinic-context";
import { AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela de detalhes de uma consulta específica: permite editar dados, mudar estado e cancelar
export default function AppointmentDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getAppointmentById, updateAppointmentStatus, getPatientById } =
    useClinic();
  const [showEditModal, setShowEditModal] = useState(false);

  // Estados dos modais de confirmação e feedback
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<AppointmentStatus | null>(
    null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const appointment = getAppointmentById(String(id));

  // Tela de erro caso o ID da consulta não exista
  if (!appointment) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-6">
        <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
        <Text className="text-lg font-bold text-gray-800 mt-3">
          Consulta não encontrada
        </Text>
        <CustomButton
          title="Voltar"
          className="mt-4 w-40"
          onPress={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const patient = getPatientById(appointment.patientId);

  // Confirma o cancelamento definitivo da consulta via modal personalizado
  const handleConfirmCancel = () => {
    updateAppointmentStatus(appointment.id, "cancelada");
    setShowCancelModal(false);
    setSuccessMessage(
      `A consulta de ${appointment.patientName} foi cancelada com sucesso.`
    );
  };

  // Confirma a alteração de estado selecionada nos botões de estado
  const handleConfirmStatusChange = () => {
    if (!pendingStatus) return;
    updateAppointmentStatus(appointment.id, pendingStatus);
    const labelMap: Record<AppointmentStatus, string> = {
      agendada: "Agendada",
      realizada: "Realizada",
      cancelada: "Cancelada",
    };
    setPendingStatus(null);
    setSuccessMessage(
      `Estado alterado para "${labelMap[pendingStatus]}" com sucesso.`
    );
  };

  // Formata a data ISO para DD/MM/AAAA
  const formatDate = (isoDate: string) => {
    const parts = isoDate.split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : isoDate;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["bottom"]}>
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da Consulta com código, selo de estado, especialidade, médico e horário */}
        <Card className="bg-white border-gray-200 mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-xs font-bold uppercase text-gray-500">
              Agendamento #{appointment.id.toUpperCase()}
            </Text>
            <StatusBadge status={appointment.status} />
          </View>

          <Text className="text-2xl font-bold text-gray-900">
            {appointment.specialty}
          </Text>
          <Text className="text-base font-semibold text-blue-600 mt-0.5">
            {appointment.doctor}
          </Text>

          <View className="flex-row items-center mt-4 pt-4 border-t border-gray-100 gap-6">
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={18} color="#4B5563" />
              <Text className="text-sm font-bold text-gray-800 ml-1.5">
                {formatDate(appointment.date)}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={18} color="#4B5563" />
              <Text className="text-sm font-bold text-gray-800 ml-1.5">
                {appointment.time}
              </Text>
            </View>
          </View>
        </Card>

        {/* Cartão clicável com os dados do paciente */}
        <Card
          onPress={
            patient ? () => router.push(`/patient/${patient.id}`) : undefined
          }
          className="bg-gray-100 border-gray-300 mb-4 flex-row items-center justify-between"
        >
          <View className="flex-row items-center flex-1">
            <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center mr-3">
              <Ionicons name="person" size={24} color="#2563EB" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold uppercase text-gray-500">
                Paciente
              </Text>
              <Text className="text-lg font-bold text-gray-900">
                {appointment.patientName}
              </Text>
              {patient && (
                <Text className="text-xs font-medium text-gray-600">
                  {patient.age} anos • Tel: {patient.phone}
                </Text>
              )}
            </View>
          </View>
          {patient && (
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          )}
        </Card>

        {/* Cartão de Observações */}
        <Card className="bg-white border-gray-200 mb-5">
          <Text className="text-sm font-bold text-gray-800 mb-1">
            Observações Clínicas / Recepção
          </Text>
          <Text className="text-sm text-gray-600 leading-5">
            {appointment.notes || "Sem observações registadas."}
          </Text>
        </Card>

        {/* Seletor de Alteração Rápida de Estado */}
        <Text className="text-sm font-bold text-gray-800 mb-2 ml-1">
          Alterar Estado do Agendamento
        </Text>
        <View className="flex-row gap-2 mb-6">
          {(["agendada", "realizada", "cancelada"] as AppointmentStatus[]).map(
            (st) => {
              const isCurrent = appointment.status === st;
              const labels: Record<AppointmentStatus, string> = {
                agendada: "Agendada",
                realizada: "Realizada",
                cancelada: "Cancelada",
              };
              return (
                <TouchableOpacity
                  key={st}
                  onPress={() => {
                    if (!isCurrent) setPendingStatus(st);
                  }}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    isCurrent
                      ? "bg-blue-600 border-blue-600"
                      : "bg-white border-gray-300"
                  }`}
                >
                  <Text
                    className={`font-bold text-xs ${
                      isCurrent ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {labels[st]}
                  </Text>
                </TouchableOpacity>
              );
            }
          )}
        </View>

        {/* Ações Principais: Editar e Cancelar */}
        <View className="gap-3 pb-8">
          <CustomButton
            title="Editar Agendamento"
            variant="primary"
            leftIcon="create-outline"
            onPress={() => setShowEditModal(true)}
          />

          {appointment.status !== "cancelada" && (
            <CustomButton
              title="Cancelar Agendamento"
              variant="danger"
              leftIcon="close-circle-outline"
              onPress={() => setShowCancelModal(true)}
            />
          )}
        </View>

        {/* Modal de Edição da Consulta */}
        <AddAppointmentsModal
          visible={showEditModal}
          onClose={() => setShowEditModal(false)}
          editingAppointment={appointment}
          onSuccess={(msg) => setSuccessMessage(msg)}
        />
      </ScrollView>

      {/* Modal de Confirmação para Cancelar Consulta */}
      <FeedbackModal
        visible={showCancelModal}
        type="warning"
        title="Cancelar Consulta"
        message={`Tem a certeza que deseja cancelar a consulta de ${appointment.patientName}?`}
        confirmText="Sim, cancelar"
        cancelText="Não"
        confirmVariant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setShowCancelModal(false)}
      />

      {/* Modal de Confirmação para Alteração de Estado */}
      <FeedbackModal
        visible={Boolean(pendingStatus)}
        type={pendingStatus === "cancelada" ? "warning" : "confirm"}
        title="Alterar Estado"
        message={
          pendingStatus
            ? `Deseja alterar o estado da consulta para "${
                pendingStatus === "agendada"
                  ? "Agendada"
                  : pendingStatus === "realizada"
                  ? "Realizada"
                  : "Cancelada"
              }"?`
            : ""
        }
        confirmText="Confirmar"
        cancelText="Voltar"
        confirmVariant={pendingStatus === "cancelada" ? "danger" : "primary"}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setPendingStatus(null)}
      />

      {/* Modal de Sucesso */}
      <FeedbackModal
        visible={Boolean(successMessage)}
        type="success"
        title="Atualização Concluída"
        message={successMessage || ""}
        confirmText="OK"
        onConfirm={() => setSuccessMessage(null)}
      />
    </SafeAreaView>
  );
}
