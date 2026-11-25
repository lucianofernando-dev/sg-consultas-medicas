import AddPatientModal from "@/src/components/add-patient-modal";
import Card from "@/src/components/card";
import FeedbackModal from "@/src/screens/feedback-modal";
import { InputForm } from "@/src/components/input";
import PatientCard from "@/src/components/patient-card";
import { useClinic } from "@/src/context/clinic-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela de gestão de pacientes: permite pesquisar, visualizar e registar novos pacientes
const Patient = () => {
  const { patients, appointments } = useClinic();
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [registeredPatientName, setRegisteredPatientName] = useState<string | null>(
    null
  );

  // Filtra a lista de pacientes em tempo real por nome, telefone ou endereço
  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50"
      edges={["top", "left", "right"]}
    >
      <ScrollView
        className="flex-1 px-5 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho com contador e botão circular para adicionar paciente */}
        <View className="flex-row items-center justify-between py-4 mb-1">
          <View>
            <Text className="text-2xl font-bold text-gray-900">
              LISTA DE PACIENTES
            </Text>
            <Text className="text-xs font-medium text-gray-500">
              {filteredPatients.length} paciente(s) encontrado(s)
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddForm(true)}
            className="w-11 h-11 rounded-full bg-blue-600 items-center justify-center shadow-sm active:bg-blue-700"
          >
            <Ionicons name="add" size={26} color="white" />
          </TouchableOpacity>
        </View>

        {/* Barra de pesquisa de pacientes */}
        <InputForm
          placeholder="Pesquisar paciente por nome, contacto ou bairro..."
          leftIcon="search-outline"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Modal de registo de novo paciente */}
        <AddPatientModal
          visible={showAddForm}
          onClose={() => setShowAddForm(false)}
          onSuccess={(name) => setRegisteredPatientName(name)}
        />

        {/* Listagem de cartões de pacientes ou mensagem de lista vazia */}
        {filteredPatients.length === 0 ? (
          <Card className="items-center py-8 mt-2 bg-gray-100 border-gray-300">
            <Ionicons name="people-outline" size={36} color="#9CA3AF" />
            <Text className="text-gray-600 font-semibold mt-2">
              Nenhum paciente encontrado.
            </Text>
          </Card>
        ) : (
          <View className="pb-6">
            {filteredPatients.map((patient) => {
              const count = appointments.filter(
                (a) => a.patientId === patient.id
              ).length;
              return (
                <PatientCard
                  key={patient.id}
                  name={patient.name}
                  details={`${patient.age} anos • ${patient.phone}`}
                  bloodType={patient.bloodType}
                  appointmentsCount={count}
                  onPress={() => router.push(`/patient/${patient.id}`)}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Modal de Sucesso ao registar um novo paciente */}
      <FeedbackModal
        visible={Boolean(registeredPatientName)}
        type="success"
        title="Paciente Registado"
        message={`O paciente ${registeredPatientName} foi adicionado com sucesso ao sistema.`}
        confirmText="OK"
        onConfirm={() => setRegisteredPatientName(null)}
      />
    </SafeAreaView>
  );
};

export default Patient;
