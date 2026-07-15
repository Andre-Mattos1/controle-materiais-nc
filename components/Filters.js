'use client';

import { categoriaLabel } from '../lib/utils';

export default function Filters({ items, filters, setFilters, profile, onNewItem, proximoAmarrado }) {
  const categorias = [...new Set(items.map((i) => i.categoria).filter(Boolean))].sort();
  const ligas = [...new Set(items.map((i) => i.liga).filter(Boolean))].sort();
  const acabamentos = [...new Set(items.map((i) => i.acabamento).filter(Boolean))].sort();

  function update(field, value) {
    setFilters({ ...filters, [field]: value });
  }

  function clear() {
    setFilters({ q: '', categoria: '', liga: '', acabamento: '', status: '' });
  }

  const selectCls = 'px-2.5 py-2.5 rounded-md text-sm border';
  const selectStyle = { background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' };

  return (
    <div
      className="rounded-lg p-3.5 mb-4 flex flex-wrap gap-2.5 items-center border"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border-soft)', boxShadow: 'var(--shadow)' }}
    >
      <div className="relative flex-1 min-w-[220px]">
        <input
          type="text"
          value={filters.q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Buscar por código, descrição ou amarrado..."
          className="w-full pl-3 pr-3 py-2.5 rounded-md text-sm outline-none border"
          style={selectStyle}
        />
      </div>

      <select value={filters.categoria} onChange={(e) => update('categoria', e.target.value)} className={selectCls} style={selectStyle}>
        <option value="">Categoria: todas</option>
        {categorias.map((c) => (
          <option key={c} value={c}>{categoriaLabel(c)}</option>
        ))}
      </select>

      <select value={filters.liga} onChange={(e) => update('liga', e.target.value)} className={selectCls} style={selectStyle}>
        <option value="">Liga: todas</option>
        {ligas.map((l) => (
          <option key={l} value={l}>{l}</option>
        ))}
      </select>

      <select value={filters.acabamento} onChange={(e) => update('acabamento', e.target.value)} className={selectCls} style={selectStyle}>
        <option value="">Acabamento: todos</option>
        {acabamentos.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>

      <select value={filters.status} onChange={(e) => update('status', e.target.value)} className={selectCls} style={selectStyle}>
        <option value="">Status: todos</option>
        <option value="disponivel">Disponível</option>
        <option value="reservado">Reservado</option>
        <option value="vendido">Vendido</option>
      </select>

      <button
        onClick={clear}
        className="px-3.5 py-2.5 rounded-md text-[12.5px] font-semibold border"
        style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
      >
        Limpar filtros
      </button>

      {profile?.role === 'qualidade' && (
        <>
          <a
            href={`/etiquetas?de=${proximoAmarrado}&ate=${proximoAmarrado}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-md text-[13px] font-semibold border"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--text)' }}
          >
            🏷️ Gerar etiquetas
          </a>
          <button
            onClick={onNewItem}
            className="px-4 py-2.5 rounded-md text-white text-[13px] font-semibold"
            style={{ background: 'var(--elinox)' }}
          >
            + Novo item NC
          </button>
        </>
      )}
    </div>
  );
}
