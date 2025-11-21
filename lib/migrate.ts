import { query } from './db';
import { readFileSync, readdirSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
import { logger } from './logger';

const MIGRATIONS_TABLE = 'schema_migrations';
const MIGRATIONS_DIR = join(process.cwd(), 'migrations');

interface MigrationRecord {
  id: number;
  migration_name: string;
  version: string;
  checksum: string;
  applied_at: Date;
}

interface MigrationFile {
  version: string;
  filename: string;
  description: string;
}

/**
 * Calculate MD5 checksum of a file
 */
function calculateChecksum(content: string): string {
  return createHash('md5').update(content).digest('hex');
}

/**
 * Parse version from migration filename (e.g., "001_initial_schema.sql" -> "1.0.0")
 * Or extract from file content if it has a version comment
 */
function parseVersion(filename: string, content: string): string {
  // Try to extract version from file content first
  const versionMatch = content.match(/--\s*Version:\s*([\d.]+)/i);
  if (versionMatch) {
    return versionMatch[1];
  }
  
  // Fallback: extract from filename (001 -> 1.0.0, 002 -> 2.0.0, etc.)
  const numberMatch = filename.match(/^(\d+)_/);
  if (numberMatch) {
    const num = parseInt(numberMatch[1]);
    return `${num}.0.0`;
  }
  
  // Default version
  return '1.0.0';
}

/**
 * Get all migration files from migrations directory
 */
function getMigrationFiles(): MigrationFile[] {
  try {
    const files = readdirSync(MIGRATIONS_DIR)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Sort alphabetically to ensure order
    
    return files.map(filename => {
      const filePath = join(MIGRATIONS_DIR, filename);
      const content = readFileSync(filePath, 'utf-8');
      const version = parseVersion(filename, content);
      
      // Extract description from file content or filename
      const descMatch = content.match(/--\s*Description:\s*(.+)/i);
      const description = descMatch 
        ? descMatch[1].trim() 
        : filename.replace('.sql', '').replace(/^\d+_/, '');
      
      return {
        version,
        filename,
        description,
      };
    });
  } catch (error) {
    logger.warn('Migrations directory not found, skipping migrations');
    return [];
  }
}

/**
 * Initialize migrations table
 */
async function ensureMigrationsTable(): Promise<void> {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id SERIAL PRIMARY KEY,
        migration_name TEXT NOT NULL,
        version TEXT NOT NULL,
        checksum TEXT NOT NULL,
        applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(migration_name, version)
      )
    `);
    
    // Create index for faster lookups
    await query(`
      CREATE INDEX IF NOT EXISTS idx_schema_migrations_name_version 
      ON ${MIGRATIONS_TABLE}(migration_name, version)
    `);
  } catch (error) {
    logger.error('Error creating migrations table:', error);
    throw error;
  }
}

/**
 * Get all applied migrations
 */
async function getAppliedMigrations(): Promise<Map<string, MigrationRecord>> {
  try {
    const result = await query(
      `SELECT * FROM ${MIGRATIONS_TABLE} ORDER BY version, applied_at`
    );
    
    const map = new Map<string, MigrationRecord>();
    for (const migration of result.rows as MigrationRecord[]) {
      const key = `${migration.migration_name}:${migration.version}`;
      map.set(key, migration);
    }
    return map;
  } catch (error) {
    // Table might not exist yet
    return new Map();
  }
}

/**
 * Record that a migration has been applied
 */
async function recordMigration(
  migrationName: string, 
  version: string, 
  checksum: string
): Promise<void> {
  try {
    await query(
      `INSERT INTO ${MIGRATIONS_TABLE} (migration_name, version, checksum) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (migration_name, version) 
       DO UPDATE SET checksum = $3, applied_at = NOW()`,
      [migrationName, version, checksum]
    );
  } catch (error) {
    logger.error('Error recording migration:', error);
    throw error;
  }
}

/**
 * Execute SQL file content
 * Executes statements one by one to handle errors gracefully
 * Handles dollar-quoted strings ($$ ... $$) properly
 */
async function executeSQL(sqlContent: string): Promise<void> {
  // Remove comments but keep dollar-quoted blocks intact
  let cleanedContent = sqlContent;
  
  // Remove single-line comments (-- comments) but preserve dollar-quoted strings
  cleanedContent = cleanedContent.replace(/--[^\n]*/g, '');
  
  // Split by semicolons, but handle dollar-quoted strings
  const statements: string[] = [];
  let currentStatement = '';
  let inDollarQuote = false;
  let dollarTag = '';
  let i = 0;
  
  while (i < cleanedContent.length) {
    const char = cleanedContent[i];
    const nextChar = cleanedContent[i + 1] || '';
    
    // Check for dollar quote start: $tag$ or $$
    if (char === '$' && !inDollarQuote) {
      let tagEnd = i + 1;
      while (tagEnd < cleanedContent.length && cleanedContent[tagEnd] !== '$') {
        tagEnd++;
      }
      if (tagEnd < cleanedContent.length) {
        dollarTag = cleanedContent.substring(i, tagEnd + 1);
        inDollarQuote = true;
        currentStatement += dollarTag;
        i = tagEnd + 1;
        continue;
      }
    }
    
    // Check for dollar quote end
    if (inDollarQuote && cleanedContent.substring(i).startsWith(dollarTag)) {
      currentStatement += dollarTag;
      i += dollarTag.length;
      inDollarQuote = false;
      dollarTag = '';
      continue;
    }
    
    // If we hit a semicolon and we're not in a dollar quote, it's the end of a statement
    if (char === ';' && !inDollarQuote) {
      currentStatement += char;
      const trimmed = currentStatement.trim();
      if (trimmed && trimmed !== ';') {
        statements.push(trimmed);
      }
      currentStatement = '';
      i++;
      continue;
    }
    
    currentStatement += char;
    i++;
  }
  
  // Add any remaining statement
  if (currentStatement.trim() && !currentStatement.trim().match(/^;?\s*$/)) {
    statements.push(currentStatement.trim());
  }

  // Execute each statement
  for (const statement of statements) {
    if (!statement || statement.trim() === ';') continue;
    
    try {
      await query(statement);
    } catch (error: any) {
      // Ignore "already exists" errors for IF NOT EXISTS statements
      if (error.code === '42P07' || // duplicate_table
          error.code === '42710' || // duplicate_object
          error.message?.includes('already exists') ||
          error.message?.includes('duplicate key')) {
        // This is expected for IF NOT EXISTS statements
        continue;
      }
      // Re-throw other errors
      throw error;
    }
  }
}

/**
 * Compare version strings (e.g., "1.0.0" vs "1.0.1")
 */
function compareVersions(a: string, b: string): number {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);
  
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = aParts[i] || 0;
    const bPart = bParts[i] || 0;
    if (aPart < bPart) return -1;
    if (aPart > bPart) return 1;
  }
  return 0;
}

/**
 * Run database migrations
 * This function checks all migration files and applies them in version order
 */
export async function runMigrations(): Promise<void> {
  // Skip migrations during build time or in browser
  if (typeof window !== 'undefined' || process.env.NEXT_PHASE === 'phase-production-build') {
    return;
  }

  try {
    // Ensure migrations table exists
    await ensureMigrationsTable();

    // Get all migration files
    const migrationFiles = getMigrationFiles();
    
    if (migrationFiles.length === 0) {
      logger.warn('⚠️  No migration files found in migrations directory');
      return;
    }

    // Get applied migrations
    const appliedMigrations = await getAppliedMigrations();

    // Sort migrations by version
    migrationFiles.sort((a, b) => compareVersions(a.version, b.version));

    let appliedCount = 0;
    let skippedCount = 0;

    // Process each migration
    for (const migration of migrationFiles) {
      const filePath = join(MIGRATIONS_DIR, migration.filename);
      let migrationContent: string;
      
      try {
        migrationContent = readFileSync(filePath, 'utf-8');
      } catch (error) {
        logger.error(`❌ Failed to read migration file: ${migration.filename}`, error);
        continue;
      }

      // Calculate checksum
      const checksum = calculateChecksum(migrationContent);
      const migrationKey = `${migration.filename}:${migration.version}`;

      // Check if this specific version has been applied
      const appliedMigration = appliedMigrations.get(migrationKey);

      if (appliedMigration) {
        // Migration exists, check if checksum matches
        if (appliedMigration.checksum === checksum) {
          if (process.env.NODE_ENV === 'development') {
            logger.log(`✓ ${migration.filename} (v${migration.version}) - up to date`);
          }
          skippedCount++;
          continue;
        } else {
          // CRITICAL: If checksum changed but migration was already applied, this is a critical error
          // The migration file has been modified after being applied, which could indicate:
          // 1. Unintended file modification
          // 2. Version control conflict
          // 3. Manual database changes that don't match the migration
          // The app MUST NOT start in this state to prevent data inconsistency
          const errorMessage = 
            `\n❌ ============================================\n` +
            `❌ CRITICAL: Migration checksum mismatch detected\n` +
            `❌ ============================================\n` +
            `Migration: ${migration.filename} (v${migration.version})\n` +
            `Old checksum: ${appliedMigration.checksum.substring(0, 8)}...\n` +
            `New checksum: ${checksum.substring(0, 8)}...\n\n` +
            `This migration was already applied with a different checksum.\n` +
            `The migration file has been modified after being applied.\n\n` +
            `⚠️  THE APPLICATION CANNOT START IN THIS STATE.\n\n` +
            `To resolve this issue:\n` +
            `1. If you need to modify the database schema, create a NEW migration file\n` +
            `2. Do NOT modify existing migration files that have already been applied\n` +
            `3. If this is a version control conflict, restore the original migration file\n` +
            `4. If you intentionally modified the migration, you may need to:\n` +
            `   - Create a new migration to fix the schema\n` +
            `   - Or manually update the checksum in schema_migrations table (NOT RECOMMENDED)\n\n`;
          
          logger.error(errorMessage);
          throw new Error(
            `Migration checksum mismatch: ${migration.filename} (v${migration.version})\n` +
            `The application cannot start until this issue is resolved.`
          );
        }
      } else {
        logger.log(`📦 Applying migration: ${migration.filename} (v${migration.version})`);
        logger.log(`   ${migration.description}`);
      }

      // Apply migration
      try {
        await executeSQL(migrationContent);
        await recordMigration(migration.filename, migration.version, checksum);
        logger.log(`✅ ${migration.filename} (v${migration.version}) - applied successfully`);
        appliedCount++;
      } catch (error: any) {
        logger.error(`❌ Failed to apply ${migration.filename} (v${migration.version}):`, error?.message || error);
        logger.error('Full error:', error);
        // FAIL-SAFE: Always throw on migration failure - app should not start
        throw new Error(
          `Migration failed: ${migration.filename} (v${migration.version})\n` +
          `Error: ${error?.message || error}\n` +
          `The application cannot start until migrations are successfully applied.`
        );
      }
    }

    if (appliedCount > 0 || skippedCount > 0) {
      logger.log(`\n📊 Migration summary: ${appliedCount} applied, ${skippedCount} skipped`);
    }
    
    logger.log('✅ All migrations completed successfully');
  } catch (error: any) {
    logger.error('\n❌ ============================================');
    logger.error('❌ DATABASE MIGRATION FAILED - APP WILL NOT START');
    logger.error('❌ ============================================');
    logger.error('Error:', error?.message || error);
    logger.error('\nThe application cannot start until migrations are successfully applied.');
    logger.error('Please fix the migration errors and restart the application.\n');
    // FAIL-SAFE: Always throw on migration failure - app should not start
    throw error;
  }
}

/**
 * Initialize migrations on module load (for server-side)
 * This should ONLY be called from instrumentation.ts on startup
 */
let migrationPromise: Promise<void> | null = null;
let migrationInitialized = false;

export function initMigrations(): Promise<void> {
  // Prevent multiple simultaneous initializations
  if (migrationInitialized && migrationPromise) {
    return migrationPromise;
  }
  
  migrationInitialized = true;
  migrationPromise = runMigrations();
  return migrationPromise;
}
