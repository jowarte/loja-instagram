"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Language = "pt" | "en" | "es";

// TODO: dicionário original ausente. Adicione traduções conforme necessário.
const translations: Record<Language, Record<string, string>> = {
  pt: { "sidebar.open_menu": "Abrir menu" },
  en: { "sidebar.open_menu": "Open menu" },
  es: { "sidebar.open_menu": "Abrir menú" },
};

type LanguageContextValue = {
  language: Language;
  setLanguage: (l: Language) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("pt");
  const t = (key: string) => translations[language]?.[key] ?? translations.pt[key] ?? key;
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
  );
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (ctx) return ctx;
  return { language: "pt", setLanguage: () => {}, t: (k) => translations.pt[k] ?? k };
}
