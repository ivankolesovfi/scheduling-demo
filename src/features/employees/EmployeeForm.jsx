import { Modal } from "../../components/Modal";
import { useLanguage } from "../../i18n/useLanguage";

export function EmployeeForm({ employee, isSubmitting, onClose, onSave }) {
  const { t } = useLanguage();
  const isEditing = Boolean(employee);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const didSave = await onSave({
      id: employee?.id,
      name: formData.get("name")?.trim(),
      phone: formData.get("phone")?.trim(),
    });

    if (didSave) onClose();
  };

  return (
    <Modal title={isEditing ? t("employees.edit") : t("employees.add")} onClose={onClose}>
      <form className="entity-form" onSubmit={handleSubmit}>
        <label>
          {t("employees.fullName")}
          <input
            autoFocus
            defaultValue={employee?.name || ""}
            name="name"
            placeholder={t("employees.fullNamePlaceholder")}
            required
          />
        </label>
        <label>
          {t("employees.phoneNumber")} <span className="form-optional">{t("form.optional")}</span>
          <input
            defaultValue={employee?.phone || ""}
            name="phone"
            placeholder={t("employees.phonePlaceholder")}
            type="tel"
          />
        </label>
        <div className="entity-form__actions">
          <button type="button" className="button button--secondary" onClick={onClose}>
            {t("action.cancel")}
          </button>
          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting ? t("action.saving") : isEditing ? t("action.saveChanges") : t("employees.add")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
