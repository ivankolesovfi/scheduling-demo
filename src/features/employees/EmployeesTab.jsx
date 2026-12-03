import { useState } from "react";
import { EntityAvatar } from "../../components/EntityAvatar";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/useLanguage";
import { formatDate } from "../../utils/date";
import { EmployeeForm } from "./EmployeeForm";

export function EmployeesTab({ employees, isSubmitting, onDelete, onSave }) {
  const { language, t } = useLanguage();
  const [activeEmployee, setActiveEmployee] = useState();
  const locale = language === "fi" ? "fi-FI" : "en-GB";

  const openCreateForm = () => setActiveEmployee({});
  const openEditForm = (employee) => setActiveEmployee(employee);
  const closeForm = () => setActiveEmployee();

  const handleDelete = async (employee) => {
    const shouldDelete = window.confirm(
      t("employees.deleteConfirm", { name: employee.name || t("employees.unnamed") }),
    );

    if (shouldDelete) await onDelete(employee);
  };

  return (
    <section className="directory-page" aria-labelledby="employees-title">
      <div className="directory-page__header">
        <div>
          <h1 id="employees-title">{t("employees.title")}</h1>
        </div>
        <button type="button" className="button" onClick={openCreateForm}>
          <Icon name="plus" size={18} />
          {t("employees.add")}
        </button>
      </div>

      <div className="directory-table-card">
        <div className="directory-table-card__topline">
          <span>{t("employees.count", { count: employees.length })}</span>
          <span className="directory-table-card__hint">{t("employees.demoImages")}</span>
        </div>
        <div className="table-scroll">
          <table className="directory-table">
            <thead>
              <tr>
                <th scope="col">{t("table.employee")}</th>
                <th scope="col">{t("table.phone")}</th>
                <th scope="col">{t("table.added")}</th>
                <th scope="col" className="directory-table__actions">{t("table.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td>
                    <div className="person-cell">
                      <EntityAvatar id={employee.id} type="employee" />
                      <div>
                        <strong>{employee.name || t("employees.unnamed")}</strong>
                        <span>{t("employees.id", { id: employee.id })}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {employee.phone ? (
                      <span className="inline-detail">
                        <Icon name="phone" size={15} />
                        {employee.phone}
                      </span>
                    ) : (
                      <span className="muted">{t("employees.noPhone")}</span>
                    )}
                  </td>
                  <td>{formatDate(employee.created_at, locale)}</td>
                  <td className="directory-table__actions">
                    <button
                      type="button"
                      className="table-action"
                      onClick={() => openEditForm(employee)}
                      aria-label={`${t("employees.edit")} ${employee.name || t("employees.unnamed")}`}
                    >
                      <Icon name="pencil" size={17} />
                    </button>
                    <button
                      type="button"
                      className="table-action table-action--danger"
                      onClick={() => handleDelete(employee)}
                      disabled={isSubmitting}
                      aria-label={`${t("employees.delete")} ${employee.name || t("employees.unnamed")}`}
                    >
                      <Icon name="trash" size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {employees.length === 0 && (
          <div className="empty-state">
            <Icon name="users" size={26} />
            <p>{t("employees.empty")}</p>
          </div>
        )}
      </div>

      {activeEmployee && (
        <EmployeeForm
          employee={activeEmployee.id ? activeEmployee : null}
          isSubmitting={isSubmitting}
          onClose={closeForm}
          onSave={onSave}
        />
      )}
    </section>
  );
}
