# ADR 0003: OpenAPI from Zod schemas

- **Status:** Accepted

## Context

The API needs documentation that stays consistent with its request and response contracts without maintaining a separate copy of every schema.

## Decision

Build an OpenAPI 3.1 document using JSON Schemas derived from the existing Zod schemas, with response tests checking the API's response shapes. Describe paths, operations, and responses in the document, and serve the JSON document and interactive documentation outside production only.

## Consequences

- Reusing Zod schemas reduces duplication, but changes to routes and response behavior still require updates to the OpenAPI paths.
- Query parameters are written by hand and must be kept in sync with their validation schemas.
- Zod refinements are not automatically represented in JSON Schema and need manual documentation or constraints, such as `minProperties` for board updates.
