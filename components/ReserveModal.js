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

  async function handleConfirm() {
    if (!nome.trim() || !cliente.trim()) return;
    setSaving(true);
    await onConfirm(groups, nome.trim(), cliente.trim());
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-[#10161d]/55 flex items-center justify-center p-5 z-[100]">
      <div className="bg-white rounded-xl w-full max-w-[460px] p-6">
        <h3 className="font-display font-bold text-lg mb-1">
          Reservar {groups.length} amarrado{groups.length > 1 ? 's' : ''}
        </h3>
        <p className="text-[12.5px] text-[#5c6b76] mb-4 leading-snug">
          Cada amarrado é reservado por inteiro (todos os itens dele juntos). Sua reserva
          fica pendente até o PCAC aprovar.
        </p>

        <div className="bg-[#eef1f3] border border-[#dbe2e7] rounded-md p-3 mb-4 text-[12.5px] max-h-[160px] overflow-auto">
          {groups.map((g) => (
            <div key={g.amarrado} className="flex justify-between py-1 border-b border-[#dbe2e7] last:border-0">
              <span className="font-mono font-semibold text-[#2a3d4f]">Amarrado {g.amarrado}</span>
              <span className="text-[#5c6b76]">{g.itens.length} item(ns) · {fmtNum(g.itens[0]?.peso, 1)} kg</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 mt-1 font-semibold text-[#161f29]">
            <span>Total: {totalItens} item(ns)</span>
            <span>{fmtNum(pesoTotal, 1)} kg</span>
          </div>
        </div>

        <label className="block text-[11.5px] font-semibold text-[#5c6b76] uppercase tracking-wide mb-1.5">
          Seu nome *
        </label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex: João Silva"
          className="w-full px-3 py-2.5 border border-[#c2ccd2] rounded-md text-sm mb-4 outline-none focus:border-[#4a6478]"
        />

        <label className="block text-[11.5px] font-semibold text-[#5c6b76] uppercase tracking-wide mb-1.5">
          Cliente / Nº do pedido *
        </label>
        <input
          type="text"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          placeholder="Ex: Cliente XYZ - Pedido 4521"
          className="w-full px-3 py-2.5 border border-[#c2ccd2] rounded-md text-sm mb-5 outline-none focus:border-[#4a6478]"
        />

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2.5 border border-[#c2ccd2] rounded-md text-[13px] font-semibold bg-white hover:bg-[#eef1f3]">
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving || !nome.trim() || !cliente.trim()}
            className="px-4 py-2.5 rounded-md bg-[#161f29] text-white text-[13px] font-semibold hover:bg-[#2a3d4f] disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Confirmar reserva'}
          </button>
        </div>
      </div>
    </div>
  );
}
