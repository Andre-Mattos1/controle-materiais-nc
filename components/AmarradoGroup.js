'use client';

import { useState } from 'react';
import { fmtNum, statusLabel } from '../lib/utils';

export default function AmarradoGroup({ group, profile, selected, onToggleSelect, onAskGroup, onEditItem, onDeleteItem }) {
  const [open, setOpen] = useState(true);
  const { amarrado, itens } = group;
  const isQualidade = profile?.role === 'qualidade';
  const status = itens[0]?.status;
  const pesoAmarrado = itens[0]?.peso;

  return (
    <div className="rounded-lg mb-3 overflow-hidden border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-soft)', boxShadow: 'var(--shadow)' }}>
      <div className="w-full flex items-center justify-between px-4 py-3" style={{ background: 'var(--bg-light)' }}>
        <div className="flex items-center gap-3">
          {status === 'disponivel' && (
            <input
              type="checkbox"
              checked={!!selected}
              onChange={() => onToggleSelect(amarrado)}
              className="w-4 h-4 cursor-pointer"
              style={{ accentColor: 'var(--elinox)' }}
            />
          )}
          <button onClick={() => setOpen(!open)} className="flex items-center gap-3 text-left">
            <span className="font-display font-bold text-[15px]">Amarrado {amarrado}</span>
            <span
              className="font-display font-bold text-[13px] px-2.5 py-1 rounded"
              style={{ background: 'var(--elinox-glow)', color: 'var(--elinox-dark)' }}
            >
              {itens.length} {itens.length > 1 ? 'itens' : 'item'}
            </span>
            <span
              className="font-display font-bold text-[13px] px-2.5 py-1 rounded"
              style={{ background: 'var(--elinox-glow)', color: 'var(--elinox-dark)' }}
            >
              {fmtNum(pesoAmarrado, 1)} kg
            </span>
            <span className={`status-pill ${status}`}>{statusLabel(status)}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {status === 'vendido' && isQualidade && (
            <button
              onClick={() => onAskGroup('return', group)}
              className="rounded px-2.5 py-1.5 text-[11.5px] font-semibold border"
              style={{ borderColor: 'var(--green-border)', color: 'var(--green)', background: 'var(--green-bg)' }}
            >
              Retornar amarrado
            </button>
          )}
          <button onClick={() => setOpen(!open)} className="text-xs" style={{ color: 'var(--text-dim)' }}>
            {open ? '▲ recolher' : '▼ expandir'}
          </button>
        </div>
      </div>

      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] border-collapse">
            <thead>
              <tr style={{ background: 'var(--elinox)' }}>
                <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Código</th>
                <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Descrição</th>
                <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Liga</th>
                <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Acabamento</th>
                <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Qtde (m)</th>
                {isQualidade && <th className="text-left px-2.5 py-2 font-display font-semibold text-[10.5px] uppercase tracking-wide text-white">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {itens.map((it) => (
                <tr key={it.id} className="border-b" style={{ borderColor: 'var(--border-soft)' }}>
                  <td className="px-2.5 py-2 font-mono">{it.codigo || '-'}</td>
                  <td className="px-2.5 py-2 min-w-[220px] max-w-[340px] whitespace-normal leading-snug">{it.descricao}</td>
                  <td className="px-2.5 py-2">
                    {it.liga ? (
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded" style={{ background: 'var(--elinox-glow)', color: 'var(--elinox-dark)' }}>
                        {it.liga}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-2.5 py-2">{it.acabamento || '-'}</td>
                  <td className="px-2.5 py-2 font-mono">{fmtNum(it.qtde_m, 2)}</td>
                  {isQualidade && (
                    <td className="px-2.5 py-2">
                      <div className="flex gap-1.5 flex-wrap">
                        <button
                          onClick={() => onEditItem(it)}
                          className="rounded px-2.5 py-1.5 text-[11.5px] font-semibold border"
                          style={{ borderColor: 'var(--border-soft)', color: 'var(--text-dim)' }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onDeleteItem(it)}
                          className="rounded px-2.5 py-1.5 text-[11.5px] font-semibold border"
                          style={{ borderColor: 'var(--red-border)', color: 'var(--red)', background: 'var(--red-bg)' }}
                        >
                          Excluir
                        </button>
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
