// tests/unit/logger.test.js

// Capture the options passed to pino instead of creating a real logger
jest.mock('pino', () => jest.fn(() => ({})));

describe('src/logger', () => {
  let originalEnv;

  beforeEach(() => {
    // Save a copy of the env, and make sure src/logger is loaded fresh each time
    originalEnv = { ...process.env };
    jest.resetModules();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('uses pino-pretty when FRAGMENTS_LOG_LEVEL=debug', () => {
    process.env.FRAGMENTS_LOG_LEVEL = 'debug';
    require('../../src/logger');
    const pino = require('pino');
    expect(pino).toHaveBeenCalledWith({
      level: 'debug',
      transport: { target: 'pino-pretty', options: { colorize: true } },
    });
  });

  test('defaults to info without pino-pretty', () => {
    delete process.env.FRAGMENTS_LOG_LEVEL;
    require('../../src/logger');
    const pino = require('pino');
    expect(pino).toHaveBeenCalledWith({ level: 'info' });
  });
});
