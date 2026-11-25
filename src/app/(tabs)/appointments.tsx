import AddAppointmentsModal from "@/src/components/add-appointments-modal";
import AppointmentsCard from "@/src/components/appointments-card";
import Card from "@/src/components/card";
import FeedbackModal from "@/src/screens/feedback-modal";
import { InputForm } from "@/src/components/input";
import { useClinic } from "@/src/context/clinic-context";
import { Appointment, AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FilterStatus = "todas" | AppointmentStatus;

// Tela completa de consultas: pesquisa por paciente/médico, filtro por data e por estado
const Appointments = () => {
  const { appointments, updateAppointmentStatus } = useClinic();
  const [showAddForm, setShowAddForm] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("todas");

  // Estados para modais de confirmação e feedback de sucesso
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    appointment: Appointment;
    nextStatus: AppointmentStatus;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Extrai datas únicas ordenadas para os botões rápidos de filtro
  const availableDates = useMemo(() => {
    const unique = Array.from(new Set(appointments.map((a) => a.date)));
    return unique.sort();
  }, [appointments]);

  // Aplica combinadamente os filtros de texto, data e estado
  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const matchesPatient =
        !patientSearch.trim() ||
        item.patientName
          .toLowerCase()
          .includes(patientSearch.trim().toLowerCase()) ||
        item.doctor.toLowerCase().includes(patientSearch.trim().toLowerCase());

      const matchesDate =
        !dateFilter.trim() || item.date.includes(dateFilter.trim());

      const matchesStatus =
        statusFilter === "todas" || item.status === statusFilter;

      return matchesPatient && matchesDate && matchesStatus;
    });
  }, [appointments, patientSearch, dateFilter, statusFilter]);

  // Abas disponíveis para filtragem por estado
  const statusTabs: { key: FilterStatus; label: string }[] = [
    { key: "todas", label: "Todas" },
    { key: "agendada", label: "Agendadas" },
    { key: "realizada", label: "Realizadas" },
    { key: "cancelada", label: "Canceladas" },
  ];

  // Confirma a mudança rápida de estado da consulta
  const handleConfirmQuickStatus = () => {
    if (!pendingStatusChange) return;
    const { appointment, nextStatus } = pendingStatusChange;
    updateAppointmentStatus(appointment.id, nextStatus);
    setPendingStatusChange(null);
    setSuccessMessage(
      nextStatus === "realizada"
        ? `Consulta de ${appointment.patientName} marcada como realizada.`
        : `Consulta de ${appointment.patientName} foi cancelada.`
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
        {/* Cabeçalho da tela de Consultas */}
        <View className="flex-row items-center justify-between py-4 mb-1">
          <View>
            <Text className="text-2xl font-bold text-gray-900">CONSULTAS</Text>
            <Text className="text-xs font-medium text-gray-500">
              {filteredAppointments.length} agendamento(s) listado(s)
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddForm(true)}
            className="w-11 h-11 rounded-full bg-blue-600 items-center justify-center shadow-sm active:bg-blue-700"
          >
            <Ionicons name="add" size={26} color="white" />
          </TouchableOpacity>
        </View>

        {/* Pesquisa por paciente ou médico */}
        <InputForm
          placeholder="Pesquisar consultas por paciente ou médico..."
          leftIcon="search-outline"
          value={patientSearch}
          onChangeText={setPatientSearch}
        />

        {/* Filtro horizontal por data */}
        <View className="mb-3">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-xs font-bold uppercase text-gray-500 ml-1">
              Filtrar por Data
            </Text>
            {dateFilter !== "" && (
              <TouchableOpacity onPress={() => setDateFilter("")}>
                <Text className="text-xs font-bold text-blue-600">
                  Limpar data
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2 mb-2">
              <TouchableOpacity
                onPress={() => setDateFilter("")}
                className={`px-3 py-1.5 rounded-xl border ${
                  dateFilter === ""
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white border-gray-300"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    dateFilter === "" ? "text-white" : "text-gray-700"
                  }`}
                >
                  Todas as datas
                </Text>
              </TouchableOpacity>

              {availableDates.map((d) => {
                const parts = d.split("-");
                const formatted =
                  parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
                const active = dateFilter === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDateFilter(active ? "" : d)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      active
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white border-gray-300"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-white" : "text-gray-700"
                      }`}
                    >
                      {formatted}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Filtro horizontal por estado */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-4"
        >
          <View className="flex-row gap-2">
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  onPress={() => setStatusFilter(tab.key)}
                  className={`px-3.5 py-2 rounded-xl border ${
                    active
                      ? "bg-gray-900 border-gray-900"
                      : "bg-gray-100 border-gray-300"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Lista de Consultas filtradas */}
        {filteredAppointments.length === 0 ? (
          <Card className="items-center py-8 bg-gray-100 border-gray-300">
            <Ionicons name="calendar-outline" size={36} color="#9CA3AF" />
            <Text className="text-gray-600 font-semibold mt-2 text-center">
              Nenhuma consulta encontrada para os filtros selecionados.
            </Text>
          </Card>
        ) : (
          <View className="pb-6">
            {filteredAppointments.map((item) => (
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

        {/* Modal de Agendamento de Nova Consulta */}
        <AddAppointmentsModal
          visible={showAddForm}
          onClose={() => setShowAddForm(false)}
          onSuccess={(msg) => setSuccessMessage(msg)}
        />
      </ScrollView>

      {/* Modal de Confirmação para ações rápidas nos cartões */}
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
              ? `Tem a certeza que deseja cancelar a consulta de ${pendingStatusChange.appointment.patientName}?`
              : `Confirmar a realização da consulta de ${pendingStatusChange.appointment.patientName}?`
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
        onConfirm={() => setSuccessMessage(null)}
      />
    </SafeAreaView>
  );
};

export default Appointments;
