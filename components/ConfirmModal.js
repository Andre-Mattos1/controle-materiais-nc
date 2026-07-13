'use client';

import { useState } from 'react';

export default function ConfirmModal({ action, payload, onClose, onConfirm }) {
  const [saving, setSaving] = useState(false);
  if (!action || !payload) return null;

  let title, desc, label;
  if (action === 'return') {
    title = 'Retornar amarrado ao estoque';
    desc = `O amarrado ${payload.amarrado} (${payload.itens.length} item(ns)) voltará para Disponível e volta a aparecer pra todo mundo.`;
    label = 'Retornar amarrado';
  } else if (action === 'delete') {
    title = 'Excluir item';
    desc = `O item "${payload.descricao}" (${payload.codigo}) será removido permanentemente. Esta ação não pode ser desfeita.`;
    label = 'Excluir';
  }

  async function handleConfirm() {
    setSaving(true);
    await onConfirm(action, payload);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-[#10161d]/55 flex items-center justify-center p-5 z-[100]">
      <div className="bg-white rounded-xl w-full max-w-[420px] p-6">
        <h3 className="font-display font-bold text-lg mb-1">{title}</h3>
        <p className="text-[12.5px] text-[#5c6b76] mb-5 leading-snug">{desc}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2.5 border border-[#c2ccd2] rounded-md text-[13px] font-semibold bg-white hover:bg-[#eef1f3]">
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving}
            className="px-4 py-2.5 rounded-md bg-[#161f29] text-white text-[13px] font-semibold hover:bg-[#2a3d4f] disabled:opacity-50"
          >
            {saving ? 'Salvando...' : label}
          </button>
        </div>
      </div>
    </div>
  );
}
