'use client';

import { useState } from 'react';

export default function ConfirmModal({ action, payload, onClose, onConfirm }) {
  const [saving, setSaving] = useState(false);
  if (!action || !payload) return null;

  let title, desc, label, color;
  if (action === 'return') {
    title = 'Retornar amarrado ao estoque';
    desc = `O amarrado ${payload.amarrado} (${payload.itens.length} item(ns)) voltará para Disponível e volta a aparecer pra todo mundo.`;
    label = 'Retornar amarrado';
    color = 'var(--green)';
  } else if (action === 'delete') {
    title = 'Excluir item';
    desc = `O item "${payload.descricao}" (${payload.codigo}) será removido permanentemente. Esta ação não pode ser desfeita.`;
    label = 'Excluir';
    color = 'var(--red)';
  }

  async function handleConfirm() {
    setSaving(true);
    await onConfirm(action, payload);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center p-5 z-[100]" style={{ background: 'rgba(13,17,23,0.6)' }}>
      <div className="rounded-xl w-full max-w-[420px] p-6" style={{ background: 'var(--bg-card)', boxShadow: 'var(--shadow-lg)' }}>
        <h3 className="font-display font-bold text-xl mb-1">{title}</h3>
        <p className="text-[12.5px] mb-5 leading-snug" style={{ color: 'var(--text-dim)' }}>{desc}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold border"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={saving}
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold text-white disabled:opacity-50"
            style={{ background: color }}
          >
            {saving ? 'Salvando...' : label}
          </button>
        </div>
      </div>
    </div>
  );
}
