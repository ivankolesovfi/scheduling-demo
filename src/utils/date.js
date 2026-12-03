export const formatDate = (value, locale = "en-GB") => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const pad = (value) => String(value).padStart(2, "0");

export const addDays = (date, days) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + days);
  return result;
};

export const getStartOfWeek = (date = new Date()) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysFromMonday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - daysFromMonday);
  return result;
};

export const getWeekDays = (weekStart) =>
  Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

export const getIsoWeekNumber = (date) => {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
};

export const toDateInputValue = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const toTimeInputValue = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const toLocalDateTime = (date, time) => `${toDateInputValue(date)}T${time}`;

export const isSameDate = (firstDate, secondDate) =>
  firstDate.getFullYear() === secondDate.getFullYear() &&
  firstDate.getMonth() === secondDate.getMonth() &&
  firstDate.getDate() === secondDate.getDate();

export const formatCalendarDay = (date, locale = "en-GB") => ({
  date: new Intl.DateTimeFormat(locale, { day: "numeric" }).format(date),
  weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date),
});

export const formatWeekRange = (weekStart, locale = "en-GB") => {
  const weekEnd = addDays(weekStart, 6);
  const formatter = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "2-digit",
  });

  return `${formatter.format(weekStart)} – ${formatter.format(weekEnd)} ${weekEnd.getFullYear()}`;
};

export const formatTime = (value, locale = "en-GB") => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
};
