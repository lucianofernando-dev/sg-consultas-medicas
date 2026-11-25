import { TouchableOpacity, View, ViewProps } from "react-native";

// Propriedades aceites pelo componente base Card
interface CardProps extends ViewProps {
  children: React.ReactNode; // Conteúdo interno do cartão
  onPress?: () => void; // Se definido, torna o cartão clicável
  className?: string;
}

// Componente de cartão reutilizável que alterna entre View estática e TouchableOpacity clicável
export const Card = ({
  children,
  onPress,
  className = "",
  ...rest
}: CardProps) => {
  // Estilo base consistente em toda a aplicação
  const baseStyle = `bg-white p-4 rounded-2xl border border-gray-200 shadow-xs ${className}`;

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        className={`${baseStyle} active:bg-gray-100`}
        {...(rest as any)}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View className={baseStyle} {...rest}>
      {children}
    </View>
  );
};

export default Card;
