/**
 * Next.js instrumentation file
 * This runs on server startup and initializes database migrations
 * FAIL-SAFE: If migrations fail, the app will not start
 */
import { logger } from './lib/logger';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { initMigrations } = await import('./lib/migrate');
      await initMigrations();
      logger.log('✅ Database migrations initialized successfully');
      
      // Start token price updater service (runs at configured interval)
      const { startTokenPriceUpdater } = await import('./lib/tokenPriceUpdater');
      startTokenPriceUpdater();
    } catch (error: any) {
      logger.error('\n❌ ============================================');
      logger.error('❌ CRITICAL: Database migration initialization failed');
      logger.error('❌ ============================================');
      logger.error('The application cannot start without successful migrations.');
      logger.error('Error:', error?.message || error);
      logger.error('\nPlease fix the migration errors and restart the application.');
      logger.error('You can use the reset-db script to drop all tables and start fresh.\n');
      // Re-throw to prevent app from starting
      throw error;
    }
  }
}

