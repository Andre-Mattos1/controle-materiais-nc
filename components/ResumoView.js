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
              <th rowSpan={2} className="text-left px-4 py-2.5 font-display font-semibold text-[12px] uppercase tracking-wide text-white align-bottom">Tipo de Material</th>
              <th rowSpan={2} className="text-left px-4 py-2.5 font-display font-semibold text-[12px] uppercase tracking-wide text-white align-bottom">Liga</th>
              <th colSpan={2} className="text-center px-4 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white border-b border-white/25">Disponível</th>
              <th colSpan={2} className="text-center px-4 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white border-b border-white/25">Saiu (reservado + vendido)</th>
            </tr>
            <tr style={{ background: 'var(--elinox-dark)' }}>
              <th className="text-center px-3 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white">Amarrados</th>
              <th className="text-center px-3 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white">Peso (kg)</th>
              <th className="text-center px-3 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white">Amarrados</th>
              <th className="text-center px-3 py-1.5 font-display font-semibold text-[11px] uppercase tracking-wide text-white">Peso (kg)</th>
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
                <td className="px-3 py-2.5 font-mono text-center" style={{ color: 'var(--green)' }}>{r.amarradosDisp}</td>
                <td className="px-3 py-2.5 font-mono text-center" style={{ color: 'var(--green)' }}>{fmtNum(r.pesoDisp, 1)}</td>
                <td className="px-3 py-2.5 font-mono text-center" style={{ color: 'var(--purple)' }}>{r.amarradosSaiu}</td>
                <td className="px-3 py-2.5 font-mono text-center" style={{ color: 'var(--purple)' }}>{fmtNum(r.pesoSaiu, 1)}</td>
              </tr>
            ))}
            <tr style={{ background: 'var(--elinox-glow)', fontWeight: 700 }}>
              <td className="px-4 py-3">TOTAL</td>
              <td className="px-4 py-3"></td>
              <td className="px-3 py-3 font-mono text-center" style={{ color: 'var(--green)' }}>{totals.amarradosDisp}</td>
              <td className="px-3 py-3 font-mono text-center" style={{ color: 'var(--green)' }}>{fmtNum(totals.pesoDisp, 1)}</td>
              <td className="px-3 py-3 font-mono text-center" style={{ color: 'var(--purple)' }}>{totals.amarradosSaiu}</td>
              <td className="px-3 py-3 font-mono text-center" style={{ color: 'var(--purple)' }}>{fmtNum(totals.pesoSaiu, 1)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--text-dim)' }}>
        "Disponível" conta amarrados totalmente livres. "Saiu" junta reservado + vendido. Peso é
        contado uma vez por amarrado (pacote), não por item individual. Em amarrados com mais de
        um formato dentro do mesmo pacote, o peso do pacote é somado em ambas as categorias —
        pequena sobreposição pontual.
      </p>
    </div>
  );
}
