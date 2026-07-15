'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError('E-mail ou senha inválidos.');
      return;
    }
    router.push('/');
  }

  const inputCls = 'w-full px-3 py-3 rounded-md text-sm mb-5 outline-none border';
  const inputStyle = { background: 'var(--input-bg)', borderColor: 'var(--border-soft)', color: 'var(--text)' };

  return (
    <div className="min-h-[600px] flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-[380px] rounded-xl p-8 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-soft)', boxShadow: 'var(--shadow-lg)' }}>
        <p className="font-display font-black text-2xl tracking-tight mb-1">
          ELI<span style={{ color: 'var(--elinox)' }}>NOX</span>
        </p>
        <p className="font-display text-[11px] tracking-widest uppercase mb-1" style={{ color: 'var(--text-dim)' }}>
          Controle de materiais não conformes
        </p>
        <p className="text-[13px] mb-7 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          Acesso para Qualidade e PCAC. Se você é da área de Vendas, não precisa entrar —
          <a href="/" style={{ color: 'var(--elinox)' }} className="underline"> volte para a lista</a>.
        </p>

        <form onSubmit={handleLogin}>
          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-dim)' }}>
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
            style={inputStyle}
            placeholder="nome@empresa.com"
          />

          <label className="block text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-dim)' }}>
            Senha
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            style={inputStyle}
            placeholder="••••••••"
          />

          {error && <p className="text-[12px] mb-4" style={{ color: 'var(--red)' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md text-white font-bold text-sm disabled:opacity-50"
            style={{ background: 'var(--elinox)' }}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
