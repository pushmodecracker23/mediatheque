// Formateurs Intl créés une seule fois (leur construction est coûteuse).
const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const relativeFormatter = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });
const pluralRules = new Intl.PluralRules("fr-FR");

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** "2026-12-09" -> "9 décembre 2026" */
export function formatDate(isoDate: string): string {
  // "2026-12-09" est lu comme minuit UTC : on formate donc en UTC.
  return dateFormatter.format(new Date(isoDate));
}

/** Nombre de jours entre aujourd'hui (date locale) et isoDate : 14, ou -5 si la date est passée. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const target = Date.parse(isoDate);
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - todayUtc) / MS_PER_DAY);
}

/** "demain", "dans 14 jours", "il y a 3 jours" */
export function formatDueIn(isoDate: string, today: Date = new Date()): string {
  return relativeFormatter.format(daysUntil(isoDate, today), "day");
}

/** Une NOUVELLE date, `days` jours plus tard : la date reçue n'est pas modifiée. */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** "2026-12-16", à partir des composantes LOCALES de la date. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** formatCount(1, "livre", "livres") -> "1 livre" ; règles de pluriel du français. */
export function formatCount(count: number, one: string, other: string): string {
  return `${count} ${pluralRules.select(count) === "one" ? one : other}`;
}
