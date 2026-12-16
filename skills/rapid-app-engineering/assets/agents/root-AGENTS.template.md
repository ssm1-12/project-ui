# Project engineering instructions

## Project profile

- Backend: {{BACKEND_STACK}}
- Frontend: {{FRONTEND_STACK}}
- Database: {{DATABASE}}
- Package/build tools: {{BUILD_TOOLS}}

## Working agreement

Read this file before changes. Read `backend/AGENTS.md` and/or `frontend/AGENTS.md` when touching those areas. Preserve existing user changes and make the smallest reliable change that meets the request. Prefer simple, stable solutions over speculative infrastructure or abstraction.

Do not commit secrets. Use `{{LOCAL_CONFIG_FILE}}` locally and keep `{{EXAMPLE_CONFIG_FILE}}` safe to commit. Track schema changes through {{MIGRATION_TOOL}}. Keep README, API contracts, tests, and configuration aligned with behavior.

## Validation and handoff

Run the most relevant commands from {{VALIDATION_COMMANDS}}. Report commands actually run, result, unrun checks and reason, known issues, and any user action required. Do not claim deployment or integration success without evidence.
