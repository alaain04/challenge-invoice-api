import { getLogLevel, LogLevel } from '@libs/env';
import { Global, Module } from '@nestjs/common';
import { z } from 'zod';
import { WinstonLoggerService } from './winston-logger.service';

function httpLogsEnabled(): boolean {
  return process.env.HTTP_LOGS !== 'false';
}

function getLogLevelOverrides(): Record<string, LogLevel> {
  const { LOG_LEVEL_OVERRIDES = [] } = z
    .object({
      LOG_LEVEL_OVERRIDES: z
        .string()
        .optional()
        .transform((value) => value?.split(':')),
    })
    .parse(process.env);

  const overrides = Object.fromEntries(
    LOG_LEVEL_OVERRIDES.map(
      (override) => override.split('=') as [string, LogLevel],
    ),
  );

  return overrides;
}

export const logger = new WinstonLoggerService({
  logLevel: getLogLevel(),
  httpLogs: httpLogsEnabled(),
  logLevelOverrides: getLogLevelOverrides(),
});

@Global()
@Module({
  providers: [
    {
      provide: WinstonLoggerService,
      useValue: logger,
    },
  ],
  exports: [WinstonLoggerService],
})
export class LoggerModule {}
