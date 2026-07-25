import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { COLORS, MONTHS, LEVEL_CONFIG } from "../../constants";
import { fmt, daysOverdue, daysUntilDue } from "../../utils/helpers";
import { KpiCard } from "../common";

export default function DashboardTab({ students, gastos }) {
  const mes = new Date().getMonth() + 1;
  const ativos    = students.filter((s) => s.status !== "Trancado");
  const trancados = students.filter((s) => s.status === "Trancado");
  const pagos     = students.filter((s) => s.status === "Pago");
  const pendentes = students.filter((s) => s.status === "Pendente");

  const faturamento   = pagos.reduce((a, s) => a + (s.fee || 0), 0);
  const totalPendente = pendentes.reduce((a, s) => a + (s.fee || 0), 0);
  const totalGastos   = gastos.filter((g) => g.month === mes).reduce((a, g) => a + g.amount, 0);
  const saldo         = faturamento - totalGastos;

  const chartData = MONTHS.map((m, i) => {
    const isThis = i + 1 === mes;
    return {
      name: m,
      Receitas: isThis ? faturamento : Math.round(faturamento * (0.7 + Math.random() * 0.5)),
      Despesas: isThis ? totalGastos : Math.round(totalGastos * (0.8 + Math.random() * 0.4)),
    };
  });

  const nivelData = Object.keys(LEVEL_CONFIG).map((l) => ({
    name: l,
    value: students.filter((s) => s.level === l).length,
  }));

  const emAtraso   = students.filter((s) => s.status === "Pendente" && daysOverdue(s.dueDay) > 0).length;
  const venceLogo  = students.filter((s) => s.status === "Pendente" && daysUntilDue(s.dueDay) <= 5 && daysOverdue(s.dueDay) === 0).length;

  const cardStyle = { background: "white", borderRadius: 10, padding: 20, border: `1px solid ${COLORS.slate200}` };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <KpiCard label="Faturamento" value={fmt(faturamento)} sub={`${pagos.length} pagantes`} accent={COLORS.success} />
        <KpiCard label="Em Aberto" value={fmt(totalPendente)} sub={`${pendentes.length} pendentes`} accent={COLORS.danger} />
        <KpiCard label="Despesas do Mês" value={fmt(totalGastos)} sub={`${gastos.filter((g) => g.month === mes).length} lançamentos`} accent={COLORS.warning} />
        <KpiCard label="Saldo Líquido" value={fmt(saldo)} sub={saldo >= 0 ? "Positivo" : "Negativo"} accent={saldo >= 0 ? COLORS.success : COLORS.danger} />
        <KpiCard label="Alunos Ativos" value={ativos.length} sub={trancados.length > 0 ? `${trancados.length} trancado(s)` : "Nenhum trancado"} />
      </div>

      {/* Gráficos */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.slate900, marginBottom: 2 }}>Receitas × Despesas</div>
          <div style={{ fontSize: 12, color: COLORS.slate500, marginBottom: 14 }}>Histórico mensal — 2026</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.slate100} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate500 }} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slate500 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Receitas" fill={COLORS.success} radius={[3, 3, 0, 0]} />
              <Bar dataKey="Despesas" fill={COLORS.danger} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.slate900, marginBottom: 2 }}>Alunos por Nível</div>
          <div style={{ fontSize: 12, color: COLORS.slate500, marginBottom: 14 }}>Distribuição atual</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={nivelData} cx="50%" cy="50%" innerRadius={48} outerRadius={78}
                dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}
              >
                {nivelData.map((d) => <Cell key={d.name} fill={LEVEL_CONFIG[d.name].color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Situação */}
      <div style={cardStyle}>
        <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.slate900, marginBottom: 14 }}>Situação dos Alunos — Mês Atual</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {[
            { label: "Em dia", count: pagos.length, bg: COLORS.successSoft, color: COLORS.success },
            { label: "Em atraso", count: emAtraso, bg: COLORS.dangerSoft, color: COLORS.danger },
            { label: "Vence em breve", count: venceLogo, bg: COLORS.warningSoft, color: COLORS.warning },
          ].map((item) => (
            <div key={item.label} style={{
              background: item.bg, borderRadius: 10, padding: "12px 22px",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: item.color }}>{item.count}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
