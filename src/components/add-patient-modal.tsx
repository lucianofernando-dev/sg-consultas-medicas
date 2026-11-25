import { useClinic } from "@/src/context/clinic-context";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CustomButton from "./custom-button";
import FeedbackModal from "../screens/feedback-modal";
import { InputForm } from "./input";

interface AddPatientModalProps {
  visible: boolean; // Controla a abertura do modal
  onClose: () => void; // Fecha o modal
  onSuccess?: (patientName: string) => void; // Notifica a tela pai após registo bem-sucedido
}

// Opções padrão de grupos sanguíneos
const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

// Modal de formulário para registo de um novo paciente com validação e modal de erro
export const AddPatientModal = ({
  visible,
  onClose,
  onSuccess,
}: AddPatientModalProps) => {
  const { patients, addPatient } = useClinic();

  // Estados dos campos do formulário
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [bi, setBi] = useState("");
  const [bloodType, setBloodType] = useState("O+");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Estado do modal de erro para falhas de validação ou duplicidade
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);

  // Limpa todos os campos e mensagens de erro do formulário
  const resetForm = () => {
    setName("");
    setAge("");
    setPhone("");
    setAddress("");
    setBi("");
    setBloodType("O+");
    setNotes("");
    setErrors({});
  };

  // Valida os campos obrigatórios, verifica duplicidade e guarda o paciente
  const handleSave = () => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = "O nome do paciente é obrigatório.";
    if (!age.trim() || isNaN(Number(age)) || Number(age) <= 0 || Number(age) > 130)
      newErrors.age = "Introduza uma idade válida.";
    if (!phone.trim()) newErrors.phone = "O contacto telefónico é obrigatório.";
    if (!address.trim()) newErrors.address = "O endereço é obrigatório.";

    // Caso existam erros de preenchimento, exibe feedback nos campos e abre modal de erro
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setErrorModalMessage(
        "Por favor, preencha corretamente todos os campos obrigatórios assinalados com *."
      );
      return;
    }

    // Verifica se já existe um paciente registado com o mesmo BI ou mesmo nome e telefone
    const duplicate = patients.some(
      (p) =>
        (bi.trim() && p.bi?.toLowerCase() === bi.trim().toLowerCase()) ||
        (p.name.toLowerCase() === name.trim().toLowerCase() &&
          p.phone.replace(/\s+/g, "") === phone.trim().replace(/\s+/g, ""))
    );

    if (duplicate) {
      setErrorModalMessage(
        "Já existe um paciente registado com este nome/contacto ou número de BI."
      );
      return;
    }

    const savedName = name.trim();

    addPatient({
      name: savedName,
      age: Number(age),
      phone: phone.trim(),
      address: address.trim(),
      bi: bi.trim() || undefined,
      bloodType,
      notes: notes.trim() || undefined,
    });

    resetForm();
    onClose();
    if (onSuccess) onSuccess(savedName);
  };

  // Fecha o modal limpando os dados temporários
  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-black/50 justify-center items-center px-5"
      >
        <View className="w-full max-h-[88%] bg-white rounded-2xl p-5 shadow-xl">
          {/* Cabeçalho do Modal */}
          <View className="flex-row items-center justify-between pb-4 mb-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">
              Registar Novo Paciente
            </Text>
            <TouchableOpacity onPress={handleClose} className="p-1">
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Campo Nome Completo */}
            <InputForm
              label="Nome Completo *"
              placeholder="Ex: Ana Paula Costa"
              leftIcon="person-outline"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors({ ...errors, name: "" });
              }}
              error={errors.name}
            />

            {/* Linha com Idade e Contacto */}
            <View className="flex-row gap-3">
              <View className="w-[38%]">
                <InputForm
                  label="Idade *"
                  placeholder="Ex: 32"
                  leftIcon="calendar-outline"
                  keyboardType="numeric"
                  value={age}
                  onChangeText={(t) => {
                    setAge(t);
                    if (errors.age) setErrors({ ...errors, age: "" });
                  }}
                  error={errors.age}
                />
              </View>
              <View className="flex-1">
                <InputForm
                  label="Contacto *"
                  placeholder="Ex: 923 000 111"
                  leftIcon="call-outline"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={(t) => {
                    setPhone(t);
                    if (errors.phone) setErrors({ ...errors, phone: "" });
                  }}
                  error={errors.phone}
                />
              </View>
            </View>

            {/* Campo Endereço */}
            <InputForm
              label="Endereço *"
              placeholder="Ex: Talatona, Luanda"
              leftIcon="location-outline"
              value={address}
              onChangeText={(t) => {
                setAddress(t);
                if (errors.address) setErrors({ ...errors, address: "" });
              }}
              error={errors.address}
            />

            {/* Campo Bilhete de Identidade */}
            <InputForm
              label="Nº do Bilhete de Identidade (Opcional)"
              placeholder="Ex: 005489210LA041"
              leftIcon="card-outline"
              value={bi}
              onChangeText={setBi}
            />

            {/* Seletor horizontal de Grupo Sanguíneo */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
                Grupo Sanguíneo
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {BLOOD_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setBloodType(type)}
                      className={`px-3.5 py-2 rounded-xl border ${
                        bloodType === type
                          ? "bg-blue-600 border-blue-600"
                          : "bg-gray-100 border-gray-300"
                      }`}
                    >
                      <Text
                        className={`font-bold text-sm ${
                          bloodType === type ? "text-white" : "text-gray-700"
                        }`}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Campo Observações Clínicas */}
            <InputForm
              label="Observações Clínicas (Opcional)"
              placeholder="Alergias, histórico médico..."
              leftIcon="document-text-outline"
              value={notes}
              onChangeText={setNotes}
            />
          </ScrollView>

          {/* Rodapé com botões Cancelar e Guardar */}
          <View className="flex-row gap-3 mt-4 pt-3 border-t border-gray-100">
            <View className="flex-1">
              <CustomButton
                title="Cancelar"
                variant="secondary"
                onPress={handleClose}
              />
            </View>
            <View className="flex-1">
              <CustomButton
                title="Guardar"
                variant="primary"
                leftIcon="checkmark-circle-outline"
                onPress={handleSave}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Erro para validação ou registo duplicado */}
      <FeedbackModal
        visible={Boolean(errorModalMessage)}
        type="error"
        title="Erro no Registo"
        message={errorModalMessage || ""}
        confirmText="Corrigir"
        onConfirm={() => setErrorModalMessage(null)}
      />
    </Modal>
  );
};

export default AddPatientModal;
