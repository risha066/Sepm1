import { useEffect, useState } from 'react';
import { ChatWorkspace } from './components/ChatWorkspace';

function readInitialTheme(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem('sepm_theme');
  if (saved === 'light') return false;
  if (saved === 'dark') return true;
  return true;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      document.body.className =
        'bg-[#0B0F19] text-slate-100 antialiased selection:bg-blue-500/30 selection:text-blue-200';
      window.localStorage.setItem('sepm_theme', 'dark');
    } else {
      root.classList.remove('dark');
      document.body.className =
        'bg-white text-slate-900 antialiased selection:bg-blue-500/20 selection:text-blue-900';
      window.localStorage.setItem('sepm_theme', 'light');
    }
  }, [isDark]);

  return (
    <ChatWorkspace
      isDark={isDark}
      onToggleTheme={() => setIsDark(prev => !prev)}
    />
  );
}
