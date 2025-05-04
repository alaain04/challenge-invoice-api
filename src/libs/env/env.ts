import { z as zod } from 'zod';

export enum Environment {
  DEV = 'development',
  TEST = 'test',
  STAGING = 'staging',
  PROD = 'production',
}

const logLevels = [
  'log',
  'error',
  'warn',
  'debug',
  'verbose',
  'fatal',
] as const;

// Redefined because otherwise we will be tying this lib to NestJS
export type LogLevel = (typeof logLevels)[number];

const env = zod
  .object({
    NODE_ENV: zod.nativeEnum(Environment).default(Environment.DEV),
    LOG_LEVEL: zod.enum(logLevels).default('debug'),
  })
  .parse(process.env);

export const getLogLevel = (): LogLevel => env.LOG_LEVEL;

export const getEnvironment = (): Environment => env.NODE_ENV;
