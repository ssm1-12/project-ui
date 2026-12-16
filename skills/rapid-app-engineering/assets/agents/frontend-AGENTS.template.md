# Frontend instructions

## Stack

{{FRONTEND_STACK}}; API base configuration: {{FRONTEND_API_CONFIG}}.

Use a shared API client for base URL, headers/auth, timeout, response normalization, and errors. Keep UI pages, reusable components, and API modules understandable; add state management only when shared state calls for it. Cover loading, empty, validation, and failed-request states. Keep API types and calls synchronized with backend contracts.

Run {{FRONTEND_VALIDATION_COMMANDS}} for touched code when applicable. Do not embed secrets in browser code or claim a backend integration passed without exercising it.

Load each view's required data through appropriately scoped query APIs; after a mutation refresh only affected data or update local state. Support coherent native browser zoom without squashed or inaccessible controls. Check target customer viewport and scaling when known, plus relevant desktop sizes and browser zoom levels; report what was actually verified.
