import { DemoTitle } from "./DemoTitle";
import { useLanguage } from "../i18n/useLanguage";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function AppHeader() {
  const { t } = useLanguage();

  return (
    <header className="app-header">
      <DemoTitle />
      <div className="app-header__right">
        <div className="app-header__context">
          <span className="app-header__eyebrow">{t("header.unofficial")}</span>
          <span className="app-header__status">{t("header.fictional")}</span>
        </div>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
