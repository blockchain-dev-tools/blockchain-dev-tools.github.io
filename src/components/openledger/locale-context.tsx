"use client";

import * as React from "react";

export type OpenLedgerLocale = "en" | "zh";

interface LocaleContextValue {
  locale: OpenLedgerLocale;
  setLocale: (locale: OpenLedgerLocale) => void;
  toggleLocale: () => void;
}

const LocaleContext = React.createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
});

const STORAGE_KEY = "openledger-locale";

export function OpenLedgerLocaleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<OpenLedgerLocale>("en");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh") {
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setLocale = React.useCallback((next: OpenLedgerLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "en" ? "zh" : "en");
  }, [locale, setLocale]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useOpenLedgerLocale() {
  return React.useContext(LocaleContext);
}
