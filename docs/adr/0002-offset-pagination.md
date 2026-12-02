# ADR 0002: Offset-based pagination

- **Status:** Accepted

## Context

The boards list endpoint needs to support pagination as the number of boards grows. The team must choose a pagination strategy that balances simplicity, predictability, and performance for typical use cases.

Two main approaches exist:

1. **Offset-based pagination** (`?page=1&limit=20`): Skip the first N items and return the next M items. Simple to understand and implement; widely used for traditional APIs.
2. **Cursor-based pagination** (`?cursor=abc123&limit=20`): Use an opaque cursor to point to a position in the dataset. More robust when data changes while a user is paging; requires more complex state management on the client and server.

The initial scope is a small board management application where the data is updated infrequently and collections are small (thousands of boards, not millions).

## Decision

Implement offset-based pagination with the following characteristics:

- **Query parameters:** `page` (default 1, minimum 1) and `limit` (default 20, minimum 1, maximum 100).
- **Response metadata:** Include `page`, `limit`, `total`, and `totalPages` in a `meta` object alongside paginated `data`.
- **Out-of-range behavior:** A request for a page beyond the last page returns `200 OK` with an empty `data` array and accurate `total` and `totalPages`.
- **Validation:** Reject invalid query parameters (non-numeric values, out-of-range limits, unknown parameters) with `400 Bad Request` and `VALIDATION_ERROR`.

This approach is intuitive for users (page numbers are human-readable), simple to implement with any database, and sufficient for the current use case.

## Consequences

### Positive

- Offset pagination is well understood. Clients can easily construct queries without maintaining state.
- The implementation is straightforward with SQL `SKIP/LIMIT` and MongoDB `.skip()/.limit()`.
- Results are predictable when the dataset does not change between requests.
- Testing is simple: paginate through pages and verify item count and order.

### Negative

- **Concurrency issues:** If items are inserted or deleted while a user is paging through results, they may see duplicate or missing items. For example, if an item is inserted at the beginning of the list, the second page may contain an item that was also on the first page.
- **Performance at large offsets:** Skipping the first N items (e.g., `skip(1000000)`) requires the database to scan all skipped items, which is inefficient for large offsets or massive collections.
- **No consistent snapshots:** The API does not guarantee that pagination reflects a single point-in-time snapshot of the data.

## When to Revisit

Revisit this decision and consider switching to cursor-based pagination if:

1. **Large collections:** The dataset grows to millions of items and offset pagination becomes a performance bottleneck (slow queries for high page numbers).
2. **High mutation rate:** Boards are created, deleted, or reordered frequently while users are actively paging. Users start seeing duplicates or missing items across pages.
3. **Consistency requirements:** The application requires that a single pagination session reflect a snapshot of the data at a specific point in time.

At that point, evaluate cursor-based pagination strategies, such as:

- Stateless cursors (using a sort key or ID as an opaque cursor).
- Client-side session tokens that lock the view to a snapshot.
- Database-level snapshots or views.

For now, monitor pagination usage and review this decision annually or when the board collection exceeds 100,000 items.
