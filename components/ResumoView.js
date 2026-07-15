'use client';

import { resumoPorTipoLiga, fmtNum, categoriaLabel } from '../lib/utils';

export default function ResumoView({ items }) {
  const { rows, totals } = resumoPorTipoLiga(items);

  return (
    <div>
      <p className="section-label mb-4">Resumo por tipo de material e liga</p>

      <div className="rounded-lg border overflow-hidden mb-3" style={{ borderColor: 'var(--border-soft)', boxShadow: 'var(--shadow)' }}>
        <table className="w-full text-[13px] border-collapse">
          <thead>
            <tr style={{ background: 'var(--elinox)' }}>
              {['Tipo de Material', 'Liga', 'Itens', 'Amarrados', 'Metragem (m)', 'Peso (kg)'].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-display font-semibold text-[12px] uppercase tracking-wide text-white">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.categoria + r.liga}
                style={{
                  background: i % 2 === 0 ? 'var(--bg-card)' : 'var(--bg-light)',
                  borderBottom: '1px solid var(--border-soft)'
                }}
              >
                <td className="px-4 py-2.5">{categoriaLabel(r.categoria)}</td>
                <td className="px-4 py-2.5 font-mono">{r.liga}</td>
                <td className="px-4 py-2.5 font-mono">{r.itens}</td>
                <td className="px-4 py-2.5 font-mono">{r.amarrados}</td>
                <td className="px-4 py-2.5 font-mono">{r.metragem > 0 ? fmtNum(r.metragem, 2) : '-'}</td>
                <td className="px-4 py-2.5 font-mono">{fmtNum(r.peso, 1)}</td>
              </tr>
            ))}
            <tr style={{ background: 'var(--elinox-glow)', fontWeight: 700 }}>
              <td className="px-4 py-3">TOTAL</td>
              <td className="px-4 py-3"></td>
              <td className="px-4 py-3 font-mono">{totals.itens}</td>
              <td className="px-4 py-3 font-mono">{totals.amarrados}</td>
              <td className="px-4 py-3 font-mono">{fmtNum(totals.metragem, 2)}</td>
              <td className="px-4 py-3 font-mono">{fmtNum(totals.peso, 1)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--text-dim)' }}>
        Peso é contado uma vez por amarrado (pacote), não por item individual. Em amarrados com mais
        de um formato dentro do mesmo pacote, o peso do pacote é somado em ambas as categorias —
        pequena sobreposição pontual. Metragem não se aplica a algumas barras (medidas em polegadas/peça).
      </p>
    </div>
  );
}
