export function rub(n: number) {
  return new Intl.NumberFormat("ru-RU").format(n) + " ₽";
}

export function phoneDigits(p: string) {
  return p.replace(/\D/g, "");
}

export function telHref(p: string) {
  return `tel:+${phoneDigits(p)}`;
}

export function waHref(p: string) {
  return `https://wa.me/${phoneDigits(p)}`;
}

export function tgHref(p: string, username?: string | null) {
  return username ? `https://t.me/${username.replace(/^@/, "")}` : `https://t.me/+${phoneDigits(p)}`;
}

export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

export function duration(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  if (!h) return `${m} мин`;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

export const STATUS_LABEL: Record<string, string> = {
  PENDING: "Ожидается",
  DONE: "Завершена",
  CANCELLED: "Отменена",
};
