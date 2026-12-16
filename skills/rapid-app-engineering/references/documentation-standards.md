# Documentation standards

README must let a newly cloned contributor understand the application, capabilities, stack/versions, repository layout, prerequisites, configuration setup, database initialization, backend/frontend commands, API/Swagger address, Docker entry point, and common failures. Commands must match the repository and must have been run or labeled unverified.

When deployment is in scope, `docs/DEPLOY.md` describes actual first deployment, update, verification, logs, restart/stop, backup/restore, failure handling, and rollback in operational order. Do not include generic Docker theory. Keep configuration examples secret-free and paths portable.

At handoff, distinguish verified success, static-only validation, unexecuted validation, and failures. List required user actions instead of silently assuming access, credentials, infrastructure, or external approvals.
