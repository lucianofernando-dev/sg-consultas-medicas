import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Card from "./card";

interface PatientCardProps {
  name: string; // Nome do paciente
  details: string; // Subtítulo com idade e telefone
  bloodType?: string; // Tipo sanguíneo opcional
  appointmentsCount?: number; // Quantidade de consultas associadas
  onPress?: () => void; // Ação ao tocar no cartão do paciente
}

// Cartão de resumo de paciente exibido na listagem principal
const PatientCard = ({
  name,
  details,
  bloodType,
  appointmentsCount,
  onPress,
}: PatientCardProps) => (
  <Card
    onPress={onPress}
    className="bg-gray-100 flex-row justify-between items-center mb-4 border-gray-300"
  >
    <View className="flex-row items-center flex-1">
      {/* Avatar circular padrão */}
      <View className="w-12 h-12 rounded-full items-center justify-center mr-4 bg-blue-100 border border-blue-200">
        <Ionicons name="person" size={26} color="#2563EB" />
      </View>

      {/* Informações principais e etiquetas */}
      <View className="flex-1 items-start">
        <Text className="text-lg font-bold text-gray-900">{name}</Text>
        <Text className="text-sm font-semibold text-slate-600 mt-0.5">
          {details}
        </Text>
        {(bloodType || typeof appointmentsCount === "number") && (
          <View className="flex-row items-center mt-1.5 gap-2">
            {bloodType && (
              <View className="bg-rose-100 px-2 py-0.5 rounded-md">
                <Text className="text-xs font-bold text-rose-700">
                  Tipo {bloodType}
                </Text>
              </View>
            )}
            {typeof appointmentsCount === "number" && (
              <View className="bg-gray-200 px-2 py-0.5 rounded-md">
                <Text className="text-xs font-semibold text-gray-700">
                  {appointmentsCount}{" "}
                  {appointmentsCount === 1 ? "consulta" : "consultas"}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>

    {/* Indicador visual de navegação para a ficha do paciente */}
    <Ionicons name="chevron-forward" size={22} color="#6B7280" />
  </Card>
);

export default PatientCard;
