import { useState } from "react";
import { COLORS, FONT, ROLES } from "../constants";
import { BASE_ALUNOS_AFLITOS, BASE_GASTOS_AFLITOS, BASE_ALUNOS_PRIME, BASE_GASTOS_PRIME } from "../data/mockData";
import { BASE_PAGAMENTOS_AFLITOS, BASE_PAGAMENTOS_PRIME } from "../data/mockPayments";
import StudentModal from "./modals/StudentModal";
import ExpenseModal from "./modals/ExpenseModal";
import DashboardTab from "./tabs/DashboardTab";
import StudentsTab from "./tabs/StudentsTab";
import AttendanceTab from "./tabs/AttendanceTab";
import FinanceTab from "./tabs/FinanceTab";
import AlertsTab from "./tabs/AlertsTab";
import PaymentsTab from "./tabs/PaymentsTab";
import { getPaymentAlert } from "../utils/helpers";

const TABS = [
  { id: "dashboard",  label: "Dashboard" },
  { id: "students",   label: "Alunos" },
  { id: "attendance", label: "Frequência" },
  { id: "finance",    label: "Financeiro" },
  { id: "payments",   label: "Pagamentos" },
  { id: "alerts",     label: "Alertas" },
];

export default function UnitDashboard({ unitId, unitName, currentUser, onBack, onLogout }) {
  const role = ROLES[currentUser?.role] || ROLES.professor;
  const allowedTabs = TABS.filter((t) => role.tabs.includes(t.id));
  const baseAlunos = unitId === "aflitos" ? BASE_ALUNOS_AFLITOS : BASE_ALUNOS_PRIME;
  const baseGastos = unitId === "aflitos" ? BASE_GASTOS_AFLITOS : BASE_GASTOS_PRIME;
  const basePagamentos = unitId === "aflitos" ? BASE_PAGAMENTOS_AFLITOS : BASE_PAGAMENTOS_PRIME;

  // Estado principal (em produção: virá do banco de dados)
  const [students, setStudents] = useState(baseAlunos);
  const [gastos, setGastos] = useState(baseGastos);
  const [payments, setPayments] = useState(basePagamentos);

  // UI state
  const [tab, setTab] = useState(role.tabs[0]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [studentModal, setStudentModal] = useState(null); // null | "new" | {student}
  const [expenseModal, setExpenseModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Frequência
  const [attendDate, setAttendDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendStudent, setAttendStudent] = useState(null);
  const [extraPopup, setExtraPopup] = useState(null);

  const alertCount = students.filter((s) => getPaymentAlert(s) !== null).length;

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // ── CRUD de alunos ──
  function saveStudent(form) {
    const clean = {
      ...form,
      schedule: form.schedule || [],
      contractedDays: form.contractedDays || 2,
      attendance: form.attendance || [],
    };
    if (studentModal?.id) {
      setStudents((prev) => prev.map((s) => (s.id === studentModal.id ? { ...clean, id: studentModal.id } : s)));
      showToast("Aluno atualizado com sucesso.");
    } else {
      const newId = Math.max(0, ...students.map((s) => s.id || 0)) + 1;
      setStudents((prev) => [...prev, { ...clean, id: newId }]);
      showToast("Aluno cadastrado com sucesso.");
    }
    setStudentModal(null);
  }

  function deleteStudent(id) {
    if (!window.confirm("Tem certeza que deseja excluir este aluno?")) return;
    setStudents((prev) => prev.filter((s) => s.id !== id));
    showToast("Aluno removido.");
  }

  function toggleLock(id) {
    setStudents((prev) => prev.map((s) => {
      if (s.id !== id) return s;
      return s.status === "Trancado"
        ? { ...s, status: "Pendente" }
        : { ...s, status: "Trancado", payDate: null };
    }));
    showToast("Status da matrícula atualizado.");
  }

  function markPaid(id) {
    setStudents((prev) => prev.map((s) =>
      s.id !== id ? s : { ...s, status: "Pago", payDate: new Date().toISOString().split("T")[0] }
    ));
    showToast("Pagamento registrado.");
  }

  // ── Despesas ──
  function saveExpense(exp) {
    setGastos((prev) => [...prev, exp]);
    setExpenseModal(false);
    showToast("Despesa lançada.");
  }

  function deleteExpense(id) {
    setGastos((prev) => prev.filter((g) => g.id !== id));
    showToast("Despesa removida.");
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: COLORS.slate50, fontFamily: FONT }}>
      {/* Header */}
      <header style={{ background: COLORS.primary, color: "white", padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, paddingBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button onClick={onBack} style={{
              background: "rgba(255,255,255,0.1)", border: "none", color: "white",
              borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontFamily: FONT,
            }}>
              ← Unidades
            </button>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.3px" }}>AcquaFlow</div>
              <div style={{ fontSize: 11, opacity: 0.75 }}>{unitName}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => setStudentModal("new")} style={{
              background: "white", border: "none", color: COLORS.primary,
              borderRadius: 8, padding: "8px 16px", cursor: "pointer",
              fontSize: 12, fontWeight: 700, fontFamily: FONT,
            }}>
              + Novo Aluno
            </button>
            {role.canManageExpenses && (
              <button onClick={() => setExpenseModal(true)} style={{
                background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
                color: "white", borderRadius: 8, padding: "8px 14px",
                cursor: "pointer", fontSize: 12, fontFamily: FONT,
              }}>
                Despesa
              </button>
            )}
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              paddingLeft: 12, marginLeft: 4, borderLeft: "1px solid rgba(255,255,255,0.2)",
            }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{currentUser?.name}</div>
                <div style={{ fontSize: 10, opacity: 0.7 }}>{role.label}</div>
              </div>
              <button onClick={onLogout} style={{
                background: "none", border: "none", color: "rgba(255,255,255,0.7)",
                cursor: "pointer", fontSize: 13, fontFamily: FONT,
              }}>
                Sair
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, overflowX: "auto" }}>
          {allowedTabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 18px", border: "none", cursor: "pointer", fontFamily: FONT,
              fontSize: 13, fontWeight: 600, borderRadius: "8px 8px 0 0", whiteSpace: "nowrap",
              background: tab === t.id ? COLORS.slate50 : "transparent",
              color: tab === t.id ? COLORS.primary : "rgba(255,255,255,0.7)",
              transition: "all 0.15s",
            }}>
              {t.label}
              {t.id === "alerts" && alertCount > 0 && (
                <span style={{
                  marginLeft: 6, background: COLORS.danger, color: "white",
                  borderRadius: 10, padding: "1px 7px", fontSize: 10, fontWeight: 700,
                }}>
                  {alertCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Conteúdo */}
      <main style={{ flex: 1, padding: 24, maxWidth: 1400, width: "100%", boxSizing: "border-box", margin: "0 auto" }}>
        {tab === "dashboard" && role.canSeeFinancials && <DashboardTab students={students} gastos={gastos} />}

        {tab === "students" && (
          <StudentsTab
            students={students}
            role={role}
            search={search} setSearch={setSearch}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            onEdit={(s) => setStudentModal(s)}
            onDelete={deleteStudent}
            onToggleLock={toggleLock}
          />
        )}

        {tab === "attendance" && (
          <AttendanceTab
            students={students} setStudents={setStudents} role={role}
            attendDate={attendDate} setAttendDate={setAttendDate}
            attendStudent={attendStudent} setAttendStudent={setAttendStudent}
            extraPopup={extraPopup} setExtraPopup={setExtraPopup}
          />
        )}

        {tab === "finance" && role.canSeeFinancials && (
          <FinanceTab
            students={students} gastos={gastos}
            onAddExpense={() => setExpenseModal(true)}
            onDeleteExpense={deleteExpense}
          />
        )}

        {tab === "payments" && role.canSeeFinancials && (
          <PaymentsTab payments={payments} setPayments={setPayments} students={students} />
        )}

        {tab === "alerts" && role.canSeeFinancials && <AlertsTab students={students} onMarkPaid={markPaid} />}
      </main>

      {/* Modais */}
      {studentModal && (
        <StudentModal
          student={studentModal === "new" ? null : studentModal}
          role={role}
          onSave={saveStudent}
          onClose={() => setStudentModal(null)}
        />
      )}
      {expenseModal && role.canManageExpenses && <ExpenseModal onSave={saveExpense} onClose={() => setExpenseModal(false)} />}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 9999,
          background: COLORS.slate900, color: "white", borderRadius: 10,
          padding: "13px 20px", boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          fontSize: 13, fontWeight: 500,
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}
