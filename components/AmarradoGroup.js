'use client';

import { useState } from 'react';
import { fmtNum, statusLabel } from '../lib/utils';

export default function AmarradoGroup({ group, profile, onReserve, onAsk, onEdit }) {
  const [open, setOpen] = useState(true);
  const { amarrado, itens } = group;
  const isQualidade = profile?.role === 'qualidade';
  const isPcac = profile?.role === 'pcac';

  // peso já vem repetido por item dentro do mesmo amarrado (é o peso do pacote
  // inteiro, não do item) — por isso usamos o valor de um item só, não a soma.
  const pesoAmarrado = itens[0]?.peso;

  return (
    <div className="bg-white border border-[#dbe2e7] rounded-lg mb-3 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#f7f9fa] hover:bg-[#eef1f3] text-left"
      >
        <div className="flex items-center gap-3">
          <span className="font-display font-semibold text-sm text-[#161f29]">
            Amarrado {amarrado}
          </span>
          <span className="text-[11.5px] text-[#5c6b76]">
            {itens.length} item{itens.length > 1 ? 'ns' : ''} · {fmtNum(pesoAmarrado, 1)} kg (pacote)
          </span>
        </div>
        <span className="text-[#5c6b76] text-xs">{open ? '▲ recolher' : '▼ expandir'}</span>
      </button>

      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] border-collapse">
            <thead>
              <tr className="bg-[#161f29] text-white text-[10.5px] uppercase tracking-wide">
                <th className="text-left px-2.5 py-2 font-semibold">Código</th>
                <th className="text-left px-2.5 py-2 font-semibold">Descrição</th>
                <th className="text-left px-2.5 py-2 font-semibold">Liga</th>
                <th className="text-left px-2.5 py-2 font-semibold">Acabamento</th>
                <th className="text-left px-2.5 py-2 font-semibold">Qtde (m)</th>
                <th className="text-left px-2.5 py-2 font-semibold">Saldo NC</th>
                <th className="text-left px-2.5 py-2 font-semibold">Status</th>
                <th className="text-left px-2.5 py-2 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((it) => (
                <tr
                  key={it.id}
                  className={`border-b border-[#dbe2e7] ${
                    it.status === 'reservado' ? 'bg-[#fffaf1]' : it.status === 'vendido' ? 'bg-[#f8f6fd]' : ''
                  }`}
                >
                  <td className="px-2.5 py-2 font-mono">{it.codigo || '-'}</td>
                  <td className="px-2.5 py-2 min-w-[220px] max-w-[340px] whitespace-normal leading-snug">{it.descricao}</td>
                  <td className="px-2.5 py-2">
                    {it.liga ? <span className="font-mono text-[11px] bg-[#d6e0e7] text-[#2a3d4f] px-1.5 py-0.5 rounded">{it.liga}</span> : '-'}
                  </td>
                  <td className="px-2.5 py-2">{it.acabamento || '-'}</td>
                  <td className="px-2.5 py-2 font-mono">{fmtNum(it.qtde_m, 2)}</td>
                  <td className="px-2.5 py-2 font-mono">{fmtNum(it.saldo_nc, 0)}</td>
                  <td className="px-2.5 py-2">
                    <span className={`status-pill ${it.status}`}>{statusLabel(it.status)}</span>
                    {it.status === 'reservado' && (
                      <span className="block text-[10.5px] text-[#5c6b76] mt-0.5">
                        {it.cliente_pedido} · {it.reservado_por}
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-2">
                    <div className="flex gap-1.5 flex-wrap">
                      {it.status === 'disponivel' && (
                        <button onClick={() => onReserve(it)} className="border border-[#a8d9bf] text-[#166f45] bg-[#f2fbf6] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#e2f3ea]">Reservar</button>
                      )}
                      {it.status === 'reservado' && isPcac && (
                        <>
                          <button onClick={() => onAsk('approve', it)} className="border border-[#b8adf0] text-[#4c3aa8] bg-[#f7f5fe] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#eae7fb]">Aprovar</button>
                          <button onClick={() => onAsk('reject', it)} className="border border-[#f0c877] text-[#8a5a05] bg-[#fffaf1] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#fdf1de]">Recusar</button>
                        </>
                      )}
                      {it.status === 'vendido' && isQualidade && (
                        <button onClick={() => onAsk('return', it)} className="border border-[#a8d9bf] text-[#166f45] bg-[#f2fbf6] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#e2f3ea]">Retornar</button>
                      )}
                      {isQualidade && (
                        <>
                          <button onClick={() => onEdit(it)} className="border border-[#c2ccd2] rounded px-2.5 py-1.5 text-[11.5px] font-semibold text-[#5c6b76] hover:bg-[#eef1f3]">Editar</button>
                          <button onClick={() => onAsk('delete', it)} className="border border-[#eeb0aa] text-[#a3372a] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#fbe7e5]">Excluir</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
