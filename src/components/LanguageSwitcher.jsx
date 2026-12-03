import { useLanguage } from "../i18n/useLanguage";

const languages = [
  { id: "fi", label: "FI" },
  { id: "en", label: "EN" },
];

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="language-switcher" aria-label={t("language.select")}>
      {languages.map((option) => (
        <button
          aria-pressed={language === option.id}
          className={language === option.id ? "is-active" : ""}
          key={option.id}
          onClick={() => setLanguage(option.id)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
