import AddAppointmentsModal from "@/src/components/add-appointments-modal";
import AppointmentsCard from "@/src/components/appointments-card";
import Card from "@/src/components/card";
import CustomButton from "@/src/components/custom-button";
import FeedbackModal from "@/src/screens/feedback-modal";
import { useClinic } from "@/src/context/clinic-context";
import { Appointment, AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela inicial (Dashboard): apresenta indicadores resumidos, botão de agendamento rápido e próximas consultas
export default function Index() {
  const { appointments, patients, updateAppointmentStatus } = useClinic();
  const [showAddForm, setShowAddForm] = useState(false);

  // Estados para modais de confirmação e feedback de sucesso
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    appointment: Appointment;
    nextStatus: AppointmentStatus;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Contadores dinâmicos calculados a partir do estado global
  const scheduledCount = appointments.filter(
    (a) => a.status === "agendada",
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "realizada",
  ).length;
  const canceledCount = appointments.filter(
    (a) => a.status === "cancelada",
  ).length;

  // Seleciona até 3 próximas consultas com estado "agendada"
  const upcomingAppointments = appointments
    .filter((a) => a.status === "agendada")
    .slice(0, 3);

  // Executa a alteração de estado após confirmação do utilizador
  const handleConfirmQuickStatus = () => {
    if (!pendingStatusChange) return;
    const { appointment, nextStatus } = pendingStatusChange;
    updateAppointmentStatus(appointment.id, nextStatus);
    setPendingStatusChange(null);
    setSuccessMessage(
      nextStatus === "realizada"
        ? `Consulta de ${appointment.patientName} marcada como realizada.`
        : `Consulta de ${appointment.patientName} foi cancelada.`,
    );
  };

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50"
      edges={["top", "left", "right"]}
    >
      <ScrollView
        className="flex-1 px-5 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho com título e atalho para o total de pacientes */}
        <View className="flex-row items-center justify-between mb-5 mt-1">
          <View>
            <Text className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Recepção Clínica
            </Text>
            <Text className="text-2xl font-bold text-gray-900">
              Painel de Gestão
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/patient")}
            className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-xl flex-row items-center"
          >
            <Ionicons name="people" size={18} color="#2563EB" />
            <Text className="text-blue-700 font-bold text-xs ml-1.5">
              {patients.length} Pacientes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Cards de Resumo (Agendadas e Realizadas) */}
        <View className="flex-row justify-between mb-4">
          <Card className="w-[48%] bg-blue-50/70 border-blue-100">
            <View className="w-10 h-10 rounded-xl bg-blue-100 items-center justify-center mb-3">
              <Ionicons name="calendar" size={20} color="#2563EB" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-0.5">
              {scheduledCount}
            </Text>
            <Text className="text-gray-600 font-medium text-sm">
              Consultas agendadas
            </Text>
          </Card>

          <Card className="w-[48%] bg-emerald-50/70 border-emerald-100">
            <View className="w-10 h-10 rounded-xl bg-emerald-100 items-center justify-center mb-3">
              <Ionicons
                name="checkmark-done-circle"
                size={20}
                color="#059669"
              />
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-0.5">
              {completedCount}
            </Text>
            <Text className="text-gray-600 font-medium text-sm">
              Consultas realizadas
            </Text>
          </Card>
        </View>

        {/* Barra Secundária de Estatísticas (Canceladas) */}
        <Card className="bg-white border-gray-200 flex-row items-center justify-between mb-6 py-3">
          <View className="flex-row items-center">
            <View className="w-9 h-9 rounded-xl bg-red-100 items-center justify-center mr-3">
              <Ionicons name="close-circle" size={18} color="#DC2626" />
            </View>
            <View>
              <Text className="text-sm font-bold text-gray-900">
                Consultas Canceladas
              </Text>
              <Text className="text-xs text-gray-500">
                Total registado no sistema
              </Text>
            </View>
          </View>
          <Text className="text-xl font-bold text-red-600">
            {canceledCount}
          </Text>
        </Card>

        {/* Botão de Ação Principal: Marcar Nova Consulta */}
        <CustomButton
          title="Marcar nova consulta"
          leftIcon="add-circle-outline"
          size="lg"
          className="mb-7"
          onPress={() => setShowAddForm(true)}
        />

        {/* Modal de Agendamento de Consulta */}
        <AddAppointmentsModal
          visible={showAddForm}
          onClose={() => setShowAddForm(false)}
          onSuccess={(msg) => setSuccessMessage(msg)}
        />

        {/* Seção Próximas Consultas */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-xl font-bold text-gray-900">
            Próximas consultas
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/appointments")}
            className="flex-row items-center"
          >
            <Text className="text-blue-600 font-semibold mr-1">Ver todas</Text>
            <Ionicons name="chevron-forward" size={16} color="#2563EB" />
          </TouchableOpacity>
        </View>

        {/* Listagem das próximas consultas ou estado vazio */}
        {upcomingAppointments.length === 0 ? (
          <Card className="items-center py-8 mb-8 bg-gray-100 border-gray-300">
            <Ionicons name="calendar-clear-outline" size={36} color="#9CA3AF" />
            <Text className="text-gray-600 font-semibold mt-2">
              Nenhuma consulta agendada de momento.
            </Text>
          </Card>
        ) : (
          <View className="mb-6">
            {upcomingAppointments.map((item) => (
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
      </ScrollView>

      {/* Modal de Confirmação ao concluir ou cancelar consulta rapidamente */}
      <FeedbackModal
        visible={Boolean(pendingStatusChange)}
        type={
          pendingStatusChange?.nextStatus === "cancelada"
            ? "warning"
            : "confirm"
        }
        title={
          pendingStatusChange?.nextStatus === "cancelada"
            ? "Cancelar Consulta"
            : "Concluir Consulta"
        }
        message={
          pendingStatusChange
            ? pendingStatusChange.nextStatus === "cancelada"
              ? `Deseja realmente cancelar a consulta de ${pendingStatusChange.appointment.patientName}?`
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

      {/* Modal de Sucesso após agendar ou atualizar consulta */}
      <FeedbackModal
        visible={Boolean(successMessage)}
        type="success"
        title="Operação Concluída"
        message={successMessage || ""}
        confirmText="OK"
        onConfirm={() => setSuccessMessage(null)}
      />
    </SafeAreaView>
  );
}
