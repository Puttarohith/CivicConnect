import React, { createContext, useContext, useState, useEffect } from 'react';

export type TemplateMode = 'light' | 'slate' | 'emerald' | 'indigo' | 'nordic';

interface ThemeContextType {
  template: TemplateMode;
  setTemplate: (mode: TemplateMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [template, setTemplateState] = useState<TemplateMode>(() => {
    return (localStorage.getItem('civic_template') as TemplateMode) || 'nordic';
  });

  const setTemplate = (mode: TemplateMode) => {
    setTemplateState(mode);
    localStorage.setItem('civic_template', mode);
  };

  useEffect(() => {
    document.documentElement.classList.remove('theme-slate', 'theme-emerald', 'theme-light', 'theme-indigo', 'theme-nordic');
    document.documentElement.classList.add(`theme-${template}`);
    if (template === 'slate' || template === 'indigo') {
      document.body.classList.remove('bg-slate-50', 'text-slate-900', 'bg-zinc-50', 'text-zinc-900');
      document.body.classList.add('bg-slate-950', 'text-slate-100');
    } else if (template === 'nordic') {
      document.body.classList.remove('bg-slate-950', 'text-slate-100', 'bg-slate-50', 'text-slate-900');
      document.body.classList.add('bg-zinc-50', 'text-zinc-900');
    } else {
      document.body.classList.remove('bg-slate-950', 'text-slate-100', 'bg-zinc-50', 'text-zinc-900');
      document.body.classList.add('bg-slate-50', 'text-slate-900');
    }
  }, [template]);

  return (
    <ThemeContext.Provider value={{ template, setTemplate }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
