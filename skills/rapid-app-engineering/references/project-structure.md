# Project structure

Use a layout that makes ownership obvious, not a universal folder tree. A typical full-stack repository has `backend/`, `frontend/`, `docs/`, optional `db/`, optional `deploy/`, `README.md`, `.gitignore`, and a root `AGENTS.md`. New projects using this Skill must also create `backend/AGENTS.md` and `frontend/AGENTS.md` via the supplied templates.

Keep runtime application code, tests, migrations, generated artifacts, and deployment files separate. Do not create placeholder modules for layers that have no responsibility. Document deviations in the README when they affect startup or maintenance.

For a new backend, prefer a simple route/controller -> service -> repository/data-access flow when it clarifies responsibilities. Keep domain models, request/response schemas, configuration, and migrations discoverable. For a new frontend, keep pages, reusable components, API clients, state, and static assets distinct only where they are actually used.

Before calling init complete, create a minimal runnable vertical slice: health endpoint, documented configuration, one representative API contract, a frontend call or an explicit reason why the project has no frontend API call yet, basic test coverage, and real start/build commands.
