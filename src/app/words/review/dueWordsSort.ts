import type { SortDirection } from "../shared/words.shared.types";
import type { DueWordsSortKey, SortedDueWord } from "./review.types";

/**
 * Comparator for the Due Review table (Due Review Queue Rules 7 and 40).
 * Ties on the chosen key fall back to createdAt ascending, whatever the direction.
 * A never-reviewed word (lastReviewedAt === null) sorts as the oldest possible date.
 */
export function compareSortedDueWords(
  left: SortedDueWord,
  right: SortedDueWord,
  key: DueWordsSortKey,
  direction: SortDirection
): number {
  let comparison = 0;
  switch (key) {
    case "hanzi":
      comparison = left.word.hanzi.localeCompare(right.word.hanzi, "zh-Hans-CN");
      break;
    case "nextReviewAt":
      comparison = (left.word.nextReviewAt || 0) - (right.word.nextReviewAt || 0);
      break;
    case "lastReviewedAt":
      comparison = (left.lastReviewedAt ?? 0) - (right.lastReviewedAt ?? 0);
      break;
    case "familiarity":
      comparison = left.familiarity - right.familiarity;
      break;
    case "testCount":
      comparison = left.testCount - right.testCount;
      break;
    default:
      comparison = 0;
  }

  if (comparison === 0) {
    return left.word.createdAt - right.word.createdAt;
  }

  return direction === "asc" ? comparison : -comparison;
}
