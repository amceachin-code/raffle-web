/**
 * Global test configuration and setup
 *
 * Similar to pytest's conftest.py, this file provides:
 * - Global test fixtures (beforeEach/afterEach hooks)
 * - Custom matchers
 * - Mock implementations
 */

import '@testing-library/jest-dom';

// Mock crypto.randomUUID for deterministic ID generation in tests
let uuidCounter = 0;
const mockRandomUUID = jest.fn(() => {
  uuidCounter++;
  return `test-uuid-${uuidCounter.toString().padStart(4, '0')}`;
});

// Store original crypto
const originalCrypto = global.crypto;

// Setup before all tests
beforeAll(() => {
  // Mock crypto for deterministic UUIDs
  Object.defineProperty(global, 'crypto', {
    value: {
      ...originalCrypto,
      randomUUID: mockRandomUUID,
      getRandomValues: (buffer: Uint8Array) => {
        // Fill with predictable values for testing
        for (let i = 0; i < buffer.length; i++) {
          buffer[i] = (i + 1) % 256;
        }
        return buffer;
      },
    },
    writable: true,
  });
});

// Reset state before each test
beforeEach(() => {
  uuidCounter = 0;
  mockRandomUUID.mockClear();

  // Clear localStorage
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
});

// Cleanup after all tests
afterAll(() => {
  Object.defineProperty(global, 'crypto', {
    value: originalCrypto,
    writable: true,
  });
});

// Custom matcher for BigInt comparison
expect.extend({
  toBeBigInt(received: unknown, expected: bigint) {
    const pass = typeof received === 'bigint' && received === expected;
    if (pass) {
      return {
        message: () => `expected ${received} not to be ${expected}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be ${expected}`,
        pass: false,
      };
    }
  },
});

// Extend Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeBigInt(expected: bigint): R;
    }
  }
}

/**
 * Helper function to reset UUID counter (useful for tests that need specific IDs)
 */
export function resetUuidCounter(): void {
  uuidCounter = 0;
}

/**
 * Helper function to get current UUID counter (for assertions)
 */
export function getUuidCounter(): number {
  return uuidCounter;
}
