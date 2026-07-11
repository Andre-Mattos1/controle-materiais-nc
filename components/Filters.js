'use client';

import { categoriaLabel } from '../lib/utils';

export default function Filters({ items, filters, setFilters, profile, onNewItem }) {
  const categorias = [...new Set(items.map((i) => i.categoria).filter(Boolean))].sort();
  const ligas = [...new Set(items.map((i) => i.liga).filter(Boolean))].sort();
  const acabamentos = [...new Set(items.map((i) => i.acabamento).filter(Boolean))].sort();

  function update(field, value) {
    setFilters({ ...filters, [field]: value });
  }

  function clear() {
    setFilters({ q: '', categoria: '', liga: '', acabamento: '', status: '' });
  }

  return (
    <div className="bg-white border border-[#dbe2e7] rounded-lg p-3.5 mb-4 flex flex-wrap gap-2.5 items-center">
      <div className="relative flex-1 min-w-[220px]">
        <input
          type="text"
          value={filters.q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Buscar por código, descrição ou amarrado..."
          className="w-full pl-3 pr-3 py-2.5 border border-[#c2ccd2] rounded-md text-sm outline-none focus:border-[#4a6478]"
        />
      </div>

      <select
        value={filters.categoria}
        onChange={(e) => update('categoria', e.target.value)}
        className="px-2.5 py-2.5 border border-[#c2ccd2] rounded-md text-sm bg-white"
      >
        <option value="">Categoria: todas</option>
        {categorias.map((c) => (
          <option key={c} value={c}>{categoriaLabel(c)}</option>
        ))}
      </select>

      <select
        value={filters.liga}
        onChange={(e) => update('liga', e.target.value)}
        className="px-2.5 py-2.5 border border-[#c2ccd2] rounded-md text-sm bg-white"
      >
        <option value="">Liga: todas</option>
        {ligas.map((l) => (
          <option key={l} value={l}>{l}</option>
        ))}
      </select>

      <select
        value={filters.acabamento}
        onChange={(e) => update('acabamento', e.target.value)}
        className="px-2.5 py-2.5 border border-[#c2ccd2] rounded-md text-sm bg-white"
      >
        <option value="">Acabamento: todos</option>
        {acabamentos.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => update('status', e.target.value)}
        className="px-2.5 py-2.5 border border-[#c2ccd2] rounded-md text-sm bg-white"
      >
        <option value="">Status: todos</option>
        <option value="disponivel">Disponível</option>
        <option value="reservado">Reservado</option>
        <option value="vendido">Vendido</option>
      </select>

      <button
        onClick={clear}
        className="px-3.5 py-2.5 border border-[#c2ccd2] rounded-md text-[12.5px] font-semibold bg-white hover:bg-[#eef1f3]"
      >
        Limpar filtros
      </button>

      {profile?.role === 'qualidade' && (
        <button
          onClick={onNewItem}
          className="px-4 py-2.5 rounded-md bg-[#161f29] text-white text-[13px] font-semibold hover:bg-[#2a3d4f]"
        >
          + Novo item NC
        </button>
      )}
    </div>
  );
}
