import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

// Propriedades do campo de formulário reutilizável
export interface CustomInputProps extends TextInputProps {
  label?: string; // Rótulo superior opcional
  error?: string; // Mensagem de erro de validação exibida abaixo do campo
  leftIcon?: keyof typeof Ionicons.glyphMap; // Ícone decorativo à esquerda
  isPassword?: boolean; // Ativa alternância de visualização de palavra-passe
}

// Campo de entrada de texto estilizado com suporte a ícones, erros e palavra-passe
export const InputForm = ({
  label,
  error,
  leftIcon,
  isPassword = false,
  secureTextEntry,
  ...rest
}: CustomInputProps) => {
  // Controla se os caracteres da palavra-passe estão visíveis
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View className="mb-4 w-full">
      {/* Rótulo do campo */}
      {label && (
        <Text className="text-sm font-semibold text-gray-700 mb-1.5 ml-1">
          {label}
        </Text>
      )}

      {/* Contentor do input com destaque de borda vermelha em caso de erro */}
      <View
        className={`flex-row items-center bg-gray-100 border rounded-2xl px-4 py-3 shadow-xs ${
          error
            ? "border-red-500 bg-red-50/30"
            : "border-gray-300 focus:border-blue-600"
        }`}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color="#6B7280"
            style={{ marginRight: 10 }}
          />
        )}

        <TextInput
          className="flex-1 text-base text-gray-900 p-1"
          placeholderTextColor="#9CA3AF"
          secureTextEntry={isPassword ? !isPasswordVisible : secureTextEntry}
          {...rest}
        />

        {/* Botão de alternância de visibilidade para campos de palavra-passe */}
        {isPassword && (
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            className="ml-2"
          >
            <Ionicons
              name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#6B7280"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Mensagem de erro abaixo do campo */}
      {error && (
        <Text className="text-xs font-medium text-red-500 mt-1 ml-1">
          {error}
        </Text>
      )}
    </View>
  );
};

export const Input = InputForm;
export default InputForm;
