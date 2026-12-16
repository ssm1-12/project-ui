---
name: rapid-app-engineering
description: Build, extend, deploy, or audit small-to-medium full-stack applications using pragmatic, portable engineering standards. Use for Java Spring Boot or Python FastAPI backends with Vue or React frontends, and other comparable stacks; supports project initialization, feature work, Docker deployment, and read-only engineering audits.
---

# Rapid App Engineering

Use the simplest reliable implementation that meets the stated requirement. The user's technology choices and business requirements override defaults. Do not introduce microservices, distributed infrastructure, queues, caches, DDD/CQRS, speculative indexes, or blanket async code without an evidenced need. Never report an unrun command or unverified deployment as successful.

## Select a mode

- **init** — create a new application or engineering baseline. Read [project structure](references/project-structure.md), then the selected backend and frontend sections, [API contracts](references/api-contracts.md), [database standards](references/database-standards.md), [security/configuration](references/security-config.md), [documentation](references/documentation-standards.md), and [quality checklist](references/quality-checklist.md). Use the assets and `scripts/generate_agents.py`; create real runnable baseline code and a verified vertical slice, not empty scaffolding.
- **develop** — make a scoped feature, fix, schema change, or integration. First read the target project's root `AGENTS.md`; also read `backend/AGENTS.md` and/or `frontend/AGENTS.md` for touched areas. Then load only the relevant reference(s). Preserve existing architecture unless it blocks the task; validate only the affected scope plus required integration checks.
- **deploy** — create or improve a deployable Docker/Compose path. Read [security/configuration](references/security-config.md), [Docker deployment](references/docker-deployment.md), [documentation](references/documentation-standards.md), and relevant stack standards. Unless the user narrows the scope, inspect the project and produce the normal deployment baseline: needed `Dockerfile` files, `.dockerignore`, `compose.yaml`, secret-free configuration examples, `deploy/preflight.sh`, `deploy/deploy.sh`, `deploy/update.sh`, `deploy/verify.sh`, and `docs/DEPLOY.md`. Include frontend, backend, and database services only when they actually exist or are chosen for the project; state omissions. Test only against real configuration and label external checks precisely.
- **audit** — inspect without changing source unless explicitly authorized. Read the root and relevant scoped `AGENTS.md`, then [quality checklist](references/quality-checklist.md) plus applicable references. Report findings by priority with evidence, safe remediation, and verification status. `scripts/audit_project.py` is an optional structural helper, not a substitute for review.

## Shared operating rules

1. Discover the repository and existing conventions before writing. For an existing project, treat uncommitted changes as user work.
2. Choose stable, compatible versions. State defaults and important trade-offs only when the user did not prescribe them.
3. Keep secrets out of tracked files, templates, images, logs, and chat output. Use a committed example configuration plus an ignored local configuration.
4. Make database changes through the stack-appropriate migration mechanism; explicitly flag destructive changes and never silently delete data or volumes.
5. Keep API contracts, frontend calls, tests, OpenAPI/Swagger, configuration, and docs consistent with changed behavior.
6. Deliver a concise completion record: changed files, checks actually run, verified results, unrun checks with reasons, known issues, and required user actions. After each development task list added and changed APIs with HTTP method, path, purpose and contract changes; explicitly state when none changed.

## Assets and helpers

For init, instantiate `assets/agents/*.template.md` with `scripts/generate_agents.py`, and adapt `assets/README.template.md`, `assets/DEPLOY.template.md`, and `assets/config/settings.example.toml`. These are starting points: remove unused sections rather than preserving placeholders. Use `scripts/validate_skill.py` after changing this Skill; use `scripts/audit_project.py` only for an optional structural baseline.

## Reference routing

- Backend structure, error handling, logging, tests: [backend standards](references/backend-standards.md)
- Frontend boundaries, API client, build checks: [frontend standards](references/frontend-standards.md)
- DTOs, errors, paging, OpenAPI: [API contracts](references/api-contracts.md)
- Schema, migrations, seed data: [database standards](references/database-standards.md)
- Secrets, CORS, auth, config: [security/configuration](references/security-config.md)
- Containers and operational scripts: [Docker deployment](references/docker-deployment.md)
