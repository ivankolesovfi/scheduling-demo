import { useState } from "react";
import "./App.css";
import { AppHeader } from "./components/AppHeader";
import { FeedbackMessage } from "./components/FeedbackMessage";
import { TabNavigation } from "./components/TabNavigation";
import { CalendarTab } from "./features/calendar/CalendarTab";
import { ClientsTab } from "./features/clients/ClientsTab";
import { EmployeesTab } from "./features/employees/EmployeesTab";
import { useDashboardData } from "./hooks/useDashboardData";
import { useLanguage } from "./i18n/useLanguage";
import {
  addClient,
  deleteClient,
  updateClient,
} from "./services/clientsService";
import {
  addEmployee,
  deleteEmployee,
  updateEmployee,
} from "./services/employeeService";
import { addShift, deleteShift, updateShift } from "./services/shiftsService";
import { getErrorMessage } from "./utils/errorMessage";

function App() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("calendar");
  const [feedback, setFeedback] = useState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    employees,
    clients,
    shifts,
    isLoading,
    loadError,
    refreshEmployees,
    refreshClients,
    refreshShifts,
  } = useDashboardData();

  const runAction = async (action, successMessage, fallbackMessage) => {
    setFeedback();
    setIsSubmitting(true);

    try {
      await action();
      setFeedback({ type: "success", message: successMessage });
      return true;
    } catch (error) {
      setFeedback({
        type: "error",
        message: getErrorMessage(error, fallbackMessage),
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveEmployee = ({ id, name, phone }) =>
    runAction(
      async () => {
        if (id) {
          await updateEmployee({ id, name, phone });
        } else {
          await addEmployee({ name, phone });
        }

        await refreshEmployees();
      },
      t(id ? "success.employeeUpdated" : "success.employeeAdded"),
      t("error.saveEmployee"),
    );

  const removeEmployee = (employee) =>
    runAction(
      async () => {
        await deleteEmployee({ id: employee.id });
        await refreshEmployees();
      },
      t("success.employeeDeleted"),
      t("error.deleteEmployee"),
    );

  const saveClient = ({ id, name, address, additional_info }) =>
    runAction(
      async () => {
        const clientDetails = {
          name,
          address: address || null,
          additional_info: additional_info || null,
        };

        if (id) {
          await updateClient({ id, ...clientDetails });
        } else {
          await addClient(clientDetails);
        }

        await refreshClients();
      },
      t(id ? "success.clientUpdated" : "success.clientAdded"),
      t("error.saveClient"),
    );

  const removeClient = (client) =>
    runAction(
      async () => {
        await deleteClient({ id: client.id });
        await refreshClients();
      },
      t("success.clientDeleted"),
      t("error.deleteClient"),
    );

  const saveShift = ({ id, ...shiftDetails }) =>
    runAction(
      async () => {
        if (id) {
          await updateShift({ id, ...shiftDetails });
        } else {
          await addShift(shiftDetails);
        }

        await refreshShifts();
      },
      t(id ? "success.shiftUpdated" : "success.shiftAdded"),
      t("error.saveShift"),
    );

  const removeShift = (shift) =>
    runAction(
      async () => {
        await deleteShift({ id: shift.id });
        await refreshShifts();
      },
      t("success.shiftDeleted"),
      t("error.deleteShift"),
    );

  const visibleFeedback = feedback ||
    (loadError ? { type: "error", message: loadError } : undefined);

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <TabNavigation activeTab={activeTab} onChange={setActiveTab} />

        {isLoading ? (
          <div className="loading-state" role="status">
            <span className="loading-state__dot" />
            {t("loading.workspace")}
          </div>
        ) : (
          <>
            {activeTab === "calendar" && (
              <CalendarTab
                clients={clients}
                employees={employees}
                isSubmitting={isSubmitting}
                onDelete={removeShift}
                onSave={saveShift}
                shifts={shifts}
              />
            )}
            {activeTab === "employees" && (
              <EmployeesTab
                employees={employees}
                isSubmitting={isSubmitting}
                onDelete={removeEmployee}
                onSave={saveEmployee}
              />
            )}
            {activeTab === "clients" && (
              <ClientsTab
                clients={clients}
                isSubmitting={isSubmitting}
                onDelete={removeClient}
                onSave={saveClient}
              />
            )}
          </>
        )}
      </main>
      <FeedbackMessage feedback={visibleFeedback} onDismiss={() => setFeedback()} />
    </div>
  );
}

export default App;
