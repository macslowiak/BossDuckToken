# Database Migrations

This directory contains versioned database migration files that are automatically applied on application startup.

## Migration System

- **Automatic Execution**: Migrations run automatically on server startup via Next.js instrumentation hook
- **Version Control**: Each migration file has a version number (e.g., `001_initial_schema.sql` → v1.0.0)
- **MD5 Checksum**: Tracks file changes to avoid duplicate migrations
- **Idempotent**: Safe to run multiple times - won't duplicate work
- **Ordered Execution**: Migrations are applied in version order

## File Naming Convention

Migration files should follow this naming pattern:
```
{number}_{description}.sql
```

Example:
- `001_initial_schema.sql` → Version 1.0.0
- `002_add_user_table.sql` → Version 2.0.0
- `003_update_indexes.sql` → Version 3.0.0

## Migration File Format

Each migration file should include metadata comments at the top:

```sql
-- Migration: 001_initial_schema
-- Version: 1.0.0
-- Description: Initial database schema with admin_wallets and admin_config tables
-- Created: 2025-01-01

-- Your SQL statements here
CREATE TABLE IF NOT EXISTS ...
```

## Adding New Migrations

1. Create a new SQL file in this directory following the naming convention
2. Add metadata comments (Migration, Version, Description)
3. Write your SQL statements using `IF NOT EXISTS` where possible
4. The migration will be automatically applied on next app startup

## Migration Tracking

Applied migrations are tracked in the `schema_migrations` table:
- `migration_name`: The filename (e.g., `001_initial_schema.sql`)
- `version`: The version number (e.g., `1.0.0`)
- `checksum`: MD5 hash of the migration file content
- `applied_at`: Timestamp when migration was applied

## Important Notes

- **Migrations run ONLY on server startup** - they cannot be triggered from the UI
- Always use `IF NOT EXISTS` in your SQL to make migrations idempotent
- Test migrations in development before deploying to production
- Never modify existing migration files after they've been applied to production

