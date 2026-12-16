# Database standards

Model only current business needs. Use clear names, a primary key, necessary uniqueness constraints, suitable data types, non-null/default rules where warranted, and table/column comments or an equivalent data dictionary. Add indexes for primary keys, required uniqueness, and evidenced query paths—not every filterable column.

Track schema changes in ordered, reviewable migrations. Use Flyway or a comparable Java tool, Alembic or a comparable Python tool, or the ecosystem equivalent. Never use destructive create/drop behavior as normal production initialization. Flag data loss, lock risk, irreversible migrations, and manual rollback needs before execution.

Keep development seed data separate under `db/seed` (or a documented equivalent), representative, repeatable where possible, and excluded from default production deployment. Never include real credentials, personal data, or production exports. Optimize queries only after observing actual SQL, workload, or execution plans.
