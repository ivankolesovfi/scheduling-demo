import { DemoTitle } from "./DemoTitle";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function AppHeader() {
  return (
    <header className="app-header">
      <DemoTitle />
      <div className="app-header__right">
        <LanguageSwitcher />
      </div>
    </header>
  );
}
