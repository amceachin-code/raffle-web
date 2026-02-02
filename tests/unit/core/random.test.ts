/**
 * Tests for SplitMix64 PRNG and SeededRandomGenerator
 *
 * Critical tests for cross-platform reproducibility.
 * These tests verify that the TypeScript implementation produces
 * the same outputs as the Swift implementation.
 */

import {
  SplitMix64,
  SeededRandomGenerator,
  generateRandomSeed,
  seedToString,
  parseSeed,
} from '@/core/random';

import {
  TEST_SEED,
  ALTERNATE_SEED,
  expectedSplitMix64Outputs,
} from '../../fixtures/results';

describe('SplitMix64', () => {
  describe('constructor', () => {
    it('should initialize with seed', () => {
      // Arrange & Act
      const generator = new SplitMix64(TEST_SEED);

      // Assert - generator should produce output
      const output = generator.next();
      expect(typeof output).toBe('bigint');
    });

    it('should handle seed 0', () => {
      // Arrange & Act
      const generator = new SplitMix64(0n);

      // Assert
      const output = generator.next();
      expect(typeof output).toBe('bigint');
      expect(output).not.toBe(0n); // Should produce non-zero output
    });

    it('should handle maximum 64-bit seed', () => {
      // Arrange
      const maxSeed = 0xFFFFFFFFFFFFFFFFn;

      // Act
      const generator = new SplitMix64(maxSeed);
      const output = generator.next();

      // Assert
      expect(typeof output).toBe('bigint');
      expect(output >= 0n).toBe(true);
    });
  });

  describe('next()', () => {
    it('should produce deterministic output for same seed', () => {
      // Arrange
      const generator1 = new SplitMix64(TEST_SEED);
      const generator2 = new SplitMix64(TEST_SEED);

      // Act
      const output1 = generator1.next();
      const output2 = generator2.next();

      // Assert
      expect(output1).toBe(output2);
    });

    it('should produce expected test vector outputs for seed 12345', () => {
      // Arrange
      const generator = new SplitMix64(expectedSplitMix64Outputs.seed);

      // Act & Assert - verify first 5 outputs match expected values
      for (let i = 0; i < expectedSplitMix64Outputs.outputs.length; i++) {
        const output = generator.next();
        expect(output).toBe(expectedSplitMix64Outputs.outputs[i]);
      }
    });

    it('should produce different outputs for different seeds', () => {
      // Arrange
      const generator1 = new SplitMix64(TEST_SEED);
      const generator2 = new SplitMix64(ALTERNATE_SEED);

      // Act
      const output1 = generator1.next();
      const output2 = generator2.next();

      // Assert
      expect(output1).not.toBe(output2);
    });

    it('should produce sequential different values', () => {
      // Arrange
      const generator = new SplitMix64(TEST_SEED);

      // Act
      const outputs = [
        generator.next(),
        generator.next(),
        generator.next(),
        generator.next(),
        generator.next(),
      ];

      // Assert - all outputs should be different
      const uniqueOutputs = new Set(outputs.map((o) => o.toString()));
      expect(uniqueOutputs.size).toBe(5);
    });

    it('should produce outputs within 64-bit range', () => {
      // Arrange
      const generator = new SplitMix64(TEST_SEED);
      const max64 = 0xFFFFFFFFFFFFFFFFn;

      // Act
      const outputs = Array.from({ length: 100 }, () => generator.next());

      // Assert
      for (const output of outputs) {
        expect(output >= 0n).toBe(true);
        expect(output <= max64).toBe(true);
      }
    });
  });

  describe('reset()', () => {
    it('should reproduce same sequence after reset', () => {
      // Arrange
      const generator = new SplitMix64(TEST_SEED);
      const firstSequence = [
        generator.next(),
        generator.next(),
        generator.next(),
      ];

      // Act
      generator.reset(TEST_SEED);
      const secondSequence = [
        generator.next(),
        generator.next(),
        generator.next(),
      ];

      // Assert
      expect(firstSequence).toEqual(secondSequence);
    });

    it('should produce different sequence with different seed after reset', () => {
      // Arrange
      const generator = new SplitMix64(TEST_SEED);
      const firstOutput = generator.next();

      // Act
      generator.reset(ALTERNATE_SEED);
      const secondOutput = generator.next();

      // Assert
      expect(firstOutput).not.toBe(secondOutput);
    });
  });
});

describe('SeededRandomGenerator', () => {
  describe('constructor', () => {
    it('should store seed as readonly property', () => {
      // Arrange & Act
      const generator = new SeededRandomGenerator(TEST_SEED);

      // Assert
      expect(generator.seed).toBe(TEST_SEED);
    });
  });

  describe('randomInt()', () => {
    it('should produce values within range [min, max)', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const min = 0;
      const max = 10;

      // Act
      const values = Array.from({ length: 100 }, () =>
        generator.randomInt(min, max)
      );

      // Assert
      for (const value of values) {
        expect(value).toBeGreaterThanOrEqual(min);
        expect(value).toBeLessThan(max);
      }
    });

    it('should return min when min equals max', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);

      // Act
      const result = generator.randomInt(5, 5);

      // Assert
      expect(result).toBe(5);
    });

    it('should return min when min is greater than max', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);

      // Act
      const result = generator.randomInt(10, 5);

      // Assert
      expect(result).toBe(10);
    });

    it('should produce deterministic results for same seed', () => {
      // Arrange
      const generator1 = new SeededRandomGenerator(TEST_SEED);
      const generator2 = new SeededRandomGenerator(TEST_SEED);

      // Act
      const results1 = Array.from({ length: 10 }, () =>
        generator1.randomInt(0, 100)
      );
      const results2 = Array.from({ length: 10 }, () =>
        generator2.randomInt(0, 100)
      );

      // Assert
      expect(results1).toEqual(results2);
    });

    it('should handle negative ranges', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const min = -10;
      const max = -5;

      // Act
      const values = Array.from({ length: 20 }, () =>
        generator.randomInt(min, max)
      );

      // Assert
      for (const value of values) {
        expect(value).toBeGreaterThanOrEqual(min);
        expect(value).toBeLessThan(max);
      }
    });
  });

  describe('randomElement()', () => {
    it('should return element from array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = ['a', 'b', 'c', 'd', 'e'];

      // Act
      const element = generator.randomElement(array);

      // Assert
      expect(array).toContain(element);
    });

    it('should return undefined for empty array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array: string[] = [];

      // Act
      const element = generator.randomElement(array);

      // Assert
      expect(element).toBeUndefined();
    });

    it('should be deterministic for same seed', () => {
      // Arrange
      const array = [1, 2, 3, 4, 5];
      const generator1 = new SeededRandomGenerator(TEST_SEED);
      const generator2 = new SeededRandomGenerator(TEST_SEED);

      // Act
      const elements1 = Array.from({ length: 10 }, () =>
        generator1.randomElement(array)
      );
      const elements2 = Array.from({ length: 10 }, () =>
        generator2.randomElement(array)
      );

      // Assert
      expect(elements1).toEqual(elements2);
    });

    it('should return the only element for single-element array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = ['only'];

      // Act
      const element = generator.randomElement(array);

      // Assert
      expect(element).toBe('only');
    });
  });

  describe('shuffle()', () => {
    it('should modify array in place', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [1, 2, 3, 4, 5];
      const originalRef = array;

      // Act
      generator.shuffle(array);

      // Assert
      expect(array).toBe(originalRef); // Same reference
    });

    it('should produce deterministic order for same seed', () => {
      // Arrange
      const array1 = [0, 1, 2, 3, 4];
      const array2 = [0, 1, 2, 3, 4];
      const generator1 = new SeededRandomGenerator(TEST_SEED);
      const generator2 = new SeededRandomGenerator(TEST_SEED);

      // Act
      generator1.shuffle(array1);
      generator2.shuffle(array2);

      // Assert
      expect(array1).toEqual(array2);
    });

    it('should contain all original elements after shuffle', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const array = [...original];

      // Act
      generator.shuffle(array);

      // Assert
      expect(array.sort((a, b) => a - b)).toEqual(original);
    });

    it('should not modify empty array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array: number[] = [];

      // Act
      generator.shuffle(array);

      // Assert
      expect(array).toEqual([]);
    });

    it('should not modify single-element array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [42];

      // Act
      generator.shuffle(array);

      // Assert
      expect(array).toEqual([42]);
    });

    it('should produce different order with different seed', () => {
      // Arrange
      const array1 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const array2 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      const generator1 = new SeededRandomGenerator(TEST_SEED);
      const generator2 = new SeededRandomGenerator(ALTERNATE_SEED);

      // Act
      generator1.shuffle(array1);
      generator2.shuffle(array2);

      // Assert
      expect(array1).not.toEqual(array2);
    });
  });

  describe('shuffled()', () => {
    it('should return new array without modifying original', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const original = [1, 2, 3, 4, 5];
      const originalCopy = [...original];

      // Act
      const shuffled = generator.shuffled(original);

      // Assert
      expect(original).toEqual(originalCopy); // Original unchanged
      expect(shuffled).not.toBe(original); // Different reference
    });

    it('should produce deterministic order for same seed', () => {
      // Arrange
      const array = [0, 1, 2, 3, 4];
      const generator1 = new SeededRandomGenerator(TEST_SEED);
      const generator2 = new SeededRandomGenerator(TEST_SEED);

      // Act
      const shuffled1 = generator1.shuffled(array);
      const shuffled2 = generator2.shuffled(array);

      // Assert
      expect(shuffled1).toEqual(shuffled2);
    });
  });

  describe('sample()', () => {
    it('should return n random elements', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

      // Act
      const sample = generator.sample(array, 3);

      // Assert
      expect(sample.length).toBe(3);
      for (const item of sample) {
        expect(array).toContain(item);
      }
    });

    it('should return empty array for count <= 0', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [1, 2, 3, 4, 5];

      // Act & Assert
      expect(generator.sample(array, 0)).toEqual([]);
      expect(generator.sample(array, -1)).toEqual([]);
    });

    it('should return empty array for empty input array', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array: number[] = [];

      // Act
      const sample = generator.sample(array, 5);

      // Assert
      expect(sample).toEqual([]);
    });

    it('should return all elements when count >= array.length', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [1, 2, 3, 4, 5];

      // Act
      const sample = generator.sample(array, 10);

      // Assert
      expect(sample.length).toBe(5);
      expect(sample.sort()).toEqual(array.sort());
    });

    it('should sample without replacement', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

      // Act
      const sample = generator.sample(array, 5);

      // Assert - all elements should be unique
      const uniqueItems = new Set(sample);
      expect(uniqueItems.size).toBe(5);
    });
  });

  describe('reset()', () => {
    it('should reproduce same sequence after reset', () => {
      // Arrange
      const generator = new SeededRandomGenerator(TEST_SEED);

      // Act
      const firstSequence = [
        generator.randomInt(0, 100),
        generator.randomInt(0, 100),
        generator.randomInt(0, 100),
      ];

      generator.reset();

      const secondSequence = [
        generator.randomInt(0, 100),
        generator.randomInt(0, 100),
        generator.randomInt(0, 100),
      ];

      // Assert
      expect(firstSequence).toEqual(secondSequence);
    });
  });
});

describe('generateRandomSeed()', () => {
  it('should return a bigint', () => {
    // Act
    const seed = generateRandomSeed();

    // Assert
    expect(typeof seed).toBe('bigint');
  });

  it('should return a value from crypto.getRandomValues', () => {
    // Note: In our test setup, crypto.getRandomValues is mocked with predictable values
    // This test verifies the function works correctly with the mock

    // Act
    const seed = generateRandomSeed();

    // Assert - with our mock, it should produce a deterministic value
    expect(typeof seed).toBe('bigint');
    expect(seed >= 0n).toBe(true);
  });

  it('should return non-negative value', () => {
    // Act
    const seed = generateRandomSeed();

    // Assert
    expect(seed >= 0n).toBe(true);
  });
});

describe('seedToString()', () => {
  it('should convert bigint to string', () => {
    // Act
    const result = seedToString(TEST_SEED);

    // Assert
    expect(result).toBe('12345');
  });

  it('should handle zero', () => {
    // Act
    const result = seedToString(0n);

    // Assert
    expect(result).toBe('0');
  });

  it('should handle large values', () => {
    // Arrange
    const largeSeed = 0xFFFFFFFFFFFFFFFFn;

    // Act
    const result = seedToString(largeSeed);

    // Assert
    expect(result).toBe('18446744073709551615');
  });
});

describe('parseSeed()', () => {
  it('should parse valid seed string', () => {
    // Act
    const result = parseSeed('12345');

    // Assert
    expect(result).toBe(12345n);
  });

  it('should trim whitespace', () => {
    // Act
    const result = parseSeed('  12345  ');

    // Assert
    expect(result).toBe(12345n);
  });

  it('should return null for empty string', () => {
    // Act & Assert
    expect(parseSeed('')).toBeNull();
    expect(parseSeed('   ')).toBeNull();
  });

  it('should return null for non-numeric string', () => {
    // Act & Assert
    expect(parseSeed('abc')).toBeNull();
    expect(parseSeed('12a34')).toBeNull();
    expect(parseSeed('1.5')).toBeNull();
  });

  it('should return null for negative numbers', () => {
    // Act
    const result = parseSeed('-12345');

    // Assert
    expect(result).toBeNull();
  });

  it('should mask large values to 64-bit', () => {
    // Arrange
    const veryLarge = '99999999999999999999999999999999'; // Much larger than 64-bit

    // Act
    const result = parseSeed(veryLarge);

    // Assert
    expect(result).not.toBeNull();
    expect(result! <= 0xFFFFFFFFFFFFFFFFn).toBe(true);
  });

  it('should handle zero', () => {
    // Act
    const result = parseSeed('0');

    // Assert
    expect(result).toBe(0n);
  });
});

describe('Cross-platform reproducibility', () => {
  it('should produce expected sequence for test seed 12345', () => {
    // This is the CRITICAL test for Swift compatibility
    // Arrange
    const generator = new SplitMix64(12345n);

    // Act
    const outputs: bigint[] = [];
    for (let i = 0; i < 5; i++) {
      outputs.push(generator.next());
    }

    // Assert - verify all outputs match expected values
    expect(outputs).toEqual(expectedSplitMix64Outputs.outputs);
  });

  it('should produce same shuffle results for same seed and data', () => {
    // Arrange
    const testData = ['A', 'B', 'C', 'D', 'E'];
    const generator = new SeededRandomGenerator(TEST_SEED);

    // Act
    const shuffled = generator.shuffled(testData);

    // Assert - verify the shuffle is deterministic
    // Reset and shuffle again
    generator.reset();
    const shuffled2 = generator.shuffled(testData);
    expect(shuffled).toEqual(shuffled2);
  });
});
