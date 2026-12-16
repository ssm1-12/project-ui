# Deployment: {{PROJECT_NAME}}

## First deployment

1. Install {{SERVER_PREREQUISITES}}.
2. Obtain the release in `{{DEPLOY_DIRECTORY}}`.
3. Create the untracked configuration from `{{EXAMPLE_CONFIG_FILE}}`.
4. Create required persistent data directories: `{{DATA_DIRECTORIES_COMMAND}}`.
5. Run preflight: `{{PREFLIGHT_COMMAND}}`.
6. Deploy: `{{DEPLOY_COMMAND}}`.
7. Verify: `{{VERIFY_COMMAND}}`.

Access: frontend {{FRONTEND_URL}}; API/Swagger {{SWAGGER_URL}}.

## Update

1. Confirm repository/release state: `{{UPDATE_PRECHECK_COMMAND}}`.
2. Back up as required: `{{BACKUP_COMMAND}}`.
3. Update and validate: `{{UPDATE_COMMAND}}` then `{{VERIFY_COMMAND}}`.

## Operations

- Logs: `{{LOGS_COMMAND}}`
- Restart/stop: `{{RESTART_STOP_COMMAND}}`
- Restore: `{{RESTORE_COMMAND}}`
- Rollback: {{ROLLBACK_GUIDANCE}}

Only claim external reachability and third-party authentication after testing them from an appropriate environment.
