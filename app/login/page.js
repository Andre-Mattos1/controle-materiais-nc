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

  return (
    <div
      className="min-h-[600px] flex items-center justify-center p-6"
      style={{ background: '#10161d' }}
    >
      <div className="w-full max-w-[380px] bg-[#161f29] border border-[#2a3d4f] rounded-xl p-8">
        <p className="font-mono text-[11px] tracking-widest uppercase text-[#8fa5b5] mb-1">
          Elinox · Sucata / Não conformidade
        </p>
        <h1 className="font-display font-bold text-2xl text-white mb-1">Entrar</h1>
        <p className="text-[13px] text-[#8fa5b5] mb-7 leading-snug">
          Acesso para Qualidade e PCAC. Se você é da área de Vendas, não precisa entrar —
          <a href="/" className="underline text-white"> volte para a lista</a>.
        </p>

        <form onSubmit={handleLogin}>
          <label className="block text-xs font-semibold text-[#8fa5b5] uppercase tracking-wide mb-2">
            E-mail
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-3 rounded-md border border-[#2a3d4f] bg-[#1d2a38] text-white text-sm mb-5 outline-none"
            placeholder="nome@empresa.com"
          />

          <label className="block text-xs font-semibold text-[#8fa5b5] uppercase tracking-wide mb-2">
            Senha
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-3 rounded-md border border-[#2a3d4f] bg-[#1d2a38] text-white text-sm mb-5 outline-none"
            placeholder="••••••••"
          />

          {error && <p className="text-[12px] text-[#ef8b83] mb-4">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md bg-[#e0982b] text-[#2b1c02] font-bold text-sm disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
