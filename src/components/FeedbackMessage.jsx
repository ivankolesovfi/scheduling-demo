import { Icon } from "./Icon";
import { useLanguage } from "../i18n/useLanguage";

export function FeedbackMessage({ feedback, onDismiss }) {
  const { t } = useLanguage();

  if (!feedback) return null;

  const isError = feedback.type === "error";

  return (
    <div
      className={isError ? "feedback-message is-error" : "feedback-message"}
      role={isError ? "alert" : "status"}
    >
      <Icon name={isError ? "alert" : "check"} size={19} />
      <span>{feedback.message}</span>
      <button
        type="button"
        className="feedback-message__close"
        onClick={onDismiss}
        aria-label={t("feedback.dismiss")}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
