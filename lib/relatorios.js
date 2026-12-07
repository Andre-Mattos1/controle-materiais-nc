import { amarradoSort } from './utils';

// Materiais usados nos totais dos relatórios:
//  - Quadrado e Retangular entram juntos como "Tubo OD"
//  - Tubo SCH continua separado
//  - Cantoneira (subtipo CANTONEIRA, cadastrada dentro de BARRA) é separada das barras
const MATERIAIS = {
  TUBO_OD: 'Tubo OD',
  TUBO_SCH: 'Tubo SCH',
  BARRA: 'Barra',
  CANTONEIRA: 'Cantoneira'
};
const ORDEM_MATERIAL = ['TUBO_OD', 'TUBO_SCH', 'BARRA', 'CANTONEIRA'];

export function materialDe(it) {
  const cat = String(it.categoria || '').toUpperCase();
  const sub = String(it.subtipo || '').toUpperCase();
  const desc = String(it.descricao || '').toUpperCase();
  if (cat === 'QUADRADO' || cat === 'RETANGULAR') return 'TUBO_OD';
  if (cat === 'SCH') return 'TUBO_SCH';
  if (cat === 'BARRA') {
    return sub.includes('CANTONEIRA') || desc.startsWith('CANTONEIRA') ? 'CANTONEIRA' : 'BARRA';
  }
  return cat || 'OUTROS';
}

export function materialLabel(key) {
  return MATERIAIS[key] || key;
}

// "SERIE 300", "SERIE 200 " e "300" passam a ser a mesma liga ("300", "200")
export function normalizaLiga(liga) {
  const l = String(liga ?? '').trim().toUpperCase().replace(/^S[ÉE]RIE\s+/, '');
  return l || 'N/A';
}

function num(v) {
  const n = Number(v);
  return Number.isNaN(n) ? 0 : n;
}

// "2026-07-15" -> início/fim do dia no fuso local
function inicioDoDia(iso) {
  return iso ? new Date(`${iso}T00:00:00`) : null;
}
function fimDoDia(iso) {
  return iso ? new Date(`${iso}T23:59:59.999`) : null;
}

export function filtrarVendidos(items, de, ate, incluirSemData = false) {
  const ini = inicioDoDia(de);
  const fim = fimDoDia(ate);
  return items.filter((it) => {
    if (it.status !== 'vendido') return false;
    if (!ini && !fim) return true;
    if (!it.data_vendido) return incluirSemData;
    const d = new Date(it.data_vendido);
    if (ini && d < ini) return false;
    if (fim && d > fim) return false;
    return true;
  });
}

// Diagnóstico para explicar ao usuário por que a lista de pedidos pode estar vazia
export function diagnosticoVendidos(items) {
  const vendidos = items.filter((it) => it.status === 'vendido');
  const datas = vendidos.map((it) => it.data_vendido).filter(Boolean).sort();
  return {
    vendidos: vendidos.length,
    reservados: items.filter((it) => it.status === 'reservado').length,
    semData: vendidos.filter((it) => !it.data_vendido).length,
    primeira: datas[0] || null,
    ultima: datas[datas.length - 1] || null
  };
}

export function filtrarEstoque(items) {
  return items.filter((it) => it.status === 'disponivel');
}

// Agrupa vendidos por pedido. A chave inclui a data/hora da aprovação, então dois
// pedidos com o mesmo texto de cliente, aprovados em momentos diferentes, não se misturam.
export function agruparPedidos(itensVendidos) {
  const map = new Map();
  itensVendidos.forEach((it) => {
    const key = `${it.cliente_pedido || '(sem pedido)'}|||${it.data_vendido || ''}`;
    if (!map.has(key)) {
      map.set(key, {
        id: key,
        clientePedido: it.cliente_pedido || '(sem pedido)',
        reservadoPor: it.reservado_por || '',
        dataReserva: it.data_reserva,
        dataVendido: it.data_vendido,
        itens: []
      });
    }
    map.get(key).itens.push(it);
  });
  return [...map.values()]
    .map((p) => {
      const t = calcularTotais(p.itens);
      return {
        ...p,
        itens: [...p.itens].sort((a, b) => amarradoSort(a.amarrado, b.amarrado)),
        qtdAmarrados: t.geral.amarrados,
        metros: t.geral.metros,
        peso: t.geral.peso
      };
    })
    .sort((a, b) => new Date(a.dataVendido || 0) - new Date(b.dataVendido || 0));
}

// Totais por material (categoria) e por material + liga.
// O peso é do amarrado inteiro e se repete em cada item dele. Para não contar em
// duplicidade, o peso de cada amarrado é rateado entre os itens, proporcional à metragem
// (ou igualmente, se o amarrado não tem metragem). Assim a soma dos materiais
// bate com a soma dos pesos dos amarrados.
export function calcularTotais(items) {
  const porAmarrado = new Map();
  items.forEach((it) => {
    const k = it.amarrado || '(sem amarrado)';
    if (!porAmarrado.has(k)) porAmarrado.set(k, []);
    porAmarrado.get(k).push(it);
  });

  const porCategoria = new Map();
  const porLiga = new Map();
  const amarradosGeral = new Set();
  let metrosGeral = 0;
  let pesoGeral = 0;

  function acumula(map, key, base, it, metros, peso, amarrado) {
    if (!map.has(key)) map.set(key, { ...base, itens: 0, metros: 0, comMetros: 0, peso: 0, _amarrados: new Set() });
    const r = map.get(key);
    r.itens += 1;
    r.metros += metros;
    if (it.qtde_m !== null && it.qtde_m !== undefined && it.qtde_m !== '') r.comMetros += 1;
    r.peso += peso;
    r._amarrados.add(amarrado);
  }

  porAmarrado.forEach((lista, amarrado) => {
    const pesoAmarrado = num(lista[0]?.peso);
    const somaMetros = lista.reduce((a, it) => a + num(it.qtde_m), 0);
    amarradosGeral.add(amarrado);
    pesoGeral += pesoAmarrado;

    lista.forEach((it) => {
      const metros = num(it.qtde_m);
      const peso = somaMetros > 0 ? (pesoAmarrado * metros) / somaMetros : pesoAmarrado / lista.length;
      metrosGeral += metros;
      const material = materialDe(it);
      const liga = normalizaLiga(it.liga);
      acumula(porCategoria, material, { categoria: material }, it, metros, peso, amarrado);
      acumula(porLiga, `${material}|||${liga}`, { categoria: material, liga }, it, metros, peso, amarrado);
    });
  });

  const finaliza = (map) =>
    [...map.values()].map((r) => ({
      categoria: r.categoria,
      categoriaLabel: materialLabel(r.categoria),
      ...(r.liga !== undefined ? { liga: r.liga } : {}),
      amarrados: r._amarrados.size,
      itens: r.itens,
      // null = nenhum item desse material tem metragem cadastrada (ex.: barras)
      metros: r.comMetros ? Math.round(r.metros * 100) / 100 : null,
      peso: Math.round(r.peso * 10) / 10
    }));

  const ordena = (a, b) => {
    const ia = ORDEM_MATERIAL.indexOf(a.categoria);
    const ib = ORDEM_MATERIAL.indexOf(b.categoria);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || String(a.liga || '').localeCompare(String(b.liga || ''));
  };

  return {
    categorias: finaliza(porCategoria).sort(ordena),
    ligas: finaliza(porLiga).sort(ordena),
    geral: {
      amarrados: amarradosGeral.size,
      itens: items.length,
      metros: Math.round(metrosGeral * 100) / 100,
      peso: Math.round(pesoGeral * 10) / 10
    }
  };
}

export function ordenarPorAmarrado(items) {
  return [...items].sort(
    (a, b) => amarradoSort(a.amarrado, b.amarrado) || String(a.codigo).localeCompare(String(b.codigo))
  );
}
