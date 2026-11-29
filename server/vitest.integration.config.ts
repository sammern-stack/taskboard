process.loadEnvFile('.env.test')

import { defineConfig } from 'vitest/config'

const testMongoUri = process.env.TEST_MONGODB_URIg

if (!testMongoUri) {
  throw new Error('TEST_MONGODB_URI is required for integration tests')
}

if (!new URL(testMongoUri).pathname.endsWith('_test')) {
  throw new Error('TEST_MONGODB_URI database name must end with _test')
}

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.integration.test.ts'],
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      PORT: '4000',
      MONGODB_URI: testMongoUri,
      JWT_SECRET: 'test-secret-at-least-32-characters-long',
      LOG_LEVEL: 'silent'
    }
  }
})
