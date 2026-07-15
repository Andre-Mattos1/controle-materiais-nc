'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const stored = localStorage.getItem('nc-theme') || 'light';
    setTheme(stored);
    document.documentElement.setAttribute('data-theme', stored);
  }, []);

  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nc-theme', next);
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-full border"
      style={{ borderColor: 'var(--border-soft)', color: 'var(--text-dim)', background: 'var(--bg-card)' }}
    >
      {theme === 'light' ? '🌙 Modo escuro' : '☀️ Modo claro'}
    </button>
  );
}
