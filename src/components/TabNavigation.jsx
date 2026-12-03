import { Icon } from "./Icon";
import { useLanguage } from "../i18n/useLanguage";

const tabs = [
  { id: "calendar", labelKey: "nav.schedule", icon: "calendar" },
  { id: "employees", labelKey: "nav.employees", icon: "users" },
  { id: "clients", labelKey: "nav.clients", icon: "building" },
];

export function TabNavigation({ activeTab, onChange }) {
  const { t } = useLanguage();

  return (
    <nav className="tab-navigation" aria-label={t("nav.workspace")}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={
            activeTab === tab.id
              ? "tab-navigation__tab is-active"
              : "tab-navigation__tab"
          }
          onClick={() => onChange(tab.id)}
        >
          <Icon name={tab.icon} size={19} />
          {t(tab.labelKey)}
        </button>
      ))}
    </nav>
  );
}
