import { Ionicons } from "@expo/vector-icons";
import { Modal, Text, TouchableOpacity, View } from "react-native";
import CustomButton from "../components/custom-button";

export type FeedbackModalType = "confirm" | "success" | "error" | "warning" | "info";

interface FeedbackModalProps {
  visible: boolean;
  type?: FeedbackModalType; 
  title: string; 
  message: string; 
  confirmText?: string;
  cancelText?: string; 
  confirmVariant?: "primary" | "danger" | "success"; // Estilo do botão principal
  onConfirm: () => void; // Ação executada ao confirmar/fechar
  onCancel?: () => void; // Ação executada ao cancelar (quando aplicável)
}

// Mapeamento de ícones e paletas seguindo exatamente a identidade visual do projeto
const TYPE_STYLES: Record<
  FeedbackModalType,
  {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    iconBg: string;
    defaultConfirmVariant: "primary" | "danger" | "success";
  }
> = {
  confirm: {
    icon: "help-circle-outline",
    iconColor: "#2563EB",
    iconBg: "bg-blue-100 border-blue-200",
    defaultConfirmVariant: "primary",
  },
  success: {
    icon: "checkmark-circle-outline",
    iconColor: "#059669",
    iconBg: "bg-emerald-100 border-emerald-200",
    defaultConfirmVariant: "success",
  },
  error: {
    icon: "alert-circle-outline",
    iconColor: "#DC2626",
    iconBg: "bg-red-100 border-red-200",
    defaultConfirmVariant: "danger",
  },
  warning: {
    icon: "warning-outline",
    iconColor: "#D97706",
    iconBg: "bg-amber-100 border-amber-200",
    defaultConfirmVariant: "danger",
  },
  info: {
    icon: "information-circle-outline",
    iconColor: "#2563EB",
    iconBg: "bg-blue-100 border-blue-200",
    defaultConfirmVariant: "primary",
  },
};

// Modal reutilizável para diálogos de confirmação, alertas de erro e mensagens de sucesso
export const FeedbackModal = ({
  visible,
  type = "info",
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  confirmVariant,
  onConfirm,
  onCancel,
}: FeedbackModalProps) => {
  const styleConfig = TYPE_STYLES[type];
  const buttonVariant = confirmVariant || styleConfig.defaultConfirmVariant;
  // Exibe dois botões apenas quando há ação de cancelamento configurada
  const showCancelButton = Boolean(onCancel);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel || onConfirm}
    >
      {/* Fundo semitransparente centralizado */}
      <View className="flex-1 bg-black/50 justify-center items-center px-5">
        <View className="w-full bg-white rounded-2xl p-5 shadow-xl border border-gray-200">
          {/* Cabeçalho com botão de fechar opcional */}
          <View className="flex-row justify-end">
            <TouchableOpacity
              onPress={onCancel || onConfirm}
              className="p-1"
            >
              <Ionicons name="close" size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Ícone de destaque e textos informativos */}
          <View className="items-center px-2 pb-4">
            <View
              className={`w-16 h-16 rounded-full items-center justify-center border mb-3 ${styleConfig.iconBg}`}
            >
              <Ionicons
                name={styleConfig.icon}
                size={34}
                color={styleConfig.iconColor}
              />
            </View>

            <Text className="text-xl font-bold text-gray-900 text-center mb-1.5">
              {title}
            </Text>
            <Text className="text-sm text-gray-600 text-center leading-5">
              {message}
            </Text>
          </View>

          {/* Rodapé de ações (um ou dois botões) */}
          <View className="flex-row gap-3 mt-2 pt-3 border-t border-gray-100">
            {showCancelButton && (
              <View className="flex-1">
                <CustomButton
                  title={cancelText}
                  variant="secondary"
                  size="sm"
                  onPress={onCancel}
                />
              </View>
            )}
            <View className="flex-1">
              <CustomButton
                title={confirmText}
                variant={buttonVariant}
                size="sm"
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default FeedbackModal;
