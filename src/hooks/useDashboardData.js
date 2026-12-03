import { useCallback, useEffect, useState } from "react";
import { getClients } from "../services/clientsService";
import { getEmployees } from "../services/employeeService";
import { getShifts } from "../services/shiftsService";
import { useLanguage } from "../i18n/useLanguage";
import { getErrorMessage } from "../utils/errorMessage";

export const useDashboardData = () => {
  const { t } = useLanguage();
  const [employees, setEmployees] = useState([]);
  const [clients, setClients] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const refreshEmployees = useCallback(async () => {
    const nextEmployees = await getEmployees();
    setEmployees(nextEmployees);
    return nextEmployees;
  }, []);

  const refreshClients = useCallback(async () => {
    const nextClients = await getClients();
    setClients(nextClients);
    return nextClients;
  }, []);

  const refreshShifts = useCallback(async () => {
    const nextShifts = await getShifts();
    setShifts(nextShifts);
    return nextShifts;
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      await Promise.all([refreshEmployees(), refreshClients(), refreshShifts()]);
    } catch (error) {
      setLoadError(getErrorMessage(error, t("error.loadWorkspace")));
    } finally {
      setIsLoading(false);
    }
  }, [refreshClients, refreshEmployees, refreshShifts, t]);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      void refreshAll();
    }, 0);

    return () => window.clearTimeout(loadTimer);
  }, [refreshAll]);

  return {
    employees,
    clients,
    shifts,
    isLoading,
    loadError,
    refreshEmployees,
    refreshClients,
    refreshShifts,
  };
};
