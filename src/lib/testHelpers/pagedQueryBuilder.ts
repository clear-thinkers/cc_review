import { vi, type Mock } from "vitest";

export interface PagedQueryPage {
  data: unknown[] | null;
  error: { message: string } | null;
}

export interface PagedQueryBuilderMock {
  select: Mock;
  eq: Mock;
  order: Mock;
  range: Mock;
}

/**
 * A chainable Supabase query mock for list reads that go through
 * supabase-service's fetchAllRows: select/eq/order chain, and each `.range()`
 * call resolves the next page in order (an empty page once they run out).
 */
export function makePagedQueryBuilder(pages: PagedQueryPage[]): PagedQueryBuilderMock {
  const builder: PagedQueryBuilderMock = {
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    range: vi.fn(),
  };
  builder.select.mockReturnValue(builder);
  builder.eq.mockReturnValue(builder);
  builder.order.mockReturnValue(builder);
  for (const page of pages) {
    builder.range.mockResolvedValueOnce(page);
  }
  builder.range.mockResolvedValue({ data: [], error: null });
  return builder;
}
