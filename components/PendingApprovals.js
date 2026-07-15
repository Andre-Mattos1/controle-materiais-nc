'use client';

import { fmtNum, fmtDate } from '../lib/utils';

export default function PendingApprovals({ pedidos, profile, onDecide }) {
  if (!pedidos || pedidos.length === 0) return null;
  const isPcac = profile?.role === 'pcac';

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2.5">
        <p className="section-label">Reservas pendentes de aprovação</p>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-semibold border"
          style={{ background: 'var(--yellow-bg)', color: 'var(--yellow)', borderColor: 'var(--yellow-border)' }}
        >
          {pedidos.length}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {pedidos.map((p) => (
          <div
            key={p.clientePedido}
            className="rounded-lg p-4 border"
            style={{ background: 'var(--yellow-bg)', borderColor: 'var(--yellow-border)' }}
          >
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div>
                <p className="font-display font-bold text-[15px]">{p.clientePedido}</p>
                <p className="text-[11.5px]" style={{ color: 'var(--yellow)' }}>
                  Reservado por {p.reservadoPor} · {fmtDate(p.dataReserva)}
                </p>
              </div>
              {isPcac && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onDecide('reject', p)}
                    className="rounded px-3 py-1.5 text-[12px] font-semibold border"
                    style={{ borderColor: 'var(--yellow-border)', color: 'var(--yellow)', background: 'var(--bg-card)' }}
                  >
                    Recusar pedido
                  </button>
                  <button
                    onClick={() => onDecide('approve', p)}
                    className="rounded px-3 py-1.5 text-[12px] font-semibold border"
                    style={{ borderColor: 'var(--purple-border)', color: 'var(--purple)', background: 'var(--bg-card)' }}
                  >
                    Aprovar pedido
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {p.amarrados.map((g) => (
                <span
                  key={g.amarrado}
                  className="rounded-full px-3 py-1 text-[11.5px] font-mono border"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--yellow-border)' }}
                >
                  Amarrado {g.amarrado} · {g.itens.length} it. · {fmtNum(g.itens[0]?.peso, 1)} kg
                </span>
              ))}
            </div>
            <p className="text-[11.5px] mt-2 font-semibold" style={{ color: 'var(--yellow)' }}>
              Total: {p.itens.length} item(ns) · {fmtNum(p.peso, 1)} kg
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
