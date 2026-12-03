import { useState } from "react";
import { EntityAvatar } from "../../components/EntityAvatar";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/useLanguage";
import { formatDate } from "../../utils/date";
import { ClientForm } from "./ClientForm";

export function ClientsTab({ clients, isSubmitting, onDelete, onSave }) {
  const { language, t } = useLanguage();
  const [activeClient, setActiveClient] = useState();
  const locale = language === "fi" ? "fi-FI" : "en-GB";

  const openCreateForm = () => setActiveClient({});
  const openEditForm = (client) => setActiveClient(client);
  const closeForm = () => setActiveClient();

  const handleDelete = async (client) => {
    const shouldDelete = window.confirm(
      t("clients.deleteConfirm", { name: client.name || t("clients.unnamed") }),
    );

    if (shouldDelete) await onDelete(client);
  };

  return (
    <section className="directory-page" aria-labelledby="clients-title">
      <div className="directory-page__header">
        <div>
          <h1 id="clients-title">{t("clients.title")}</h1>
        </div>
        <button type="button" className="button" onClick={openCreateForm}>
          <Icon name="plus" size={18} />
          {t("clients.add")}
        </button>
      </div>

      <div className="directory-table-card">
        <div className="directory-table-card__topline">
          <span>{t("clients.count", { count: clients.length })}</span>
          <span className="directory-table-card__hint">{t("clients.demoImages")}</span>
        </div>
        <div className="table-scroll">
          <table className="directory-table directory-table--clients">
            <thead>
              <tr>
                <th scope="col">{t("table.client")}</th>
                <th scope="col">{t("table.address")}</th>
                <th scope="col">{t("table.additionalInfo")}</th>
                <th scope="col">{t("table.added")}</th>
                <th scope="col" className="directory-table__actions">{t("table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>
                    <div className="person-cell">
                      <EntityAvatar id={client.id} type="client" />
                      <div>
                        <strong>{client.name || t("clients.unnamed")}</strong>
                        <span>{t("clients.id", { id: client.id })}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {client.address ? (
                      <span className="inline-detail">
                        <Icon name="pin" size={15} />
                        {client.address}
                      </span>
                    ) : (
                      <span className="muted">{t("clients.noAddress")}</span>
                    )}
                  </td>
                  <td className="directory-table__notes">
                    {client.additional_info || <span className="muted">{t("clients.noAdditionalInfo")}</span>}
                  </td>
                  <td>{formatDate(client.created_at, locale)}</td>
                  <td className="directory-table__actions">
                    <button
                      type="button"
                      className="table-action"
                      onClick={() => openEditForm(client)}
                      aria-label={`${t("clients.edit")} ${client.name || t("clients.unnamed")}`}
                    >
                      <Icon name="pencil" size={17} />
                    </button>
                    <button
                      type="button"
                      className="table-action table-action--danger"
                      onClick={() => handleDelete(client)}
                      disabled={isSubmitting}
                      aria-label={`${t("clients.delete")} ${client.name || t("clients.unnamed")}`}
                    >
                      <Icon name="trash" size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {clients.length === 0 && (
          <div className="empty-state">
            <Icon name="building" size={26} />
            <p>{t("clients.empty")}</p>
          </div>
        )}
      </div>

      {activeClient && (
        <ClientForm
          client={activeClient.id ? activeClient : null}
          isSubmitting={isSubmitting}
          onClose={closeForm}
          onSave={onSave}
        />
      )}
    </section>
  );
}
