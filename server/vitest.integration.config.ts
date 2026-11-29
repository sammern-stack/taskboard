/// <reference types="node" />

import process from 'node:process'
import { defineConfig } from 'vitest/config'

process.loadEnvFile('.env.test')

const testMongoUri = process.env.TEST_MONGODB_URI

if (!testMongoUri) {
  throw new Error('TEST_MONGODB_URI is required for integration tests')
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
