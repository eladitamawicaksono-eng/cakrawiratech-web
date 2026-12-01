'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getSnapshot() {
  const saved = localStorage.getItem('cwt-theme');
  return saved ? saved === 'dark' : true;
}

function getServerSnapshot() {
  return true;
}

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const toggleTheme = () => {
    const next = !dark;
    localStorage.setItem('cwt-theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Ganti Tema Tampilan"
      className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-800 text-navy-900 dark:text-cyan-400 hover:border-cyan-500 transition"
    >
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}