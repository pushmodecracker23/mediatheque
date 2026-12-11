import { describe, expect, test } from "vitest";
import { addDays, daysUntil, formatCount, formatDate, formatDueIn, toIsoDate } from "./format";

describe("formatDate", () => {
  test("écrit la date en toutes lettres", () => {
    expect(formatDate("2026-12-09")).toBe("9 décembre 2026");
    expect(formatDate("2026-01-01")).toBe("1 janvier 2026");
  });
});

describe("daysUntil", () => {
  const today = new Date(2026, 10, 25, 18, 45); // 25 novembre 2026, en fin de journée

  test("compte les jours restants", () => {
    expect(daysUntil("2026-12-09", today)).toBe(14);
    expect(daysUntil("2026-11-25", today)).toBe(0);
  });

  test("est négatif quand la date est passée", () => {
    expect(daysUntil("2026-11-20", today)).toBe(-5);
  });
});

describe("formatDueIn", () => {
  const today = new Date(2026, 10, 25);

  test("demain, dans n jours, il y a n jours", () => {
    expect(formatDueIn("2026-11-26", today)).toBe("demain");
    expect(formatDueIn("2026-12-09", today)).toBe("dans 14 jours");
    expect(formatDueIn("2026-11-22", today)).toBe("il y a 3 jours");
  });

  test("utilise aujourd'hui par défaut", () => {
    expect(formatDueIn(toIsoDate(addDays(new Date(), 1)))).toBe("demain");
  });
});

describe("addDays", () => {
  test("renvoie une nouvelle date, sans modifier celle reçue", () => {
    const start = new Date(2026, 11, 16);
    const later = addDays(start, 21);
    expect(later).not.toBe(start);
    expect(toIsoDate(later)).toBe("2027-01-06");
    expect(toIsoDate(start)).toBe("2026-12-16");
  });
});

describe("toIsoDate", () => {
  test("utilise les composantes locales (pas UTC)", () => {
    expect(toIsoDate(new Date(2026, 11, 16))).toBe("2026-12-16");
  });

  test("le 1er janvier à 0 h 30, à Paris, reste le 1er janvier", () => {
    expect(toIsoDate(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
  });
});

describe("formatCount", () => {
  test("accorde selon les règles du français (0 et 1 au singulier)", () => {
    expect(formatCount(0, "livre", "livres")).toBe("0 livre");
    expect(formatCount(1, "livre", "livres")).toBe("1 livre");
    expect(formatCount(4, "livre", "livres")).toBe("4 livres");
  });
});
