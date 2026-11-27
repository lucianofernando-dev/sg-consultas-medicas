# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   bun install
   ```

2. Start the app

   ```bash
   bun expo start
   ```


## Get a fresh project

When you're ready, run:

```bash
bun run reset-project
```

================================================================================
DOCUMENTAÇÃO TÉCNICA DO SISTEMA DE GESTÃO DE CONSULTAS MÉDICAS
================================================================================

1. VISÃO GERAL DA ARQUITETURA
--------------------------------------------------------------------------------
O Sistema de Gestão de Consultas Médicas é uma aplicação mobile multiplataforma
desenvolvida em React Native com Expo (Expo Router), TypeScript em modo estrito
e estilização utilitária via NativeWind (Tailwind CSS para React Native).

A aplicação simula o ambiente operacional da recepção de uma clínica médica,
utilizando gestão de estado global em memória através da React Context API
(ClinicProvider) alimentada por dados iniciais simulados (mock-data.ts).

2. STACK TECNOLÓGICA
--------------------------------------------------------------------------------
- Framework Principal: React Native + Expo SDK (Expo Router file-based)
- Linguagem: TypeScript (strict: true)
- Estilização: NativeWind (classes Tailwind CSS)
- Iconografia: @expo/vector-icons (Ionicons)
- Gestão de Estado: React Context API + Hooks (useState, useMemo, useEffect)
- Navegação: Expo Router (Stack Navigator + Bottom Tabs + Dynamic Routes)

3. ESTRUTURA DE DIRETÓRIOS (src/)
--------------------------------------------------------------------------------
src/
├── app/                            # Rotas e ecrãs geridos pelo Expo Router
│   ├── _layout.tsx                 # Layout raiz (Stack) e injeção do ClinicProvider
│   ├── (tabs)/                     # Grupo de navegação por separadores inferiores
│   │   ├── _layout.tsx             # Configuração da barra de navegação (4 abas)
│   │   ├── index.tsx               # Ecrã Início (Painel de Gestão e métricas)
│   │   ├── patient.tsx             # Ecrã Pacientes (Listagem, busca e cadastro)
│   │   ├── appointments.tsx        # Ecrã Consultas (Agenda, filtros e ações)
│   │   └── profile.tsx             # Ecrã Perfil (Dados e modais da recepção)
│   ├── appointment/
│   │   └── [id].tsx                # Rota dinâmica: Detalhes e edição da consulta
│   └── patient/
│       └── [id].tsx                # Rota dinâmica: Ficha clínica do paciente
├── components/                     # Componentes de interface reutilizáveis
│   ├── add-appointments-modal.tsx  # Modal de criação e edição de consultas
│   ├── add-patient-modal.tsx       # Modal de registo de novos pacientes
│   ├── appointments-card.tsx       # Cartão de consulta com ações rápidas
│   ├── card.tsx                    # Contentor base polimórfico (estático/clicável)
│   ├── confirm-modal.tsx           # [NOVO] Modal de confirmação de ações críticas
│   ├── custom-button.tsx           # Botão padronizado com variantes e loading
│   ├── feedback-modal.tsx          # [NOVO] Modal de erro, alerta e sucesso
│   ├── input.tsx                   # Campo de formulário com ícone e erro inline
│   ├── patient-card.tsx            # Cartão de resumo do paciente
│   ├── profile-modals.tsx          # [NOVO] Modais do perfil (Editar, Senha, Sobre)
│   └── status-badge.tsx            # Etiqueta visual do estado da consulta
├── context/
│   └── clinic-context.tsx          # Estado global da clínica (CRUD em memória)
├── data/
│   └── mock-data.ts                # Dados simulados (pacientes, consultas, médicos)
└── types/
    └── index.ts                    # Definições de tipos e interfaces TypeScript

4. MODELOS DE DADOS (src/types/index.ts)
--------------------------------------------------------------------------------
4.1. AppointmentStatus
Tipo união literal que restringe os estados possíveis de uma consulta:
- "agendada"  : Consulta marcada e aguardando atendimento.
- "realizada" : Consulta já concluída pelo médico.
- "cancelada" : Consulta anulada pelo paciente ou pela recepção.

4.2. Patient
- id        : string (identificador único, ex: "p1" ou "p173255...")
- name      : string (nome completo do paciente)
- age       : number (idade em anos)
- phone     : string (contacto telefónico)
- address   : string (morada/bairro)
- bi?       : string (número do Bilhete de Identidade - opcional)
- bloodType?: string (grupo sanguíneo: O+, O-, A+, A-, B+, B-, AB+, AB-)
- notes?    : string (observações clínicas e alergias - opcional)
- createdAt : string (data de registo no formato YYYY-MM-DD)

4.3. Appointment
- id          : string (identificador único do agendamento)
- patientId   : string (chave de ligação ao paciente)
- patientName : string (nome do paciente desnormalizado para exibição rápida)
- doctor      : string (nome do médico responsável)
- specialty   : string (especialidade médica)
- date        : string (data no formato YYYY-MM-DD)
- time        : string (hora no formato HH:mm)
- status      : AppointmentStatus (estado atual)
- notes?      : string (motivo da consulta ou observações - opcional)

5. GESTÃO DE ESTADO GLOBAL (ClinicContext)
--------------------------------------------------------------------------------
O ficheiro `src/context/clinic-context.tsx` expõe o hook `useClinic()`, que
fornece acesso reativo às listas `patients` e `appointments` e às seguintes
operações:
- addPatient(data)                  : Gera ID único e insere paciente no topo.
- updatePatient(id, data)           : Atualiza dados do paciente e sincroniza o
                                      nome nas consultas associadas.
- deletePatient(id)                 : Remove paciente da lista em memória.
- getPatientById(id)                : Procura paciente pelo identificador.
- addAppointment(data)              : Cria novo agendamento com ID único.
- updateAppointment(id, data)       : Edita dados de um agendamento existente.
- updateAppointmentStatus(id, st)   : Altera o estado (agendada/realizada/cancelada).
- cancelAppointment(id)             : Atalho para marcar estado como "cancelada".
- getAppointmentById(id)            : Procura consulta pelo identificador.

6. SISTEMA DE MODAIS ADICIONADO (CONFIRMAÇÃO, ERRO E APOIO)
--------------------------------------------------------------------------------
Para garantir consistência visual e feedback claro ao utilizador sem depender
apenas de alertas nativos do sistema operativo:

6.1. ConfirmModal (`src/components/confirm-modal.tsx`)
- Utilizado antes de ações irreversíveis ou críticas:
  * Cancelar uma consulta (nos cartões rápidos e nos detalhes da consulta);
  * Terminar sessão no ecrã de Perfil.
- Suporta variantes visuais ("danger", "primary", "success"), título, mensagem
  descritiva e botões configuráveis de confirmação e cancelamento.

6.2. FeedbackModal (`src/components/feedback-modal.tsx`)
- Modal unificado para comunicação de estados ao utilizador com três tipos:
  * "error"   : Exibido quando ocorre falha de validação nos formulários de
                registo de paciente, agendamento ou alteração de palavra-passe.
  * "success" : Exibido após concluir ações com êxito (paciente registado,
                consulta agendada/editada, estado atualizado, perfil guardado).
  * "info"    : Exibido para avisos informativos do sistema.

6.3. ProfileModals (`src/components/profile-modals.tsx`)
- Implementa as janelas interativas do ecrã de Perfil (`profile.tsx`):
  * EditProfileModal    : Edição do nome e e-mail do operador da recepção.
  * ChangePasswordModal : Validação e alteração de palavra-passe com feedback.
  * AboutAppModal       : Informações técnicas da versão, stack e clínica.

7. REGRAS DE VALIDAÇÃO IMPLEMENTADAS
--------------------------------------------------------------------------------
- Cadastro de Paciente:
  * Nome completo obrigatório (não vazio).
  * Idade obrigatória, numérica e maior que zero.
  * Contacto telefónico obrigatório.
  * Endereço obrigatório.
- Agendamento / Edição de Consulta:
  * Seleção obrigatória de um paciente registado.
  * Nome do médico obrigatório.
  * Data validada via expressão regular `/^\d{4}-\d{2}-\d{2}$/` (AAAA-MM-DD).
  * Hora validada via expressão regular `/^\d{2}:\d{2}$/` (HH:MM).
================================================================================
