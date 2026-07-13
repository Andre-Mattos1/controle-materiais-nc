'use client';

import { useState } from 'react';
import { fmtNum, statusLabel } from '../lib/utils';

export default function AmarradoGroup({ group, profile, selected, onToggleSelect, onAskGroup, onEditItem, onDeleteItem }) {
  const [open, setOpen] = useState(true);
  const { amarrado, itens } = group;
  const isQualidade = profile?.role === 'qualidade';
  const status = itens[0]?.status; // um amarrado é sempre uniforme (mesmo status em todos os itens)

  // peso já vem repetido em cada item do mesmo amarrado (é o peso do pacote
  // inteiro) — por isso usamos o valor de um item só, não a soma.
  const pesoAmarrado = itens[0]?.peso;

  return (
    <div className="bg-white border border-[#dbe2e7] rounded-lg mb-3 overflow-hidden">
      <div className="w-full flex items-center justify-between px-4 py-3 bg-[#f7f9fa]">
        <div className="flex items-center gap-3">
          {status === 'disponivel' && (
            <input
              type="checkbox"
              checked={!!selected}
              onChange={() => onToggleSelect(amarrado)}
              className="w-4 h-4 accent-[#161f29] cursor-pointer"
            />
          )}
          <button onClick={() => setOpen(!open)} className="flex items-center gap-3 text-left">
            <span className="font-display font-semibold text-sm text-[#161f29]">
              Amarrado {amarrado}
            </span>
            <span className="text-[11.5px] text-[#5c6b76]">
              {itens.length} {itens.length > 1 ? 'itens' : 'item'} · {fmtNum(pesoAmarrado, 1)} kg (pacote)
            </span>
            <span className={`status-pill ${status}`}>{statusLabel(status)}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {status === 'vendido' && isQualidade && (
            <button
              onClick={() => onAskGroup('return', group)}
              className="border border-[#a8d9bf] text-[#166f45] bg-[#f2fbf6] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#e2f3ea]"
            >
              Retornar amarrado
            </button>
          )}
          <button onClick={() => setOpen(!open)} className="text-[#5c6b76] text-xs">
            {open ? '▲ recolher' : '▼ expandir'}
          </button>
        </div>
      </div>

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
                {isQualidade && <th className="text-left px-2.5 py-2 font-semibold">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {itens.map((it) => (
                <tr key={it.id} className="border-b border-[#dbe2e7]">
                  <td className="px-2.5 py-2 font-mono">{it.codigo || '-'}</td>
                  <td className="px-2.5 py-2 min-w-[220px] max-w-[340px] whitespace-normal leading-snug">{it.descricao}</td>
                  <td className="px-2.5 py-2">
                    {it.liga ? <span className="font-mono text-[11px] bg-[#d6e0e7] text-[#2a3d4f] px-1.5 py-0.5 rounded">{it.liga}</span> : '-'}
                  </td>
                  <td className="px-2.5 py-2">{it.acabamento || '-'}</td>
                  <td className="px-2.5 py-2 font-mono">{fmtNum(it.qtde_m, 2)}</td>
                  {isQualidade && (
                    <td className="px-2.5 py-2">
                      <div className="flex gap-1.5 flex-wrap">
                        <button onClick={() => onEditItem(it)} className="border border-[#c2ccd2] rounded px-2.5 py-1.5 text-[11.5px] font-semibold text-[#5c6b76] hover:bg-[#eef1f3]">Editar</button>
                        <button onClick={() => onDeleteItem(it)} className="border border-[#eeb0aa] text-[#a3372a] rounded px-2.5 py-1.5 text-[11.5px] font-semibold hover:bg-[#fbe7e5]">Excluir</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
