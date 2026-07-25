# AcquaFlow — Sistema de Gestão para Escola de Natação

Sistema web para gerenciamento de alunos, mensalidades, frequência e finanças com múltiplas unidades.

> **Todos os dados são fictícios.** Integração com banco de dados real após aprovação.

## Estrutura do Projeto

```
src/
├── index.js                      # Entry point React
├── App.jsx                       # Navegação raiz (login → unidades → dashboard)
├── constants/
│   └── index.js                  # Design tokens, planos, preços, grade de horários
├── utils/
│   └── helpers.js                # Formatação, datas, cálculo de mensalidade
├── data/
│   └── mockData.js               # Dados demo (substituir por API/banco)
└── components/
    ├── LoginPage.jsx             # Tela de login
    ├── UnitSelector.jsx          # Seleção de unidade
    ├── UnitDashboard.jsx         # Container principal com abas
    ├── common/
    │   └── index.jsx             # StatusBadge, KpiCard, WhatsAppButton
    ├── modals/
    │   ├── StudentModal.jsx      # Cadastro/edição de aluno
    │   └── ExpenseModal.jsx      # Lançamento de despesa
    └── tabs/
        ├── DashboardTab.jsx      # KPIs e gráficos
        ├── StudentsTab.jsx       # Lista de alunos
        ├── AttendanceTab.jsx     # Frequência com grade semanal
        ├── FinanceTab.jsx        # Receitas × Despesas
        └── AlertsTab.jsx         # Vencimentos e atrasos
```

## Onde conectar o backend (futuro)

| Arquivo | O que trocar |
|---------|-------------|
| `src/data/mockData.js` | Substituir arrays por chamadas à API (ex: Supabase) |
| `src/components/UnitDashboard.jsx` | `useState(baseAlunos)` → `useEffect` + fetch |
| `src/constants/index.js` | `CREDENTIALS` → autenticação real (Supabase Auth) |

## Como rodar

```bash
npm install
npm start
```

Acesso demo: usuário `demo` · senha `demo1234`

## Tabela de Preços

| Modalidade | 2x/sem | 3x/sem | 4x/sem |
|-----------|--------|--------|--------|
| Sócio     | R$ 190 | R$ 200 | R$ 210 |
| Não Sócio | R$ 210 | R$ 220 | R$ 230 |
| Militar   | —      | R$ 160 | —      |
| Bebê      | —      | R$ 230 | —      |

**Taxas:** Matrícula R$ 70 · Aula extra R$ 30 · Exame médico R$ 30 · Banho livre R$ 30/diária

**Banho livre:** Qua/Sex 10h–13h · Sáb/Dom 09h–15h
