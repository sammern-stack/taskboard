# API conventions

## Successful responses

Successful board responses use the envelope `{ "data": ... }`, where `data` is a board or a list of boards. A successful deletion returns `204 No Content` with an empty body instead.

## Pagination

List endpoints support offset-based pagination via query parameters:

| Parameter | Type    | Default | Required | Constraints           |
| --------- | ------- | ------- | -------- | --------------------- |
| `page`    | integer | 1       | No       | ≥ 1                   |
| `limit`   | integer | 20      | No       | 1–100 (capped at 100) |

Clients request a page by passing `?page=N&limit=L`. The server returns a 200 response with paginated data and metadata:

```json
{
  "data": [/* boards */],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

- `page` and `limit` echo the request parameters (or defaults).
- `total` is the count of all items across all pages.
- `totalPages` is `Math.ceil(total / limit)`, or 0 if the store is empty.

A request for a page beyond the last page (e.g., `?page=99` with 10 total items) returns `200 OK` with an empty `data` array and the correct `total` and `totalPages`.

Pagination query parameters are validated against the `listBoardsQuerySchema`. Invalid values (such as `page=abc`, `limit=1000`, or unknown parameters) return `400 Bad Request` with a `VALIDATION_ERROR`.

## Board endpoints

| Method | Endpoint             | Success        |
| ------ | -------------------- | -------------- |
| POST   | `/api/v1/boards`     | 201 Created    |
| GET    | `/api/v1/boards`     | 200 OK         |
| GET    | `/api/v1/boards/:id` | 200 OK         |
| PATCH  | `/api/v1/boards/:id` | 200 OK         |
| DELETE | `/api/v1/boards/:id` | 204 No Content |

Invalid input returns 400 Bad Request; a valid ID for a missing board returns 404 Not Found.

## Interactive API documentation

Outside production, the OpenAPI document is available at `/api/docs/openapi.json` and the interactive Swagger UI at `/api/docs`. Both routes are unavailable in production.

## Health endpoints

| Method | Endpoint      | Success | Failure                 | Body                                                                            |
| ------ | ------------- | ------- | ----------------------- | ------------------------------------------------------------------------------- |
| GET    | `/api/health` | 200 OK  | -                       | `{ "status": "ok" }`                                                            |
| GET    | `/api/ready`  | 200 OK  | 503 Service Unavailable | `{ "status": "ok" \| "unavailable", "checks": { "database": "up" \| "down" } }` |

**Liveness** (`/api/health`) only says the process is running and able to answer, so it never touches the database. **Readiness** (`/api/ready`) says the server can do useful work, so it pings MongoDB and returns 503 if the database is down, rejects, or does not answer within the timeout. Orchestrators restart on failed liveness and stop routing traffic on failed readiness. Both responses send `Cache-Control: no-store` and never include error details.

## Error responses

Errors use a JSON envelope with an `error` property:

```json
{
  "error": {
    "message": "The request data is invalid",
    "code": "VALIDATION_ERROR",
    "details": {
      "field": "email"
    }
  }
}
```

`message` is intended to be readable. Clients should use the stable `code` for programmatic handling rather than relying on exact message text. `details` is optional and its shape depends on the error. A `stack` property may be included outside production; clients should not depend on it.

The server currently uses these codes:

| HTTP status | Code                    | Meaning                                                        |
| ----------- | ----------------------- | -------------------------------------------------------------- |
| 400         | `VALIDATION_ERROR`      | Request data failed validation.                                |
| 400         | `INVALID_JSON`          | The request body is not valid JSON.                            |
| 401         | `UNAUTHORIZED_ERROR`    | Authentication is required or failed.                          |
| 403         | `FORBIDDEN_ERROR`       | The caller is not allowed to perform the operation.            |
| 404         | `NOT_FOUND_ERROR`       | The requested resource or route was not found.                 |
| 409         | `CONFLICT_ERROR`        | The request conflicts with the current resource state.         |
| 4xx         | `REQUEST_ERROR`         | A client error without a more specific application error code. |
| 5xx         | `INTERNAL_SERVER_ERROR` | An unexpected server error.                                    |

Application errors may include `details`. Unexpected errors use a generic message so internal error details are not exposed to clients.

## URL versioning

All versioned API endpoints use the `/api/v1` prefix. For example:

```text
/api/v1/users
```

Keep the behavior of a published version stable. Introduce a new prefix, such as `/api/v2`, when a breaking API change is needed rather than silently changing the existing version.

The health endpoint is currently exposed at `/api/health` and is not versioned. New versioned application endpoints should follow the `/api/v1` convention.

## Request IDs

The server generates a UUID for each HTTP request and returns it in the `X-Request-Id` response header. The request ID is also included in the HTTP request log, allowing a request to be correlated with its log entry.

Clients can include this ID when reporting a problem so operators can find the corresponding request log. The ID is for correlation only; it is not an authentication credential or authorization mechanism.
