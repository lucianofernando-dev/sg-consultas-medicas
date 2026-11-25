import { AppointmentStatus } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface StatusBadgeProps {
  status: AppointmentStatus; // Estado atual da consulta
  compact?: boolean; // Define se o selo usa tamanho compacto (para cartões)
}

// Configuração visual (texto, cores e ícone) para cada estado da consulta
const STATUS_CONFIG: Record<
  AppointmentStatus,
  {
    label: string;
    bg: string;
    border: string;
    text: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
  }
> = {
  agendada: {
    label: "Agendada",
    bg: "bg-blue-100",
    border: "border-blue-200",
    text: "text-blue-700",
    icon: "time-outline",
    iconColor: "#1D4ED8",
  },
  realizada: {
    label: "Realizada",
    bg: "bg-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-700",
    icon: "checkmark-circle-outline",
    iconColor: "#047857",
  },
  cancelada: {
    label: "Cancelada",
    bg: "bg-red-100",
    border: "border-red-200",
    text: "text-red-700",
    icon: "close-circle-outline",
    iconColor: "#B91C1C",
  },
};

// Etiqueta visual que identifica o estado de um agendamento
export const StatusBadge = ({ status, compact = false }: StatusBadgeProps) => {
  const config = STATUS_CONFIG[status];

  return (
    <View
      className={`flex-row items-center rounded-xl border ${config.bg} ${
        config.border
      } ${compact ? "px-2.5 py-1" : "px-3 py-1.5"}`}
    >
      <Ionicons
        name={config.icon}
        size={compact ? 14 : 16}
        color={config.iconColor}
      />
      <Text
        className={`font-bold ml-1 ${config.text} ${
          compact ? "text-xs" : "text-sm"
        }`}
      >
        {config.label}
      </Text>
    </View>
  );
};

export default StatusBadge;
