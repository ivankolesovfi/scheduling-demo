import { Modal } from "../../components/Modal";
import { useLanguage } from "../../i18n/useLanguage";

export function ClientForm({ client, isSubmitting, onClose, onSave }) {
  const { t } = useLanguage();
  const isEditing = Boolean(client);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const didSave = await onSave({
      id: client?.id,
      name: formData.get("name")?.trim(),
      address: formData.get("address")?.trim(),
      additional_info: formData.get("additional_info")?.trim(),
    });

    if (didSave) onClose();
  };

  return (
    <Modal title={isEditing ? t("clients.edit") : t("clients.add")} onClose={onClose}>
      <form className="entity-form" onSubmit={handleSubmit}>
        <label>
          {t("clients.name")}
          <input
            autoFocus
            defaultValue={client?.name || ""}
            name="name"
            placeholder={t("clients.namePlaceholder")}
            required
          />
        </label>
        <label>
          {t("clients.address")} <span className="form-optional">{t("form.optional")}</span>
          <input
            defaultValue={client?.address || ""}
            name="address"
            placeholder={t("clients.addressPlaceholder")}
          />
        </label>
        <label>
          {t("clients.additionalInfo")} <span className="form-optional">{t("form.optional")}</span>
          <textarea
            defaultValue={client?.additional_info || ""}
            name="additional_info"
            placeholder={t("clients.additionalInfoPlaceholder")}
            rows="4"
          />
        </label>
        <div className="entity-form__actions">
          <button type="button" className="button button--secondary" onClick={onClose}>
            {t("action.cancel")}
          </button>
          <button type="submit" className="button" disabled={isSubmitting}>
            {isSubmitting ? t("action.saving") : isEditing ? t("action.saveChanges") : t("clients.add")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
