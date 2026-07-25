import { COLORS, FONT } from "../../constants";
import { fmt, getPaymentAlert } from "../../utils/helpers";
import { WhatsAppButton } from "../common";

export default function AlertsTab({ students, onMarkPaid }) {
  const alertStudents = students.filter((s) => getPaymentAlert(s) !== null);
  const overdue = alertStudents.filter((s) => getPaymentAlert(s)?.type === "overdue");
  const dueSoon = alertStudents.filter((s) => getPaymentAlert(s)?.type === "due_soon");

  const cardStyle = (borderColor) => ({
    background: "white", borderRadius: 10, padding: "16px 20px",
    border: `1px solid ${borderColor}`,
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexWrap: "wrap", gap: 12,
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Aviso sobre automação */}
      <div style={{
        background: COLORS.warningSoft, border: `1px solid ${COLORS.warning}44`,
        borderRadius: 10, padding: "14px 18px",
      }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.warning }}>
          Sobre as notificações por WhatsApp
        </div>
        <div style={{ fontSize: 13, color: COLORS.slate700, marginTop: 6, lineHeight: 1.6 }}>
          Os botões abaixo abrem o WhatsApp com uma mensagem pré-preenchida.
          Para envio automático (5 dias antes do vencimento e 1 dia após),
          é necessária integração com a API do WhatsApp Business.
        </div>
      </div>

      {alertStudents.length === 0 && (
        <div style={{
          background: COLORS.successSoft, borderRadius: 10, padding: 32,
          textAlign: "center", color: COLORS.success,
        }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Tudo em dia</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Nenhum aluno com vencimento próximo ou em atraso.</div>
        </div>
      )}

      {overdue.length > 0 && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.danger, marginBottom: 10 }}>
            Em Atraso ({overdue.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {overdue.map((s) => {
              const a = getPaymentAlert(s);
              return (
                <div key={s.id} style={cardStyle(`${COLORS.danger}44`)}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.slate900 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: COLORS.slate500 }}>
                      Vencimento dia {s.dueDay} · {s.modalidade} {s.contractedDays}x · {fmt(s.fee)}
                    </div>
                    <div style={{ fontSize: 12, color: COLORS.danger, fontWeight: 700, marginTop: 4 }}>
                      {a.days} dia(s) em atraso
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <WhatsAppButton student={s} />
                    <button onClick={() => onMarkPaid(s.id)} style={{
                      padding: "7px 14px", borderRadius: 8, border: "none",
                      background: COLORS.successSoft, color: COLORS.success,
                      fontWeight: 600, fontSize: 12, cursor: "pointer", fontFamily: FONT,
                    }}>
                      Marcar como Pago
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {dueSoon.length > 0 && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.warning, marginBottom: 10 }}>
            Vence nos Próximos 5 Dias ({dueSoon.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dueSoon.map((s) => {
              const a = getPaymentAlert(s);
              return (
                <div key={s.id} style={cardStyle(`${COLORS.warning}44`)}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.slate900 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: COLORS.slate500 }}>
                      Vencimento dia {s.dueDay} · {s.modalidade} {s.contractedDays}x · {fmt(s.fee)}
                    </div>
                    <div style={{ fontSize: 12, color: COLORS.warning, fontWeight: 700, marginTop: 4 }}>
                      Vence em {a.days} dia(s)
                    </div>
                  </div>
                  <WhatsAppButton student={s} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
