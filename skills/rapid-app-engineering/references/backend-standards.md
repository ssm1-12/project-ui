# Backend standards

Choose stable, officially supported runtime and framework versions compatible with the selected database and build tool. For Spring Boot, use conventional package boundaries and a supported migration tool such as Flyway when a relational database is used. For FastAPI, use typed request/response models and Alembic for relational schema migrations. Equivalent stack-native tools are acceptable.

Keep handlers/controllers thin: validate transport input, call services, and return documented DTOs. Services own business rules and transactions; repositories/data access own persistence. Do not add a layer solely to meet a diagram.

Expose a health endpoint suitable for container checks, and distinguish liveness from readiness when dependencies make that useful. Configure structured or searchable application logs and SQL logging for local diagnosis without logging secrets, tokens, or sensitive personal data. Publish OpenAPI/Swagger where supported and keep it aligned with actual endpoints.

Validate input at boundaries, provide a centralized error mapping, use appropriate HTTP status codes, and never return raw internal exception details to clients. Add focused tests for changed business paths, validation, and persistence behavior. Run the build, relevant tests, and a real startup/health check when the environment permits; otherwise say exactly what was not run.
