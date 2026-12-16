import { describe, expect, it } from "vitest";

import { normalize, subtract, subtractMonths } from "../lib/gate";

describe("date math", () => {
  it("twelve months before the term end", () => {
    expect(subtractMonths([2029, 6, 30], 12)).toEqual([2028, 6, 30]);
  });

  it("six months before the term end", () => {
    expect(subtractMonths([2029, 6, 30], 6)).toEqual([2028, 12, 30]);
  });

  it("clamps the day to a short month", () => {
    expect(subtractMonths([2029, 8, 31], 6)).toEqual([2029, 2, 28]);
  });

  it("subtracts days", () => {
    expect(subtract([2030, 3, 31], 180, "days")).toEqual([2029, 10, 2]);
  });

  it("rejects an unsupported unit", () => {
    expect(() => subtract([2030, 1, 1], 1, "weeks")).toThrow();
  });
});

describe("normalize", () => {
  it("folds typographic quotes and whitespace", () => {
    expect(normalize("Tenant\u2019s   Notice\n")).toBe("tenant's notice");
  });
});
