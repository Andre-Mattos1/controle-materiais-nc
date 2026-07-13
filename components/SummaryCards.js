'use client';

import { amarradosDisponiveis } from '../lib/utils';

export default function SummaryCards({ items }) {
  const total = items.length;
  const disp = items.filter((i) => i.status === 'disponivel').length;
  const res = items.filter((i) => i.status === 'reservado').length;
  const vend = items.filter((i) => i.status === 'vendido').length;
  const amarradosDisp = amarradosDisponiveis(items);

  const cards = [
    { label: 'Total de itens', value: total, border: 'border-l-[#4a6478]' },
    { label: 'Amarrados disponíveis', value: amarradosDisp, border: 'border-l-[#1f9d6b]' },
    { label: 'Disponíveis', value: disp, border: 'border-l-[#1f9d6b]' },
    { label: 'Reservados', value: res, border: 'border-l-[#e0982b]' },
    { label: 'Vendidos', value: vend, border: 'border-l-[#6b4c9a]' }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
      {cards.map((c) => (
        <div key={c.label} className={`bg-white border border-[#dbe2e7] rounded-lg p-4 border-l-4 ${c.border}`}>
          <p className="text-[11px] uppercase tracking-wide font-semibold text-[#5c6b76] mb-1.5">{c.label}</p>
          <p className="font-display font-bold text-2xl">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
