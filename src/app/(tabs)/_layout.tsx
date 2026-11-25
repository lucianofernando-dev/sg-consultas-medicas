import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

// Navegador por separadores inferiores (Início, Pacientes, Consultas, Perfil)
const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#71717a",
      }}
    >
      {/* Aba 1: Painel inicial de resumo */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              color={color as string}
              size={size}
              title="home"
            />
          ),
        }}
      />
      {/* Aba 2: Gestão e pesquisa de pacientes */}
      <Tabs.Screen
        name="patient"
        options={{
          title: "Pacientes",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              size={size}
              color={color as string}
            />
          ),
        }}
      />
      {/* Aba 3: Gestão e filtros de consultas */}
      <Tabs.Screen
        name="appointments"
        options={{
          title: "Consultas",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "calendar" : "calendar-outline"}
              size={size}
              color={color as string}
            />
          ),
        }}
      />

      {/* Aba 4: Perfil e definições do recepcionista */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={size}
              color={color as string}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabsLayout;
