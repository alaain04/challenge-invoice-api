import { createLogger } from 'winston';
import { WinstonLoggerService } from './winston-logger.service';

jest.mock('winston', () => ({
  createLogger: jest.fn(),
  format: {
    timestamp: jest.fn().mockReturnValue({}),
    ms: jest.fn().mockReturnValue({}),
    combine: jest.fn().mockReturnValue({}),
    printf: jest.fn().mockReturnValue({}),
    colorize: jest.fn().mockReturnValue({}),
    align: jest.fn().mockReturnValue({}),
    splat: jest.fn().mockReturnValue({}),
    json: jest.fn().mockReturnValue({}),
    simple: jest.fn().mockReturnValue({})
  },
  transports: {
    Console: jest.fn().mockReturnValue({})
  },
  config: {
    npm: {
      levels: {
        error: 0,
        warn: 1,
        info: 2,
        http: 3,
        verbose: 4,
        debug: 5,
        silly: 6
      }
    }
  }
}));

// Also mock nest-winston utilities if you're using them
jest.mock('nest-winston', () => ({
  utilities: {
    format: {
      nestLike: jest.fn().mockReturnValue({})
    }
  }
}));

describe('WinstonLoggerService', () => {
  let loggerService: WinstonLoggerService;
  let mockLogger: jest.Mocked<any>;

  beforeEach(() => {
    mockLogger = {
      error: jest.fn(),
      warn: jest.fn(),
      info: jest.fn(),
      debug: jest.fn(),
      http: jest.fn(),
      silent: false,
    };

    (createLogger as jest.Mock).mockReturnValue(mockLogger);

    loggerService = new WinstonLoggerService({
      logLevel: 'debug',
      httpLogs: true,
      logLevelOverrides: {
        'TestContext': 'error',
      },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('logging methods', () => {
    it('should log debug messages', () => {
      const message = 'debug message';
      const context = 'TestContext';
      const meta = { additional: 'info' };

      loggerService.debug(message, meta, context);

      expect(mockLogger.debug).toHaveBeenCalledWith(message, {
        context,
        additional: 'info',
      });
    });

    it('should log info messages', () => {
      const message = 'info message';
      const context = 'TestContext';

      loggerService.log(message, context);

      expect(mockLogger.info).toHaveBeenCalledWith(message, { context });
    });

    it('should log warning messages', () => {
      const message = 'warning message';
      const context = 'TestContext';

      loggerService.warn(message, context);

      expect(mockLogger.warn).toHaveBeenCalledWith(message, { context });
    });

    it('should log error messages with Error object', () => {
      const error = new Error('test error');
      const context = 'TestContext';
      const consoleSpy = jest.spyOn(console, 'error');

      loggerService.error(error, undefined, context);

      expect(mockLogger.error).toHaveBeenCalledWith('test error', {
        context,
      });
      expect(consoleSpy).toHaveBeenCalledWith(error);
    });

    it('should log error messages with string', () => {
      const message = 'error message';
      const trace = 'error trace';
      const context = 'TestContext';
      const consoleSpy = jest.spyOn(console, 'error');

      loggerService.error(message, trace, context);

      expect(mockLogger.error).toHaveBeenCalledWith(message, { context });
      expect(consoleSpy).toHaveBeenCalledWith(`${trace}\n`);
    });

    it('should log http messages when enabled', () => {
      const message = 'http message';

      loggerService.http(message);

      expect(mockLogger.http).toHaveBeenCalledWith(message);
    });
  });

  describe('context handling', () => {
    it('should use override logger for specific context', () => {
      const message = 'test message';
      const context = 'TestContext';

      loggerService.log(message, context);

      expect(mockLogger.info).toHaveBeenCalledWith(message, { context });
    });

    it('should use default logger when context not found', () => {
      const message = 'test message';
      const context = 'UnknownContext';

      loggerService.log(message, context);

      expect(mockLogger.info).toHaveBeenCalledWith(message, { context });
    });
  });

  describe('log level mapping', () => {
    it('should map "log" to "info" level', () => {
      new WinstonLoggerService({
        logLevel: 'log',
        httpLogs: false,
        logLevelOverrides: {},
      });

      expect(createLogger).toHaveBeenCalledWith(
        expect.objectContaining({ level: 'info' })
      );
    });

    it('should map "fatal" to "error" level', () => {
      new WinstonLoggerService({
        logLevel: 'fatal',
        httpLogs: false,
        logLevelOverrides: {},
      });

      expect(createLogger).toHaveBeenCalledWith(
        expect.objectContaining({ level: 'error' })
      );
    });
  });

  describe('silent mode', () => {
    it('should not log to console when logger is silent', () => {
      mockLogger.silent = true;
      const consoleSpy = jest.spyOn(console, 'error');
      const error = new Error('test error');

      loggerService.error(error);

      expect(mockLogger.error).toHaveBeenCalled();
      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });
});