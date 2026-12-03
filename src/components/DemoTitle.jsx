import { useLanguage } from "../i18n/useLanguage";

export function DemoTitle() {
  const { t } = useLanguage();

  return (
    <div className="demo-title" aria-label={t("demo.title")}>
      <span className="demo-title__name">SCHEDULING</span>
      <span className="demo-title__suffix">demo</span>
    </div>
  );
}
