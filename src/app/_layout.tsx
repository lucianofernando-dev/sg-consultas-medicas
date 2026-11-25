import { ClinicProvider } from "@/src/context/clinic-context";
import { Stack } from "expo-router";
import "../../global.css";

// Layout raiz da aplicação: envolve todas as rotas com o ClinicProvider e define a pilha de navegação
export default function RootLayout() {
  return (
    <ClinicProvider>
      <Stack>
        {/* Grupo principal de separadores inferiores */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Tela dinâmica com a ficha completa do paciente */}
        <Stack.Screen
          name="patient/[id]"
          options={{
            title: "Ficha do Paciente",
            headerBackTitle: "Voltar",
            headerTintColor: "#2563EB",
          }}
        />
        {/* Tela dinâmica com detalhes e edição da consulta */}
        <Stack.Screen
          name="appointment/[id]"
          options={{
            title: "Detalhes da Consulta",
            headerBackTitle: "Voltar",
            headerTintColor: "#2563EB",
          }}
        />
      </Stack>
    </ClinicProvider>
  );
}
