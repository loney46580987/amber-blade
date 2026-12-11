// Все даты хранятся как "YYYY-MM-DD" в часовом поясе барбершопа,
// время — как минуты от полуночи. Это убирает проблемы с UTC на сервере.

export const SHOP_TZ = process.env.SHOP_TZ || process.env.NEXT_PUBLIC_SHOP_TZ || "Europe/Moscow";

export function nowInShop(tz = SHOP_TZ): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function minToTime(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const WD_SHORT = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const WD_LONG = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

export function formatDateLong(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}, ${WD_LONG[weekday(date)]}`;
}

export function formatDayShort(date: string) {
  const [, , d] = date.split("-").map(Number);
  return { wd: WD_SHORT[weekday(date)], day: d };
}

export const WEEKDAYS_ORDERED = [1, 2, 3, 4, 5, 6, 0].map((n) => ({ n, label: WD_SHORT[n] }));

export function parseDays(s: string): number[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean).map(Number);
}

export function isValidDate(s: string | null | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
}
