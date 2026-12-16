# {{PROJECT_NAME}}

## Overview

{{PROJECT_DESCRIPTION}}

## Stack and layout

- Backend: {{BACKEND_STACK}}
- Frontend: {{FRONTEND_STACK}}
- Database: {{DATABASE}}

```text
{{DIRECTORY_TREE}}
```

## Local development

Prerequisites: {{PREREQUISITES}}

1. Copy `{{EXAMPLE_CONFIG_FILE}}` to `{{LOCAL_CONFIG_FILE}}` and set local values. Do not commit it.
2. Initialize the database: `{{DATABASE_INIT_COMMAND}}`
3. Start backend: `{{BACKEND_START_COMMAND}}`
4. Start frontend: `{{FRONTEND_START_COMMAND}}`

API base address: {{API_BASE_URL}}\
Swagger/OpenAPI: {{SWAGGER_URL}}

## Checks

- Backend: `{{BACKEND_CHECK_COMMAND}}`
- Frontend: `{{FRONTEND_CHECK_COMMAND}}`
- Docker/deploy: `{{DEPLOY_CHECK_COMMAND}}`

## Docker and troubleshooting

{{DOCKER_ENTRYPOINT}}

{{COMMON_TROUBLESHOOTING}}
