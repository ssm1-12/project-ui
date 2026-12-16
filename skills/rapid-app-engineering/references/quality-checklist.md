# Quality checklist

## Scoped change

- Read applicable AGENTS instructions and existing conventions.
- Check validation, errors, API callers, tests, configuration, and docs touched by the change.
- Run syntax/type/lint/tests/build only at a proportionate scope.
- For an integration change, test a real request path where dependencies are available.

## New project

- Confirm root, backend, and frontend AGENTS files exist and match the selected stack.
- Start backend; check health and Swagger/OpenAPI where applicable.
- Start/build frontend; exercise at least one representative API path.
- Run base backend tests, frontend build, migrations/initialization where safely possible, and Compose syntax validation when deployment exists.
- Confirm ignored real settings, secret-free examples, valid docs commands, and no reliance on claimed-but-unchecked infrastructure.

## Audit priorities

- P0: exposed secrets, destructive data risk, remotely exploitable control failure.
- P1: broken deployment/startup path, migration/data integrity risk, missing authorization on protected action.
- P2: reliability, maintainability, contract, test, or documentation gap.
- P3: bounded cleanup or consistency improvement.
