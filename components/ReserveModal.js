'use client';

import { useState, useEffect } from 'react';
import { fmtNum } from '../lib/utils';

export default function ReserveModal({ groups, onClose, onConfirm }) {
  const [nome, setNome] = useState('');
  const [cliente, setCliente] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNome('');
    setCliente('');
  }, [groups]);

  if (!groups || groups.length === 0) return null;

  const pesoTotal = groups.reduce((acc, g) => acc + (Number(g.itens[0]?.peso) || 0), 0);
  const totalItens = groups.reduce((acc, g) => acc + g.itens.length, 0);

  const pesoPorLiga = new Map();
  groups.forEach((g) => {
    const liga = g.itens[0]?.liga || 'N/A';
    const peso = Number(g.itens[0]?.peso) || 0;
    pesoPorLiga.set(liga, (pesoPorLiga.get(liga) || 0) + peso);
  });
  const ligasResumo = [...pesoPorLiga.entries()].sort((a, b) => b[1] - a[1]);

  const inputCls = 'w-full px-3 py-2.5 rounded-md text-sm mb-4 outline-none border';
  const labelCls = 'block text-[11.5px] font-semibold uppercase tracking-wide mb-1.5';

  async function handleConfirm() {
    if (!nome.trim() || !cliente.trim()) return;
    setSaving(true);
    await onConfirm(groups, nome.trim(), cliente.trim());
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center p-5 z-[100]" style={{ background: 'rgba(13,17,23,0.6)' }}>
      <div className="rounded-xl w-full max-w-[460px] p-6" style={{ background: 'var(--bg-card)', boxShadow: 'var(--shadow-lg)' }}>
        <h3 className="font-display font-bold text-xl mb-1">
          Reservar {groups.length} amarrado{groups.length > 1 ? 's' : ''}
        </h3>
        <p className="text-[12.5px] mb-4 leading-snug" style={{ color: 'var(--text-dim)' }}>
          Cada amarrado é reservado por inteiro (todos os itens dele juntos). Sua reserva
          fica pendente até o PCAC aprovar.
        </p>

        <div className="rounded-md p-3 mb-3 text-[12.5px] max-h-[160px] overflow-auto border" style={{ background: 'var(--bg-light)', borderColor: 'var(--border-soft)' }}>
          {groups.map((g) => (
            <div key={g.amarrado} className="flex justify-between py-1 border-b last:border-0" style={{ borderColor: 'var(--border-soft)' }}>
              <span className="font-mono font-semibold" style={{ color: 'var(--elinox)' }}>Amarrado {g.amarrado}</span>
              <span style={{ color: 'var(--text-dim)' }}>{g.itens.length} item(ns) · {fmtNum(g.itens[0]?.peso, 1)} kg</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 mt-1 font-semibold">
            <span>Total: {totalItens} item(ns)</span>
            <span>{fmtNum(pesoTotal, 1)} kg</span>
          </div>
        </div>

        {ligasResumo.length > 1 && (
          <div className="rounded-md p-3 mb-4 text-[12.5px] border" style={{ borderColor: 'var(--elinox-border)', background: 'var(--elinox-glow)' }}>
            <p className="section-label mb-1.5">Resumo por liga</p>
            {ligasResumo.map(([liga, peso]) => (
              <div key={liga} className="flex justify-between py-0.5">
                <span className="font-mono">{liga}</span>
                <span className="font-mono font-semibold">{fmtNum(peso, 1)} kg</span>
              </div>
            ))}
          </div>
        )}

        <label className={labelCls} style={{ color: 'var(--text-dim)' }}>Seu nome *</label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex: João Silva"
          className={inputCls}
          style={{ background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' }}
        />

        <label className={labelCls} style={{ color: 'var(--text-dim)' }}>Cliente / Nº do pedido *</label>
        <input
          type="text"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          placeholder="Ex: Cliente XYZ - Pedido 4521"
          className={inputCls}
          style={{ background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' }}
        />

        <div className="flex justify-end gap-2 mt-1">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold border"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving || !nome.trim() || !cliente.trim()}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--elinox)' }}
          >
            {saving ? 'Salvando...' : 'Confirmar reserva'}
          </button>
        </div>
      </div>
    </div>
  );
}
