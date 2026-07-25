import { useState } from "react";
import { COLORS, FONT, MONTHS_FULL, PAYMENT_METHODS, PAYMENT_STATUS } from "../../constants";
import { fmt } from "../../utils/helpers";

/**
 * Área de Histórico de Pagamentos.
 *
 * Hoje: alimentada por mockPayments.js
 * Futuro: alimentada pelo webhook do gateway (Asaas/Mercado Pago),
 *         que grava no banco e atualiza esta tela automaticamente.
 *
 * O botão "Simular pagamento recebido" demonstra como um webhook
 * atualizaria um pagamento pendente para "pago" em tempo real.
 */
export default function PaymentsTab({ payments, setPayments, students }) {
  const [filter, setFilter] = useState("todos");
  const [methodFilter, setMethodFilter] = useState("todos");

  function studentName(id) {
    return students.find((s) => s.id === id)?.name || `Aluno #${id}`;
  }

  // ── Estatísticas ──
  const totalPago     = payments.filter((p) => p.status === "pago").reduce((a, p) => a + p.value, 0);
  const totalPendente = payments.filter((p) => p.status === "pendente").reduce((a, p) => a + p.value, 0);
  const totalAtrasado = payments.filter((p) => p.status === "atrasado").reduce((a, p) => a + p.value, 0);
  const totalFuturo   = payments.filter((p) => p.status === "futuro").reduce((a, p) => a + p.value, 0);

  // ── Filtro ──
  const filtered = payments.filter((p) => {
    const statusOk = filter === "todos" || p.status === filter;
    const methodOk = methodFilter === "todos" || p.method === methodFilter;
    return statusOk && methodOk;
  });

  // Ordena: atrasados → pendentes → pagos (mais recente) → futuros
  const order = { atrasado: 0, pendente: 1, pago: 2, futuro: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    return (b.paidDate || b.dueDate).localeCompare(a.paidDate || a.dueDate);
  });

  // ── Simulação de webhook (marca pendente/atrasado como pago) ──
  function simulatePayment(payId) {
    const methods = ["pix", "cartao_credito", "cartao_debito"];
    const method = methods[Math.floor(Math.random() * methods.length)];
    const pay = payments.find((p) => p.id === payId);
    const isResp = Math.random() > 0.5;
    setPayments((prev) => prev.map((p) =>
      p.id !== payId ? p : {
        ...p,
        status: "pago",
        method,
        paidDate: new Date().toISOString().split("T")[0],
        paidBy: isResp ? "responsavel" : "aluno",
        payerName: isResp ? "Responsável" : studentName(pay.studentId),
      }
    ));
  }

  const cardStyle = { background: "white", borderRadius: 10, border: `1px solid ${COLORS.slate200}` };

  function StatCard({ label, value, count, color, bg }) {
    return (
      <div style={{ background: "white", borderRadius: 10, padding: "16px 18px", border: `1px solid ${COLORS.slate200}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block" }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slate500, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</span>
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.slate900 }}>{fmt(value)}</div>
        <div style={{ fontSize: 12, color: COLORS.slate500 }}>{count} pagamento(s)</div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Banner de automação futura */}
      <div style={{
        background: COLORS.accentSoft, border: `1px solid ${COLORS.accent}33`,
        borderRadius: 10, padding: "14px 18px",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10,
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.accent }}>
            Conciliação automática de pagamentos
          </div>
          <div style={{ fontSize: 12, color: COLORS.slate700, marginTop: 4, lineHeight: 1.5, maxWidth: 620 }}>
            Quando integrado ao gateway (Asaas / Mercado Pago), cada pagamento via Pix, cartão ou boleto
            atualizará esta tela automaticamente — informando valor, forma de pagamento e quem pagou (aluno ou responsável).
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <StatCard label="Recebido" value={totalPago} count={payments.filter((p) => p.status === "pago").length} color={PAYMENT_STATUS.pago.color} />
        <StatCard label="A vencer" value={totalPendente} count={payments.filter((p) => p.status === "pendente").length} color={PAYMENT_STATUS.pendente.color} />
        <StatCard label="Atrasado" value={totalAtrasado} count={payments.filter((p) => p.status === "atrasado").length} color={PAYMENT_STATUS.atrasado.color} />
        <StatCard label="Futuros" value={totalFuturo} count={payments.filter((p) => p.status === "futuro").length} color={PAYMENT_STATUS.futuro.color} />
      </div>

      {/* Filtros */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{
          padding: "9px 14px", border: `1px solid ${COLORS.slate200}`, borderRadius: 8,
          fontSize: 13, outline: "none", background: "white", fontFamily: FONT,
        }}>
          <option value="todos">Todos os status</option>
          <option value="pago">Pagos</option>
          <option value="pendente">A vencer</option>
          <option value="atrasado">Atrasados</option>
          <option value="futuro">Futuros</option>
        </select>
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} style={{
          padding: "9px 14px", border: `1px solid ${COLORS.slate200}`, borderRadius: 8,
          fontSize: 13, outline: "none", background: "white", fontFamily: FONT,
        }}>
          <option value="todos">Todas as formas</option>
          {Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <span style={{ fontSize: 12, color: COLORS.slate500 }}>{sorted.length} registro(s)</span>
      </div>

      {/* Tabela */}
      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
            <thead>
              <tr style={{ background: COLORS.slate50, borderBottom: `1px solid ${COLORS.slate200}` }}>
                {["Competência", "Aluno", "Valor", "Vencimento", "Status", "Forma", "Pago por", "Ação"].map((h) => (
                  <th key={h} style={{
                    padding: "11px 16px", fontSize: 11, fontWeight: 600, color: COLORS.slate500,
                    textAlign: "left", textTransform: "uppercase", letterSpacing: "0.4px", whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => {
                const st = PAYMENT_STATUS[p.status] || {};
                const mt = p.method ? PAYMENT_METHODS[p.method] : null;
                const compLabel = p.reference
                  ? `${MONTHS_FULL[parseInt(p.reference.slice(5, 7)) - 1]} ${p.reference.slice(0, 4)}`
                  : "—";
                return (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${COLORS.slate100}` }}>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: COLORS.slate700 }}>{compLabel}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 600, fontSize: 13, color: COLORS.slate900 }}>
                      {studentName(p.studentId)}
                    </td>
                    <td style={{ padding: "12px 16px", fontWeight: 700, fontSize: 13, color: COLORS.slate900 }}>
                      {fmt(p.value)}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: COLORS.slate500 }}>
                      {new Date(p.dueDate + "T12:00").toLocaleDateString("pt-BR")}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: st.bg, color: st.color,
                        borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600,
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: st.color }} />
                        {st.label}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {mt ? (
                        <span style={{ background: mt.bg, color: mt.color, borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                          {mt.label}
                        </span>
                      ) : (
                        <span style={{ fontSize: 12, color: COLORS.slate400 }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {p.paidBy ? (
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.slate700 }}>
                            {p.paidBy === "responsavel" ? "Responsável" : "Aluno"}
                          </div>
                          {p.payerName && <div style={{ fontSize: 11, color: COLORS.slate400 }}>{p.payerName}</div>}
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: COLORS.slate400 }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {(p.status === "pendente" || p.status === "atrasado") ? (
                        <button onClick={() => simulatePayment(p.id)} title="Simula o recebimento que viria do gateway" style={{
                          padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer",
                          fontSize: 11, fontWeight: 600, background: COLORS.successSoft, color: COLORS.success, fontFamily: FONT,
                        }}>
                          Registrar pagamento
                        </button>
                      ) : p.status === "pago" ? (
                        <span style={{ fontSize: 12, color: COLORS.slate400 }}>
                          {p.paidDate && new Date(p.paidDate + "T12:00").toLocaleDateString("pt-BR")}
                        </span>
                      ) : (
                        <span style={{ fontSize: 12, color: COLORS.slate400 }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ fontSize: 11, color: COLORS.slate400, textAlign: "center" }}>
        O botão "Registrar pagamento" simula o que o webhook do gateway fará automaticamente na versão integrada.
      </div>
    </div>
  );
}
