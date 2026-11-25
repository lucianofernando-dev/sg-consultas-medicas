import { AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import Card from "./card";
import StatusBadge from "./status-badge";

interface AppointmentsCardProps {
  patientName: string;
  date: string;
  time: string;
  doctor: string;
  specialty: string;
  status: AppointmentStatus;
  onPress?: () => void;
  onQuickStatusChange?: (nextStatus: AppointmentStatus) => void;
}


// Converte a data ISO (AAAA-MM-DD) para o formato legível (DD/MM/AAAA)
const formatDisplayDate = (isoDate: string) => {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

// Cartão de apresentação de consulta com ações rápidas para concluir ou cancelar
const AppointmentsCard = ({
  patientName,
  date,
  time,
  doctor,
  specialty,
  status,
  onPress,
  onQuickStatusChange,
}: AppointmentsCardProps) => (
  <Card
    onPress={onPress}
    className="bg-gray-100 mb-4 border-gray-300"
  >
    <View className="flex-row justify-between items-start">
      <View className="flex-row items-center flex-1 mr-2">
        {/* Ícone identificador de agendamento */}
        <View className="w-12 h-12 rounded-full items-center justify-center mr-3 bg-blue-100 border border-blue-200">
          <Ionicons name="calendar-outline" size={24} color="#2563EB" />
        </View>

        {/* Dados resumidos da consulta */}
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
            {patientName}
          </Text>
          <Text className="text-sm font-semibold text-slate-700 mt-0.5">
            {doctor} • {specialty}
          </Text>
          <View className="flex-row items-center mt-1">
            <Ionicons name="time-outline" size={14} color="#4B5563" />
            <Text className="text-xs font-bold text-slate-600 ml-1">
              {time} - {formatDisplayDate(date)}
            </Text>
          </View>
        </View>
      </View>

      {/* Selo com o estado atual */}
      <StatusBadge status={status} compact />
    </View>

    {/* Barra de ações rápidas visível apenas quando a consulta está "agendada" */}
    {onQuickStatusChange && status === "agendada" && (
      <View className="flex-row items-center justify-end mt-3 pt-3 border-t border-gray-200 gap-2">
        <TouchableOpacity
          onPress={() => onQuickStatusChange("realizada")}
          className="flex-row items-center bg-emerald-600 px-3 py-1.5 rounded-xl active:bg-emerald-700"
        >
          <Ionicons name="checkmark" size={16} color="white" />
          <Text className="text-white font-bold text-xs ml-1">Realizada</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onQuickStatusChange("cancelada")}
          className="flex-row items-center bg-red-100 border border-red-300 px-3 py-1.5 rounded-xl active:bg-red-200"
        >
          <Ionicons name="close" size={16} color="#B91C1C" />
          <Text className="text-red-700 font-bold text-xs ml-1">Cancelar</Text>
        </TouchableOpacity>
      </View>
    )}
  </Card>
);

export default AppointmentsCard;
