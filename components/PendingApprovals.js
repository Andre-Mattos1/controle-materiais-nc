'use client';

import { fmtNum, fmtDate } from '../lib/utils';

export default function PendingApprovals({ pedidos, profile, onDecide }) {
  if (!pedidos || pedidos.length === 0) return null;
  const isPcac = profile?.role === 'pcac';

  return (
    <div className="mb-6">
      <h2 className="font-display font-semibold text-sm text-[#161f29] mb-2.5 flex items-center gap-2">
        Reservas pendentes de aprovação
        <span className="bg-[#fdf1de] text-[#8a5a05] border border-[#f0c877] rounded-full px-2 py-0.5 text-[11px] font-semibold">
          {pedidos.length}
        </span>
      </h2>

      <div className="flex flex-col gap-2.5">
        {pedidos.map((p) => (
          <div key={p.clientePedido} className="bg-[#fffaf1] border border-[#f0c877] rounded-lg p-4">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div>
                <p className="font-display font-semibold text-sm text-[#161f29]">{p.clientePedido}</p>
                <p className="text-[11.5px] text-[#8a5a05]">
                  Reservado por {p.reservadoPor} · {fmtDate(p.dataReserva)}
                </p>
              </div>
              {isPcac && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onDecide('reject', p)}
                    className="border border-[#f0c877] text-[#8a5a05] bg-white rounded px-3 py-1.5 text-[12px] font-semibold hover:bg-[#fdf1de]"
                  >
                    Recusar pedido
                  </button>
                  <button
                    onClick={() => onDecide('approve', p)}
                    className="border border-[#b8adf0] text-[#4c3aa8] bg-white rounded px-3 py-1.5 text-[12px] font-semibold hover:bg-[#eae7fb]"
                  >
                    Aprovar pedido
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {p.amarrados.map((g) => (
                <span key={g.amarrado} className="bg-white border border-[#f0c877] rounded-full px-3 py-1 text-[11.5px] font-mono">
                  Amarrado {g.amarrado} · {g.itens.length} it. · {fmtNum(g.itens[0]?.peso, 1)} kg
                </span>
              ))}
            </div>
            <p className="text-[11.5px] text-[#8a5a05] mt-2 font-semibold">
              Total: {p.itens.length} item(ns) · {fmtNum(p.peso, 1)} kg
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
