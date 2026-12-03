import { useState } from "react";
import { Modal } from "../../components/Modal";
import { useLanguage } from "../../i18n/useLanguage";
import { toDateInputValue, toTimeInputValue } from "../../utils/date";

const OPENING_TIME = "07:00";
const CLOSING_TIME = "19:00";
const MINIMUM_SHIFT_MINUTES = 2 * 60;
const createTimeOptions = (firstHour, lastHour) =>
  Array.from({ length: (lastHour - firstHour) * 4 + 1 }, (_, index) => {
    const totalMinutes = firstHour * 60 + index * 15;
    const hour = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  });

const START_TIME_OPTIONS = createTimeOptions(7, 17);
const END_TIME_OPTIONS = createTimeOptions(9, 19);

const getTimeInScheduleRange = (dateTime, fallback) => {
  const time = toTimeInputValue(dateTime);

  if (!time) return fallback;
  if (time < OPENING_TIME) return OPENING_TIME;
  if (time > CLOSING_TIME) return CLOSING_TIME;

  return time;
};

export function ShiftForm({
  clients,
  employees,
  initialDate,
  isSubmitting,
  onClose,
  onDelete,
  onSave,
  selectedEmployeeId,
  shift,
}) {
  const { t } = useLanguage();
  const [hasDurationError, setHasDurationError] = useState(false);
  const isEditing = Boolean(shift);
  const shiftDate = shift?.start_time ? new Date(shift.start_time) : initialDate;
  const defaultEmployeeId = shift?.employee_id ?? selectedEmployeeId;
  const startTime = getTimeInScheduleRange(shift?.start_time, "09:00");
  const endTime = getTimeInScheduleRange(shift?.end_time, "11:00");
  const existingShiftNeedsTimeUpdate = Boolean(
    shift && (
      toTimeInputValue(shift.start_time) < OPENING_TIME ||
      toTimeInputValue(shift.end_time) > CLOSING_TIME
    ),
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const date = formData.get("date");
    const startTime = formData.get("start_time");
    const endTime = formData.get("end_time");
    const durationInMinutes =
      (new Date(`${date}T${endTime}`).getTime() - new Date(`${date}T${startTime}`).getTime()) / 60000;

    if (!Number.isFinite(durationInMinutes) || durationInMinutes < MINIMUM_SHIFT_MINUTES) {
      setHasDurationError(true);
      return;
    }

    setHasDurationError(false);
    const didSave = await onSave({
      id: shift?.id,
      client_id: formData.get("client_id"),
      employee_id: formData.get("employee_id"),
      end_time: `${date}T${endTime}`,
      notes: formData.get("notes")?.trim() || null,
      start_time: `${date}T${startTime}`,
      status: shift?.status || "scheduled",
    });

    if (didSave) onClose();
  };

  const handleDelete = async () => {
    const shouldDelete = window.confirm(t("shift.deleteConfirm"));
    if (!shouldDelete) return;

    const didDelete = await onDelete(shift);
    if (didDelete) onClose();
  };

  return (
    <Modal title={isEditing ? t("shift.edit") : t("shift.add")} onClose={onClose}>
      <form className="entity-form shift-form" onSubmit={handleSubmit}>
        <label>
          {t("calendar.employee")}
          <select defaultValue={defaultEmployeeId ? String(defaultEmployeeId) : ""} name="employee_id" required>
            <option value="">{t("shift.selectEmployee")}</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name || t("shift.employeeFallback", { id: employee.id })}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("shift.client")}
          <select defaultValue={shift?.client_id ? String(shift.client_id) : ""} name="client_id" required>
            <option value="">{t("shift.selectClient")}</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name || t("shift.clientFallback", { id: client.id })}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("shift.workDate")}
          <input defaultValue={toDateInputValue(shiftDate)} name="date" type="date" required />
        </label>
        <div className="shift-form__time-grid">
          <label>
            {t("shift.startTime")}
            <select
              defaultValue={startTime}
              name="start_time"
              onChange={() => setHasDurationError(false)}
              required
            >
              {START_TIME_OPTIONS.map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </label>
          <label>
            {t("shift.endTime")}
            <select
              defaultValue={endTime}
              name="end_time"
              onChange={() => setHasDurationError(false)}
              required
            >
              {END_TIME_OPTIONS.map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </label>
        </div>
        <p className={hasDurationError ? "form-hint form-hint--error" : "form-hint"} role={hasDurationError ? "alert" : undefined}>
          {hasDurationError
            ? t("shift.durationError")
            : existingShiftNeedsTimeUpdate
              ? t("shift.outsideRangeHint")
              : t("shift.rangeHint")}
        </p>
        <label>
          {t("shift.notes")} <span className="form-optional">{t("form.optional")}</span>
          <textarea
            defaultValue={shift?.notes || ""}
            name="notes"
            placeholder={t("shift.notesPlaceholder")}
            rows="3"
          />
        </label>
        <div className="entity-form__actions shift-form__actions">
          {isEditing && (
            <button
              className="button button--danger"
              disabled={isSubmitting}
              onClick={handleDelete}
              type="button"
            >
              {t("shift.delete")}
            </button>
          )}
          <button className="button button--secondary" onClick={onClose} type="button">
            {t("action.cancel")}
          </button>
          <button className="button" disabled={isSubmitting} type="submit">
            {isSubmitting ? t("action.saving") : isEditing ? t("action.saveChanges") : t("shift.add")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
