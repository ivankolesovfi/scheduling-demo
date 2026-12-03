import { useState } from "react";
import { Icon } from "../../components/Icon";
import { useLanguage } from "../../i18n/useLanguage";
import {
  addDays,
  formatWeekRange,
  getIsoWeekNumber,
  getStartOfWeek,
  getWeekDays,
  toDateInputValue,
} from "../../utils/date";
import { ShiftForm } from "./ShiftForm";
import { WeekCalendar } from "./WeekCalendar";

export function CalendarTab({
  clients,
  employees,
  isSubmitting,
  onDelete,
  onSave,
  shifts,
}) {
  const { language, t } = useLanguage();
  const [weekStart, setWeekStart] = useState(() => getStartOfWeek());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [activeShift, setActiveShift] = useState(null);

  const selectedEmployee =
    employees.find((employee) => String(employee.id) === String(selectedEmployeeId)) || employees[0];
  const currentEmployeeId = selectedEmployee ? String(selectedEmployee.id) : "";
  const locale = language === "fi" ? "fi-FI" : "en-GB";
  const weekEnd = addDays(weekStart, 7);
  const days = getWeekDays(weekStart);
  const currentWeekStart = getStartOfWeek();
  const defaultShiftDate =
    weekStart.getTime() === currentWeekStart.getTime() ? new Date() : weekStart;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const employeeShifts = selectedEmployee
    ? shifts.filter((shift) => {
        const shiftStart = new Date(shift.start_time);
        return (
          String(shift.employee_id) === currentEmployeeId &&
          !Number.isNaN(shiftStart.getTime()) &&
          shiftStart >= weekStart &&
          shiftStart < weekEnd
        );
      })
    : [];
  const upcomingShiftCount = selectedEmployee
    ? shifts.filter((shift) => {
        const shiftStart = new Date(shift.start_time);
        return (
          String(shift.employee_id) === currentEmployeeId &&
          !Number.isNaN(shiftStart.getTime()) &&
          shiftStart >= startOfToday
        );
      }).length
    : 0;
  const canAddShift = employees.length > 0 && clients.length > 0;

  const openNewShift = () => setActiveShift({});
  const openEditShift = (shift) => setActiveShift(shift);
  const closeShiftForm = () => setActiveShift(null);

  return (
    <section className="calendar-page" aria-labelledby="schedule-title">
      <div className="calendar-page__header">
        <div>
          <h1 id="schedule-title">{t("calendar.title")}</h1>
        </div>
        <div className="calendar-page__actions">
          <div className="employee-picker">
            <select
              aria-label={t("calendar.employee")}
              disabled={employees.length === 0}
              onChange={(event) => setSelectedEmployeeId(event.target.value)}
              value={currentEmployeeId}
            >
              {employees.length === 0 ? (
                <option value="">{t("calendar.noEmployees")}</option>
              ) : (
                employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name || t("calendar.employeeFallback", { id: employee.id })}
                  </option>
                ))
              )}
            </select>
          </div>
          <div
            aria-label={t("calendar.upcomingLabel", {
              count: upcomingShiftCount,
              name: selectedEmployee?.name || t("calendar.employee"),
            })}
            className="upcoming-shifts"
          >
            <strong>{upcomingShiftCount}</strong>
            <span>{t("calendar.upcoming")}</span>
          </div>
          <button className="button" disabled={!canAddShift} onClick={openNewShift} type="button">
            <Icon name="plus" size={18} />
            {t("calendar.addShift")}
          </button>
        </div>
      </div>

      <div className="calendar-card">
        <div className="calendar-toolbar">
          <div className="calendar-navigation" aria-label={t("calendar.weekNavigation")}>
            <button
              aria-label={t("calendar.previousWeek")}
              className="calendar-navigation__button"
              onClick={() => setWeekStart((currentWeek) => addDays(currentWeek, -7))}
              type="button"
            >
              <Icon name="chevronLeft" size={19} />
            </button>
            <div className="calendar-navigation__label">
              <span>{t("calendar.week", { number: getIsoWeekNumber(weekStart) })}</span>
              <strong>{formatWeekRange(weekStart, locale)}</strong>
            </div>
            <button
              aria-label={t("calendar.nextWeek")}
              className="calendar-navigation__button"
              onClick={() => setWeekStart((currentWeek) => addDays(currentWeek, 7))}
              type="button"
            >
              <Icon name="chevronRight" size={19} />
            </button>
          </div>
          <button className="calendar-today-button" onClick={() => setWeekStart(getStartOfWeek())} type="button">
            {t("calendar.today")}
          </button>
        </div>

        {selectedEmployee ? (
          <WeekCalendar
            clients={clients}
            days={days}
            locale={locale}
            onShiftSelect={openEditShift}
            shifts={employeeShifts}
          />
        ) : (
          <div className="calendar-setup-notice">
            <Icon name="users" size={27} />
            <div>
              <strong>{t("calendar.setupTitle")}</strong>
              <span>{t("calendar.setupDescription")}</span>
            </div>
          </div>
        )}
        {selectedEmployee && clients.length === 0 && (
          <div className="calendar-inline-notice">
            {t("calendar.addClientNotice")}
          </div>
        )}
      </div>

      {activeShift !== null && (
        <ShiftForm
          clients={clients}
          employees={employees}
          initialDate={new Date(`${toDateInputValue(defaultShiftDate)}T12:00`)}
          isSubmitting={isSubmitting}
          key={activeShift.id || "new"}
          onClose={closeShiftForm}
          onDelete={onDelete}
          onSave={onSave}
          selectedEmployeeId={currentEmployeeId}
          shift={activeShift.id ? activeShift : null}
        />
      )}
    </section>
  );
}
