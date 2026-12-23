import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Theme } from '../types.ts';
import { withViewTransition } from './viewTransition';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('murilo_portfolio_theme') as Theme;
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
      if (window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
    }
    return 'light';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('murilo_portfolio_theme', newTheme);
      applyTheme(newTheme);
    }
  };

  const toggleTheme = () => {
    withViewTransition(() => setTheme(theme === 'dark' ? 'light' : 'dark'), undefined, 'theme');
  };

  const applyTheme = (currentTheme: Theme) => {
    const root = document.documentElement;
    root.style.colorScheme = currentTheme;
    document.querySelector('link[rel="icon"]')?.setAttribute('href', currentTheme === 'dark' ? '/favicon-dark.svg' : '/favicon-light.svg');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', currentTheme === 'dark' ? '#0f181c' : '#f5f7f7');
    if (currentTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen to system theme changes if user has not explicitly chosen
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = localStorage.getItem('murilo_portfolio_theme');
      if (saved !== 'light' && saved !== 'dark') {
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
