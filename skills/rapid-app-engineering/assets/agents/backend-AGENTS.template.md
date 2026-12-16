# Backend instructions

## Stack

{{BACKEND_STACK}}; persistence: {{DATABASE}}; migration: {{MIGRATION_TOOL}}.

Keep transport handlers/controllers thin, business rules in services, and persistence in repositories/data access when those boundaries add clarity. Use typed request/response DTOs, boundary validation, centralized safe error handling, appropriate HTTP statuses, and maintained OpenAPI/Swagger. Keep health/readiness behavior and SQL/application logging useful without exposing secrets.

Schema changes require a tracked migration and safe seed-data handling. Focus tests on changed business behavior, validation, and data access. Run {{BACKEND_VALIDATION_COMMANDS}} when applicable; state unavailable dependencies or unrun checks.

Separate resource queries, creates, updates and deletes into appropriately scoped APIs. Do not route unrelated operations through one all-data endpoint. After development report each added or changed API with method, path, purpose and contract change, or explicitly say none changed.
