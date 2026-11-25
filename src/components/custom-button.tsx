import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";

// Variantes visuais disponíveis para os botões do sistema
export type ButtonVariant = "primary" | "secondary" | "danger" | "success" | "outline";

interface CustomButtonProps extends TouchableOpacityProps {
  title: string; // Texto exibido no botão
  variant?: ButtonVariant; // Esquema de cores
  leftIcon?: keyof typeof Ionicons.glyphMap; // Ícone opcional à esquerda
  loading?: boolean; // Exibe indicador de carregamento e bloqueia cliques
  size?: "sm" | "md" | "lg"; // Tamanho do espaçamento interno e texto
}

// Componente de botão padronizado com suporte a variantes, ícones e estado de carregamento
export const CustomButton = ({
  title,
  variant = "primary",
  leftIcon,
  loading = false,
  size = "md",
  disabled,
  className = "",
  ...rest
}: CustomButtonProps) => {
  // Mapeamento das classes de fundo e borda por variante
  const variantContainer: Record<ButtonVariant, string> = {
    primary: "bg-blue-600 active:bg-blue-700 border border-blue-600",
    secondary: "bg-gray-200 active:bg-gray-300 border border-gray-300",
    danger: "bg-red-600 active:bg-red-700 border border-red-600",
    success: "bg-emerald-600 active:bg-emerald-700 border border-emerald-600",
    outline: "bg-white active:bg-gray-100 border border-gray-300",
  };

  // Mapeamento da cor do texto por variante
  const variantText: Record<ButtonVariant, string> = {
    primary: "text-white",
    secondary: "text-gray-800",
    danger: "text-white",
    success: "text-white",
    outline: "text-gray-800",
  };

  // Mapeamento da cor do ícone por variante
  const iconColor: Record<ButtonVariant, string> = {
    primary: "#FFFFFF",
    secondary: "#1F2937",
    danger: "#FFFFFF",
    success: "#FFFFFF",
    outline: "#1F2937",
  };

  // Classes de dimensão por tamanho
  const sizeClasses = {
    sm: "py-2.5 px-3.5 rounded-xl",
    md: "py-3.5 px-4 rounded-2xl",
    lg: "py-4 px-5 rounded-2xl",
  };

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      className={`flex-row items-center justify-center shadow-xs ${
        sizeClasses[size]
      } ${variantContainer[variant]} ${
        disabled ? "opacity-50" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={iconColor[variant]} />
      ) : (
        <>
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={size === "sm" ? 18 : 20}
              color={iconColor[variant]}
              style={{ marginRight: 8 }}
            />
          )}
          <Text
            className={`font-bold ${
              size === "sm" ? "text-sm" : "text-base"
            } ${variantText[variant]}`}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;
