import { describe, expect, it } from "vitest";
import { compareSortedDueWords } from "./dueWordsSort";
import type { DueWordsSortKey, SortedDueWord } from "./review.types";
import type { SortDirection } from "../shared/words.shared.types";

function makeEntry(
  id: string,
  overrides: {
    hanzi?: string;
    createdAt?: number;
    nextReviewAt?: number;
    familiarity?: number;
    testCount?: number;
    lastReviewedAt?: number | null;
  } = {}
): SortedDueWord {
  return {
    word: {
      id,
      hanzi: overrides.hanzi ?? "好",
      createdAt: overrides.createdAt ?? 0,
      nextReviewAt: overrides.nextReviewAt ?? 0,
      repetitions: 0,
      intervalDays: 1,
      ease: 2.5,
    },
    familiarity: overrides.familiarity ?? 0.5,
    testCount: overrides.testCount ?? 0,
    lastReviewedAt: overrides.lastReviewedAt === undefined ? null : overrides.lastReviewedAt,
  };
}

function sortIds(entries: SortedDueWord[], key: DueWordsSortKey, direction: SortDirection): string[] {
  return [...entries]
    .sort((left, right) => compareSortedDueWords(left, right, key, direction))
    .map((entry) => entry.word.id);
}

describe("compareSortedDueWords", () => {
  it("sorts by hanzi in zh-Hans-CN collation", () => {
    const entries = [makeEntry("b", { hanzi: "好" }), makeEntry("a", { hanzi: "爱" })];
    expect(sortIds(entries, "hanzi", "asc")).toEqual(["a", "b"]);
    expect(sortIds(entries, "hanzi", "desc")).toEqual(["b", "a"]);
  });

  it("sorts by nextReviewAt, treating a missing date as 0", () => {
    const entries = [
      makeEntry("later", { nextReviewAt: 2000 }),
      makeEntry("missing", { nextReviewAt: 0 }),
      makeEntry("sooner", { nextReviewAt: 1000 }),
    ];
    expect(sortIds(entries, "nextReviewAt", "asc")).toEqual(["missing", "sooner", "later"]);
    expect(sortIds(entries, "nextReviewAt", "desc")).toEqual(["later", "sooner", "missing"]);
  });

  it("sorts by familiarity", () => {
    const entries = [makeEntry("high", { familiarity: 0.9 }), makeEntry("low", { familiarity: 0.2 })];
    expect(sortIds(entries, "familiarity", "asc")).toEqual(["low", "high"]);
    expect(sortIds(entries, "familiarity", "desc")).toEqual(["high", "low"]);
  });

  it("sorts by testCount", () => {
    const entries = [makeEntry("many", { testCount: 8 }), makeEntry("few", { testCount: 2 })];
    expect(sortIds(entries, "testCount", "asc")).toEqual(["few", "many"]);
    expect(sortIds(entries, "testCount", "desc")).toEqual(["many", "few"]);
  });

  it("sorts by lastReviewedAt, most recent first on desc", () => {
    const entries = [
      makeEntry("old", { lastReviewedAt: 1000 }),
      makeEntry("recent", { lastReviewedAt: 3000 }),
      makeEntry("middle", { lastReviewedAt: 2000 }),
    ];
    expect(sortIds(entries, "lastReviewedAt", "desc")).toEqual(["recent", "middle", "old"]);
    expect(sortIds(entries, "lastReviewedAt", "asc")).toEqual(["old", "middle", "recent"]);
  });

  it("puts never-reviewed words last on desc and first on asc", () => {
    const entries = [
      makeEntry("never", { lastReviewedAt: null }),
      makeEntry("reviewed", { lastReviewedAt: 5000 }),
    ];
    expect(sortIds(entries, "lastReviewedAt", "desc")).toEqual(["reviewed", "never"]);
    expect(sortIds(entries, "lastReviewedAt", "asc")).toEqual(["never", "reviewed"]);
  });

  it("breaks ties by createdAt ascending regardless of direction", () => {
    const entries = [
      makeEntry("newer", { createdAt: 200, lastReviewedAt: 1000 }),
      makeEntry("older", { createdAt: 100, lastReviewedAt: 1000 }),
    ];
    expect(sortIds(entries, "lastReviewedAt", "asc")).toEqual(["older", "newer"]);
    expect(sortIds(entries, "lastReviewedAt", "desc")).toEqual(["older", "newer"]);
  });
});
