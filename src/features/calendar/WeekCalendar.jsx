import { formatCalendarDay, formatTime, isSameDate } from "../../utils/date";
import { useLanguage } from "../../i18n/useLanguage";

const START_HOUR = 7;
const END_HOUR = 19;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, index) => START_HOUR + index);
const SCHEDULE_MINUTES = (END_HOUR - START_HOUR) * 60;

const getMinutesFromMidnight = (date) => date.getHours() * 60 + date.getMinutes();

const getShiftLayout = (shift) => {
  const startTime = new Date(shift.start_time);
  const endTime = new Date(shift.end_time);

  if (
    Number.isNaN(startTime.getTime()) ||
    Number.isNaN(endTime.getTime()) ||
    !isSameDate(startTime, endTime)
  ) {
    return null;
  }

  const startMinutes = getMinutesFromMidnight(startTime);
  const endMinutes = getMinutesFromMidnight(endTime);

  const visibleStart = Math.max(startMinutes, START_HOUR * 60);
  const visibleEnd = Math.min(endMinutes, END_HOUR * 60);

  if (visibleEnd <= visibleStart) {
    return null;
  }

  return {
    height: ((visibleEnd - visibleStart) / SCHEDULE_MINUTES) * 100,
    top: ((visibleStart - START_HOUR * 60) / SCHEDULE_MINUTES) * 100,
  };
};

export function WeekCalendar({ clients, days, locale, shifts, onShiftSelect }) {
  const { t } = useLanguage();
  const clientsById = new Map(clients.map((client) => [String(client.id), client]));
  const today = new Date();

  return (
    <div className="calendar-week__scroll">
      <div className="calendar-week">
        <div className="calendar-week__header">
          <div className="calendar-week__time-heading">{t("calendar.time")}</div>
          {days.map((day) => {
            const { date, weekday } = formatCalendarDay(day, locale);
            const isToday = isSameDate(day, today);
            const isWeekend = day.getDay() === 0 || day.getDay() === 6;

            return (
              <div
                className={`calendar-day-heading${isToday ? " is-today" : ""}${isWeekend ? " is-weekend" : ""}`}
                key={day.toISOString()}
              >
                <span>{weekday}</span>
                <strong>{date}</strong>
              </div>
            );
          })}
        </div>
        <div className="calendar-week__body">
          <div className="calendar-time-axis">
            {HOURS.map((hour) => (
              <div className="calendar-time-axis__hour" key={hour}>
                {String(hour).padStart(2, "0")}:00
              </div>
            ))}
          </div>
          {days.map((day) => {
            const isToday = isSameDate(day, today);
            const dayShifts = shifts
              .filter((shift) => isSameDate(new Date(shift.start_time), day))
              .map((shift) => ({ shift, layout: getShiftLayout(shift) }))
              .filter(({ layout }) => layout);

            return (
              <div className={`calendar-day-column${isToday ? " is-today" : ""}`} key={day.toISOString()}>
                {dayShifts.map(({ shift, layout }) => {
                  const client = clientsById.get(String(shift.client_id));

                  return (
                    <button
                      aria-label={t("calendar.editShiftLabel", {
                        client: client?.name || t("table.client").toLowerCase(),
                        end: formatTime(shift.end_time, locale),
                        start: formatTime(shift.start_time, locale),
                      })}
                      className={shift.notes ? "calendar-shift has-notes" : "calendar-shift"}
                      key={shift.id}
                      onClick={() => onShiftSelect(shift)}
                      style={{ height: `${layout.height}%`, top: `${layout.top}%` }}
                      type="button"
                    >
                      <strong>{client?.name || t("calendar.unassignedClient")}</strong>
                      <span>{formatTime(shift.start_time, locale)} – {formatTime(shift.end_time, locale)}</span>
                      {shift.notes && <span className="calendar-shift__notes">{shift.notes}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
