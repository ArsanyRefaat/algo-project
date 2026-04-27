import React, { createContext, useContext, useMemo } from 'react';
import { tx } from './i18n.js';

const I18nContext = createContext({ lang: 'en', t: (k) => k });

export function I18nProvider({ lang, children }) {
  const value = useMemo(
    () => ({
      lang,
      t: (key, params) => tx(lang, key, params),
    }),
    [lang]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
