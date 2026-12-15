const tz = "America/Recife";

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(new Date(iso));

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", timeZone: tz }).format(new Date(iso));

export const formatMonthShort = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: tz }).format(new Date(iso)).replace(".", "").toUpperCase();

export function formatRange(start: string, end: string | null) {
  if (!end) return formatDate(start);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { ...o, timeZone: tz });
  const s = new Date(start);
  const e = new Date(end);
  if (fmt({ month: "numeric", year: "numeric" }).format(s) === fmt({ month: "numeric", year: "numeric" }).format(e)) {
    if (fmt({ day: "numeric" }).format(s) === fmt({ day: "numeric" }).format(e)) return formatDate(start);
    return `${fmt({ day: "numeric" }).format(s)} a ${formatDate(end)}`;
  }
  return `${fmt({ day: "numeric", month: "long" }).format(s)} a ${formatDate(end)}`;
}

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
