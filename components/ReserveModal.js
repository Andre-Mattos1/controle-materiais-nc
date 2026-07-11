'use client';

import { useState, useEffect } from 'react';

export default function ReserveModal({ item, onClose, onConfirm }) {
  const [nome, setNome] = useState('');
  const [cliente, setCliente] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNome('');
    setCliente('');
  }, [item]);

  if (!item) return null;

  async function handleConfirm() {
    if (!nome.trim() || !cliente.trim()) return;
    setSaving(true);
    await onConfirm(item, nome.trim(), cliente.trim());
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-[#10161d]/55 flex items-center justify-center p-5 z-[100]">
      <div className="bg-white rounded-xl w-full max-w-[440px] p-6">
        <h3 className="font-display font-bold text-lg mb-1">Reservar item</h3>
        <p className="text-[12.5px] text-[#5c6b76] mb-4 leading-snug">
          O item inteiro será reservado (não é possível reservar parte do saldo). Sua reserva
          fica pendente até o PCAC aprovar.
        </p>
        <div className="bg-[#eef1f3] border border-[#dbe2e7] rounded-md p-3 mb-4 text-[12.5px]">
          <div className="font-mono font-semibold text-[#2a3d4f]">{item.codigo}</div>
          <div className="text-[#5c6b76] mt-0.5">{item.descricao} · Saldo NC: {item.saldo_nc ?? '-'}</div>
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
