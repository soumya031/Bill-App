import assert from 'node:assert/strict';
import test from 'node:test';

import { loadConfig } from '../src/config.js';

test('development config keeps the local JWT fallback', () => {
  const config = loadConfig({ NODE_ENV: 'development' });

  assert.equal(config.jwtSecret, 'dev-secret-change-me');
  assert.equal(config.port, 4000);
});

test('production config rejects missing, short, and development JWT secrets', () => {
  for (const jwtSecret of [undefined, 'too-short', 'dev-secret-change-me']) {
    assert.throws(
      () => loadConfig({ NODE_ENV: 'production', JWT_SECRET: jwtSecret }),
      /JWT_SECRET must be at least 32 characters in production/,
    );
  }
});

test('production config accepts a sufficiently long JWT secret', () => {
  const jwtSecret = 'a'.repeat(32);

  assert.equal(loadConfig({ NODE_ENV: 'production', JWT_SECRET: jwtSecret }).jwtSecret, jwtSecret);
});
