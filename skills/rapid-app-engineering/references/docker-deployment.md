# Docker and deployment

Use official or otherwise trusted, version-pinned base images. Do not claim a registry or mainland-China mirror is usable without checking the exact image/tag from the target environment; retain an official-source fallback. Prefer multi-stage builds, `.dockerignore`, non-root runtime users where compatible, and no `latest` tags. Never bake settings files or real secrets into images.

Use `compose.yaml` only for services actually required: normally frontend, backend, and optionally a database. Define explicit environment inputs, persistent data volumes, networks, restart policy, dependency conditions, and health checks. A running container alone is not proof that the service is ready.

When deployment artifacts are requested, create project-level `deploy/preflight.sh`, `deploy/deploy.sh`, `deploy/update.sh`, and `deploy/verify.sh`; provide PowerShell counterparts only when Windows operation is required. Scripts must show numbered stages, fail fast, return nonzero on failure, avoid printing secrets, and never remove database volumes as part of ordinary deployment/update. Preflight checks real configuration, local prerequisites, port availability, Compose syntax, disk capacity, and only safely testable dependencies. Explain checks that cannot prove public reachability or authenticated third-party access.

`update.sh` must detect server-side uncommitted Git changes before pull-based updates, build and migrate deliberately, verify readiness, and give feasible rollback steps. Do not promise automatic migration rollback unless it is genuinely supported.
