// tests/unit/auth-config.test.js

// Don't let cognito.js download real JWKS from AWS when it's loaded
jest.mock('aws-jwt-verify', () => ({
  CognitoJwtVerifier: {
    create: () => ({ hydrate: () => Promise.resolve() }),
  },
}));

describe('src/auth config', () => {
  let originalEnv;

  beforeEach(() => {
    // Save a copy of the env, and make sure src/auth is loaded fresh each time
    originalEnv = { ...process.env };
    jest.resetModules();
    delete process.env.AWS_COGNITO_POOL_ID;
    delete process.env.AWS_COGNITO_CLIENT_ID;
    delete process.env.HTPASSWD_FILE;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('throws if both Cognito and Basic Auth are configured', () => {
    process.env.AWS_COGNITO_POOL_ID = 'us-east-1_testpool';
    process.env.AWS_COGNITO_CLIENT_ID = 'testclient';
    process.env.HTPASSWD_FILE = 'tests/.htpasswd';
    expect(() => require('../../src/auth')).toThrow();
  });

  test('throws if no auth is configured', () => {
    expect(() => require('../../src/auth')).toThrow();
  });

  test('uses Cognito when only the 2 Cognito vars are set', () => {
    process.env.AWS_COGNITO_POOL_ID = 'us-east-1_testpool';
    process.env.AWS_COGNITO_CLIENT_ID = 'testclient';
    expect(() => require('../../src/auth')).not.toThrow();
  });
});
