/**
 * SplitMix64 Pseudo-Random Number Generator
 *
 * This implementation must produce identical results to the Swift version
 * for reproducibility across platforms.
 *
 * Uses BigInt for 64-bit unsigned integer arithmetic.
 */

// 64-bit mask for wrapping arithmetic
const UINT64_MAX = 0xFFFFFFFFFFFFFFFFn;

// SplitMix64 constants
const GOLDEN_GAMMA = 0x9e3779b97f4a7c15n;
const MIX1 = 0xbf58476d1ce4e5b9n;
const MIX2 = 0x94d049bb133111ebn;

/**
 * Wrapping 64-bit addition (simulates Swift's &+ operator)
 */
function add64(a: bigint, b: bigint): bigint {
  return (a + b) & UINT64_MAX;
}

/**
 * Wrapping 64-bit multiplication (simulates Swift's &* operator)
 */
function mul64(a: bigint, b: bigint): bigint {
  return (a * b) & UINT64_MAX;
}

/**
 * SplitMix64 PRNG - Port from Swift implementation
 *
 * The algorithm:
 * 1. Add GOLDEN_GAMMA to state (with wrapping)
 * 2. Apply mixing function:
 *    - XOR with right-shift by 30, multiply by MIX1
 *    - XOR with right-shift by 27, multiply by MIX2
 *    - XOR with right-shift by 31
 */
export class SplitMix64 {
  private state: bigint;

  constructor(seed: bigint) {
    // Ensure seed is treated as unsigned 64-bit
    this.state = seed & UINT64_MAX;
  }

  /**
   * Generate next random 64-bit unsigned integer
   */
  next(): bigint {
    this.state = add64(this.state, GOLDEN_GAMMA);
    let z = this.state;
    z = mul64(z ^ (z >> 30n), MIX1);
    z = mul64(z ^ (z >> 27n), MIX2);
    return z ^ (z >> 31n);
  }

  /**
   * Reset the generator to its initial state with a new seed
   */
  reset(seed: bigint): void {
    this.state = seed & UINT64_MAX;
  }
}

/**
 * SeededRandomGenerator - High-level API for random operations
 *
 * Provides methods matching the Swift SeededRandomGenerator class:
 * - randomInt: Random integer in a range
 * - randomElement: Random element from array
 * - shuffle: In-place Fisher-Yates shuffle
 * - shuffled: Returns shuffled copy
 * - sample: Random sampling without replacement
 */
export class SeededRandomGenerator {
  private generator: SplitMix64;
  public readonly seed: bigint;

  constructor(seed: bigint) {
    this.seed = seed & UINT64_MAX;
    this.generator = new SplitMix64(this.seed);
  }

  /**
   * Reset the generator to reproduce the same sequence
   */
  reset(): void {
    this.generator = new SplitMix64(this.seed);
  }

  /**
   * Generate a random integer in range [min, max)
   *
   * Uses the same algorithm as Swift's Int.random(in:using:)
   * to ensure identical distribution.
   */
  randomInt(min: number, max: number): number {
    if (min >= max) {
      return min;
    }

    const range = BigInt(max - min);
    const random = this.generator.next();

    // Use modulo for uniform distribution
    // This matches Swift's behavior for our use case
    const result = random % range;

    return min + Number(result);
  }

  /**
   * Select a random element from an array
   */
  randomElement<T>(array: T[]): T | undefined {
    if (array.length === 0) {
      return undefined;
    }
    const index = this.randomInt(0, array.length);
    return array[index];
  }

  /**
   * Fisher-Yates shuffle - modifies array in place
   *
   * Iterates from the end to the beginning, swapping each element
   * with a randomly selected element from the unprocessed portion.
   */
  shuffle<T>(array: T[]): void {
    if (array.length <= 1) {
      return;
    }

    for (let i = array.length - 1; i >= 1; i--) {
      const j = this.randomInt(0, i + 1);
      if (i !== j) {
        // Swap elements
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
      }
    }
  }

  /**
   * Return a shuffled copy of the array
   */
  shuffled<T>(array: T[]): T[] {
    const copy = [...array];
    this.shuffle(copy);
    return copy;
  }

  /**
   * Sample n random elements without replacement
   *
   * If n >= array.length, returns a shuffled copy of the entire array.
   */
  sample<T>(array: T[], count: number): T[] {
    if (count <= 0 || array.length === 0) {
      return [];
    }

    const n = Math.min(count, array.length);
    const copy = [...array];
    this.shuffle(copy);
    return copy.slice(0, n);
  }
}

/**
 * Generate a cryptographically random seed for initial raffle setup
 *
 * Uses crypto.getRandomValues for browser compatibility.
 * Falls back to Math.random if crypto API is not available.
 */
export function generateRandomSeed(): bigint {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buffer = new Uint8Array(8);
    crypto.getRandomValues(buffer);
    let seed = 0n;
    for (let i = 0; i < 8; i++) {
      seed = (seed << 8n) | BigInt(buffer[i]);
    }
    return seed;
  }

  // Fallback for environments without crypto API
  const high = BigInt(Math.floor(Math.random() * 0xFFFFFFFF));
  const low = BigInt(Math.floor(Math.random() * 0xFFFFFFFF));
  return (high << 32n) | low;
}

/**
 * Convert a seed to a display string (for reproducibility code)
 */
export function seedToString(seed: bigint): string {
  return seed.toString();
}

/**
 * Parse a seed from a string (from reproducibility code input)
 */
export function parseSeed(str: string): bigint | null {
  try {
    const trimmed = str.trim();
    if (!trimmed) {
      return null;
    }
    const seed = BigInt(trimmed);
    if (seed < 0n) {
      return null;
    }
    return seed & UINT64_MAX;
  } catch {
    return null;
  }
}
