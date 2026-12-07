import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeFakeAccessToken } from "./testHelpers/fakeJwt";
import { makePagedQueryBuilder } from "./testHelpers/pagedQueryBuilder";

const { getSessionMock, fromMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  fromMock: vi.fn(),
}));

vi.mock("./supabaseClient", () => ({
  supabase: {
    auth: { getSession: getSessionMock },
    from: fromMock,
  },
}));

import {
  SUPABASE_PAGE_SIZE,
  getAllFlashcardContents,
  getAllWords,
  getVocabPhraseLessonTagsForFamily,
  getWordLessonTagsForFamily,
  listShopIngredientPurchases,
} from "./supabase-service";

function mockSession(userId = "user-1", familyId = "family-1"): void {
  getSessionMock.mockResolvedValue({
    data: {
      session: {
        access_token: makeFakeAccessToken({ app_metadata: { family_id: familyId, user_id: userId } }),
        user: { id: "auth-user-1", app_metadata: { family_id: familyId, user_id: userId } },
      },
    },
  });
}

function lessonTagJoin(lessonTagId: string, lesson: string) {
  return {
    id: lessonTagId,
    textbook_id: "textbook-1",
    slot_1_value: "3",
    slot_2_value: "4. 童话故事",
    slot_3_value: lesson,
    family_id: "family-1",
    created_at: "2026-12-07T00:00:00.000Z",
    textbooks: {
      id: "textbook-1",
      name: "部编版",
      is_shared: true,
      family_id: null,
      created_by: null,
      created_at: "2026-01-01T00:00:00.000Z",
    },
  };
}

function wordTagRows(count: number, startIndex: number, lessonTagId: string, lesson: string) {
  return Array.from({ length: count }, (_, i) => ({
    word_id: `word-${startIndex + i}`,
    lesson_tags: lessonTagJoin(lessonTagId, lesson),
  }));
}

describe("paged list reads (PostgREST caps a response at 1000 rows)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSession();
  });

  it("uses the same page size as the project's max_rows", () => {
    expect(SUPABASE_PAGE_SIZE).toBe(1000);
  });

  describe("getWordLessonTagsForFamily", () => {
    it("keeps tags past row 1000 -- the 2026-12-07 bug: an existing word's new tag landed on row 1008", async () => {
      // Page 1: 1000 older tag rows. Page 2: the newest 9, including a second
      // tag on word-0 (an already-existing character re-tagged to a new lesson).
      const page1 = wordTagRows(SUPABASE_PAGE_SIZE, 0, "old-tag", "3. 燧人取火");
      const page2 = [
        ...wordTagRows(8, 2000, "new-tag", "1. 那一定会很好"),
        { word_id: "word-0", lesson_tags: lessonTagJoin("new-tag", "1. 那一定会很好") },
      ];
      const builder = makePagedQueryBuilder([
        { data: page1, error: null },
        { data: page2, error: null },
      ]);
      fromMock.mockReturnValue(builder);

      const map = await getWordLessonTagsForFamily();

      expect(fromMock).toHaveBeenCalledWith("word_lesson_tags");
      expect(builder.eq).toHaveBeenCalledWith("family_id", "family-1");
      expect(builder.order).toHaveBeenCalledWith("id", { ascending: true });
      expect(builder.range).toHaveBeenNthCalledWith(1, 0, 999);
      expect(builder.range).toHaveBeenNthCalledWith(2, 1000, 1999);
      expect(builder.range).toHaveBeenCalledTimes(2);

      expect(map.size).toBe(1008);
      expect(map.get("word-0")?.map((t) => t.lessonTagId)).toEqual(["old-tag", "new-tag"]);
      expect(map.get("word-2007")).toEqual([
        {
          lessonTagId: "new-tag",
          textbookId: "textbook-1",
          textbookName: "部编版",
          grade: "3",
          unit: "4. 童话故事",
          lesson: "1. 那一定会很好",
        },
      ]);
    });

    it("asks for one more page when a page is exactly full, and stops on the empty one", async () => {
      const builder = makePagedQueryBuilder([
        { data: wordTagRows(SUPABASE_PAGE_SIZE, 0, "tag-1", "1"), error: null },
        { data: [], error: null },
      ]);
      fromMock.mockReturnValue(builder);

      const map = await getWordLessonTagsForFamily();

      expect(builder.range).toHaveBeenCalledTimes(2);
      expect(map.size).toBe(SUPABASE_PAGE_SIZE);
    });

    it("reads a single page when the family has fewer than 1000 tag rows", async () => {
      const builder = makePagedQueryBuilder([
        { data: wordTagRows(3, 0, "tag-1", "1"), error: null },
      ]);
      fromMock.mockReturnValue(builder);

      const map = await getWordLessonTagsForFamily();

      expect(builder.range).toHaveBeenCalledTimes(1);
      expect(map.size).toBe(3);
    });

    it("skips a row whose lesson tag did not resolve", async () => {
      const builder = makePagedQueryBuilder([
        { data: [{ word_id: "word-1", lesson_tags: null }], error: null },
      ]);
      fromMock.mockReturnValue(builder);

      await expect(getWordLessonTagsForFamily()).resolves.toEqual(new Map());
    });

    it("throws, rather than returning a partial map, when a later page errors", async () => {
      const builder = makePagedQueryBuilder([
        { data: wordTagRows(SUPABASE_PAGE_SIZE, 0, "tag-1", "1"), error: null },
        { data: null, error: { message: "timeout" } },
      ]);
      fromMock.mockReturnValue(builder);

      await expect(getWordLessonTagsForFamily()).rejects.toThrow(
        "getWordLessonTagsForFamily: timeout"
      );
    });
  });

  it("getVocabPhraseLessonTagsForFamily reads every page", async () => {
    const rows = (count: number, start: number) =>
      Array.from({ length: count }, (_, i) => ({
        vocab_phrase_id: `phrase-${start + i}`,
        lesson_tags: lessonTagJoin("tag-1", "1"),
      }));
    const builder = makePagedQueryBuilder([
      { data: rows(SUPABASE_PAGE_SIZE, 0), error: null },
      { data: rows(5, SUPABASE_PAGE_SIZE), error: null },
    ]);
    fromMock.mockReturnValue(builder);

    const map = await getVocabPhraseLessonTagsForFamily();

    expect(fromMock).toHaveBeenCalledWith("vocab_phrase_lesson_tags");
    expect(map.size).toBe(1005);
  });

  it("getAllWords reads every page, newest first with id as the tie-breaker", async () => {
    const wordRow = (i: number) => ({
      id: `word-${i}`,
      family_id: "family-1",
      hanzi: "字",
      created_at: "2026-12-07T00:00:00.000Z",
      repetitions: 0,
      interval_days: 0,
      ease: 21,
      next_review_at: 0,
      review_count: 0,
      test_count: 0,
      fill_test: null,
    });
    const builder = makePagedQueryBuilder([
      { data: Array.from({ length: SUPABASE_PAGE_SIZE }, (_, i) => wordRow(i)), error: null },
      { data: [wordRow(SUPABASE_PAGE_SIZE)], error: null },
    ]);
    fromMock.mockReturnValue(builder);

    const words = await getAllWords();

    expect(words).toHaveLength(1001);
    expect(words[1000].id).toBe("word-1000");
    expect(builder.order).toHaveBeenNthCalledWith(1, "created_at", { ascending: false });
    expect(builder.order).toHaveBeenNthCalledWith(2, "id", { ascending: true });
  });

  it("getAllFlashcardContents reads every page", async () => {
    const contentRow = (i: number) => ({
      id: `字${i}|zì`,
      meanings: [],
      updated_at: "2026-12-07T00:00:00.000Z",
    });
    const builder = makePagedQueryBuilder([
      { data: Array.from({ length: SUPABASE_PAGE_SIZE }, (_, i) => contentRow(i)), error: null },
      { data: [contentRow(SUPABASE_PAGE_SIZE)], error: null },
    ]);
    fromMock.mockReturnValue(builder);

    const contents = await getAllFlashcardContents();

    expect(fromMock).toHaveBeenCalledWith("flashcard_contents");
    expect(contents).toHaveLength(1001);
  });

  it("listShopIngredientPurchases counts every unit past row 1000", async () => {
    const builder = makePagedQueryBuilder([
      { data: Array.from({ length: SUPABASE_PAGE_SIZE }, () => ({ ingredient_key: "milk" })), error: null },
      { data: Array.from({ length: 170 }, () => ({ ingredient_key: "egg" })), error: null },
    ]);
    fromMock.mockReturnValue(builder);

    const entries = await listShopIngredientPurchases();

    expect(entries).toHaveLength(1170);
    expect(entries.filter((e) => e.ingredientKey === "egg")).toHaveLength(170);
  });
});
