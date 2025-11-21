/**
 * Logger utility with timestamps
 * Wraps console methods to automatically add timestamps to all log messages
 */

function getTimestamp(): string {
  const now = new Date();
  return now.toISOString();
}

function formatMessage(level: string, ...args: any[]): any[] {
  const timestamp = getTimestamp();
  return [`[${timestamp}] [${level}]`, ...args];
}

export const logger = {
  log: (...args: any[]) => {
    console.log(...formatMessage('LOG', ...args));
  },
  
  info: (...args: any[]) => {
    console.info(...formatMessage('INFO', ...args));
  },
  
  warn: (...args: any[]) => {
    console.warn(...formatMessage('WARN', ...args));
  },
  
  error: (...args: any[]) => {
    console.error(...formatMessage('ERROR', ...args));
  },
  
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(...formatMessage('DEBUG', ...args));
    }
  },
};

