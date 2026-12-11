import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

describe("parseCatalogSearch", () => {
  test("URL vide : les valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams())).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
  });

  test("valeurs invalides : remplacées par les valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams("genre=poesie&page=-3&sort=prix"))).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
    expect(parseCatalogSearch(new URLSearchParams("page=abc")).page).toBe(1);
    expect(parseCatalogSearch(new URLSearchParams("page=2.5")).page).toBe(1);
  });

  test("valeurs valides : relues et converties (page en nombre)", () => {
    expect(parseCatalogSearch(new URLSearchParams("q=+dune+&genre=sf&sort=-year&page=3"))).toEqual({
      q: "dune",
      genre: "sf",
      sort: "-year",
      page: 3,
    });
  });

  test("les valeurs par défaut sont exportées en chaînes", () => {
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });
});
