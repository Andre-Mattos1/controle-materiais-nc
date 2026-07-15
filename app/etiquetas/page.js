'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function EtiquetasContent() {
  const searchParams = useSearchParams();
  const [de, setDe] = useState(searchParams.get('de') || '');
  const [ate, setAte] = useState(searchParams.get('ate') || searchParams.get('de') || '');
  const [gerado, setGerado] = useState(false);

  useEffect(() => {
    if (searchParams.get('de')) setGerado(true);
  }, [searchParams]);

  const nums = [];
  if (gerado && de && ate) {
    const start = parseInt(de, 10);
    const end = parseInt(ate, 10);
    if (!isNaN(start) && !isNaN(end) && end >= start && end - start < 200) {
      for (let n = start; n <= end; n++) nums.push(n);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a1a' }}>
      <style>{`
        @media print {
          @page { size: 20cm 20cm landscape; margin: 0; }
          body { background: white; }
          .no-print { display: none !important; }
          .etq-grid { padding: 0 !important; gap: 0 !important; display: block !important; }
          .etq-label { width: 20cm; height: 20cm; page-break-after: always; }
        }
      `}</style>

      <div
        className="no-print"
        style={{
          background: '#000', color: '#fff', padding: '16px 20px', position: 'sticky', top: 0, zIndex: 999,
          borderBottom: '3px solid #333', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap'
        }}
      >
        <a href="/" style={{ color: '#ccc', fontSize: 13, textDecoration: 'underline' }}>← Voltar</a>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Gerar etiquetas de amarrado</span>
        <label style={{ fontSize: 12, color: '#ccc' }}>
          De:{' '}
          <input
            type="number"
            value={de}
            onChange={(e) => setDe(e.target.value)}
            style={{ width: 80, padding: '4px 8px', borderRadius: 4, border: 'none', marginLeft: 4 }}
          />
        </label>
        <label style={{ fontSize: 12, color: '#ccc' }}>
          Até:{' '}
          <input
            type="number"
            value={ate}
            onChange={(e) => setAte(e.target.value)}
            style={{ width: 80, padding: '4px 8px', borderRadius: 4, border: 'none', marginLeft: 4 }}
          />
        </label>
        <button
          onClick={() => setGerado(true)}
          style={{ background: '#19a9da', color: '#fff', border: 'none', padding: '7px 16px', borderRadius: 5, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
        >
          Gerar
        </button>
        {nums.length > 0 && (
          <>
            <span style={{ fontSize: 12, color: '#ccc' }}>{nums.length} etiqueta(s) · {de} → {ate}</span>
            <button
              onClick={() => window.print()}
              style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '7px 16px', borderRadius: 5, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
            >
              Imprimir
            </button>
          </>
        )}
      </div>

      <div className="etq-grid" style={{ padding: '30px 20px', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
        {nums.map((n) => (
          <div
            key={n}
            className="etq-label"
            style={{
              width: '20cm', height: '20cm', background: '#fff', border: '6px solid #111',
              display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #111', padding: '2cm' }}>
              <span
                style={{
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: '9cm', lineHeight: 1, color: '#111',
                  letterSpacing: '-0.03em', textShadow: '4px 4px 0px rgba(0,0,0,0.10)', display: 'block'
                }}
              >
                {n}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EtiquetasPage() {
  return (
    <Suspense fallback={null}>
      <EtiquetasContent />
    </Suspense>
  );
}
