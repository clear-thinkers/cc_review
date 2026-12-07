---
title: Fix Log – 2026-12-07 – Lesson tags missing past row 1000 (unpaged list reads)
---

## Context

On prod, the owner added 14 characters (努 钻 拂 砍 裹 缩 茎 谷 拆 椅 腰 锯 斧 拖) on `/words/add` with the tag 3 / 4. 童话故事 / 1. 那一定会很好. In Content Admin, filtering by that lesson showed only 5 of them (努 拂 砍 裹 茎). The owner read the other 9 as "already-added characters didn't get the tag."

## Root Cause

The tags were saved correctly. A read-only prod query showed all 14 `word_lesson_tags` rows, including the two characters that already existed (缩, 钻, which also keep their older 2/4/3. 燧人取火 tag). Ingestion Rule 11 works.

The page was never given those rows:
- `getWordLessonTagsForFamily` read the family's whole `word_lesson_tags` table in one request, with no paging and no ordering.
- PostgREST caps every response at `max_rows = 1000` and drops the rest with no error.
- Before the batch, the family had 995 tag rows. The 14 new ones made 1,009, so 9 were cut off.
- Simulating the unordered read on prod showed rows 1001–1009 were exactly the 9 missing characters: 谷 拆 椅 腰 锯 斧 拖 缩 钻.
- A direct REST call on prod confirmed it: unpaged returns 1,000 rows, while ranged pages return 1,000 + 9.

The same pattern was in every service list read. None of `supabase-service.ts` used `.range()`. Other reads that are already over the cap or close to it:
- `shop_ingredient_purchases`: 1,170 rows for one parent account, so that account's Kitchen fridge was already undercounting.
- `flashcard_contents`: 975 rows in the same family.
- `words`: 894 rows.

## Changes Applied

- `src/lib/supabase-service.ts`:
  - New private `fetchAllRows` helper and exported `SUPABASE_PAGE_SIZE = 1000`. The helper reads 1,000 rows at a time with `.range()` until a page comes back short, and returns `{ data, error }` so each caller keeps its own error handling.
  - Switched to it, each ordered by a unique key ending in `id`:
    - `getAllWords`, `listVocabPhrases`, `getAllFlashcardContents`
    - `getWordLessonTagsForFamily`, `getVocabPhraseLessonTagsForFamily`
    - `getAllQuizSessions`, `listShopTransactions`
    - `listShopIngredientRewards`, `listShopIngredientConsumptions`, `listShopIngredientPurchases`
    - `listShopCookedDishes`
  - Existing sort orders are kept, with `id` added as the tie-breaker.
- `src/lib/testHelpers/pagedQueryBuilder.ts`: a new chainable mock in which each `.range()` call resolves the next page.
- `src/lib/supabase-service.pagedReads.test.ts`: new tests covering:
  - the bug scenario (an existing word's new tag on row 1008)
  - an exactly-full page followed by an empty one
  - a single short page
  - an error on a later page, which throws rather than returning a partial map
  - phrase tags, words (ordering), flashcard contents and purchases (1,170 units)
- Existing mocks were moved to the paged chain in the `coins`, `shopKitchen`, `shopIngredientPurchases` and `vocabPhrases` service tests.

No schema, RLS, RPC, route or UI change. No data repair is needed, because the database was correct throughout.

## Architectural Impact

Service layer only. UI callers get the same types and contents, just complete. No layer boundary moved.

## Preventative Rule

Any service read of a table that grows per family or per child must go through `fetchAllRows`, with an order ending in `id`. A plain `select` silently stops at row 1,000. `SUPABASE_PAGE_SIZE` must never exceed the project's `max_rows`: a short page is the end-of-data signal, so a smaller `max_rows` would end reads early. Recorded in `0_ARCHITECTURE.md` §2 Call Graph.

Not converted, because they are small or bounded: catalog/admin lists (recipes, prices, characters, textbooks, `lesson_tags` at 122, prompts, paragraphs). Also the `review_test_session_targets` reads, which cover active sessions only (0 rows in the largest family today, though 3,751 rows overall). Revisit if any of these grows toward 1,000.

## Docs Updated

- AI_CONTRACT.md: no — no new hard stop or boundary
- 0_ARCHITECTURE.md: yes — §2 Call Graph records the paging rule for list reads
- 0_BUILD_CONVENTIONS.md: no — the rule is a data-access boundary, kept in one place
- 0_PRODUCT_ROADMAP.md: no — bug fix in shipped features, no scope change
