import { useCallback, useMemo, useState } from "react";
import { LanguageContext } from "./languageContext";
import {
  getStoredLanguage,
  storeLanguage,
  translate,
  translations,
} from "./translations";

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getStoredLanguage);

  const changeLanguage = useCallback((nextLanguage) => {
    if (!translations[nextLanguage]) return;

    setLanguage(nextLanguage);
    storeLanguage(nextLanguage);
  }, []);

  const t = useCallback(
    (key, values) => translate(language, key, values),
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage: changeLanguage, t }),
    [changeLanguage, language, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
