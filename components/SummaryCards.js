'use client';

import { amarradosDisponiveis } from '../lib/utils';

export default function SummaryCards({ items }) {
  const total = items.length;
  const disp = items.filter((i) => i.status === 'disponivel').length;
  const res = items.filter((i) => i.status === 'reservado').length;
  const vend = items.filter((i) => i.status === 'vendido').length;
  const amarradosDisp = amarradosDisponiveis(items);

  const cards = [
    { label: 'Total de itens', value: total, color: 'var(--elinox)' },
    { label: 'Amarrados disponíveis', value: amarradosDisp, color: 'var(--green)' },
    { label: 'Disponíveis', value: disp, color: 'var(--green)' },
    { label: 'Reservados', value: res, color: 'var(--yellow)' },
    { label: 'Vendidos', value: vend, color: 'var(--purple)' }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-lg p-4 border-l-4"
          style={{ background: 'var(--bg-card)', borderColor: c.color, boxShadow: 'var(--shadow)' }}
        >
          <p className="text-[11px] uppercase tracking-wide font-semibold mb-1.5" style={{ color: 'var(--text-dim)' }}>{c.label}</p>
          <p className="font-display font-bold text-[26px] leading-none">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
