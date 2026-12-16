# Security and configuration

Commit an example configuration such as `settings.example.toml`; ignore the populated local file such as `settings.toml`, `.env`, and runtime secret mounts. Describe required keys, formats, and safe defaults without putting real values in documentation, logs, Docker build context, or images.

Validate configuration at startup with actionable errors that do not disclose values. Separate development, test, and production settings. Enforce least privilege for database users and service credentials. Configure CORS from explicit allowed origins rather than wildcards when credentials or non-public APIs are involved.

Treat authentication, authorization, uploads, redirects, external callbacks, rate limits, and sensitive-data logging as task-specific risk areas. Implement protections when the feature needs them; do not fabricate a security claim that was not tested. For third-party reachability, prefer a low-cost read-only probe and distinguish DNS/TCP reachability from authenticated API success.
