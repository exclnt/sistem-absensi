const isDev = process.env.NODE_ENV !== 'production';

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

export const logger = {
  log: (...args: unknown[]) => {
    if (isDev) console.log(`${colors.cyan} [LOG]:${colors.reset}`, ...args);
  },

  error: (...args: unknown[]) => {
    if (isDev) console.error(`${colors.red} [ERROR]:${colors.reset}`, ...args);
  },

  warn: (...args: unknown[]) => {
    if (isDev) console.warn(`${colors.yellow} [WARN]:${colors.reset}`, ...args);
  },

  info: (...args: unknown[]) => {
    if (isDev) console.info(`${colors.green} [INFO]:${colors.reset}`, ...args);
  },
};
