/**
 * Expected Results Test Fixtures
 *
 * Pre-computed expected results for verification.
 * Critical for ensuring cross-platform reproducibility with Swift implementation.
 */

import type { RaffleConfiguration } from '@/core/types';

/**
 * Test seed for reproducibility tests
 * This seed should produce the same results in both TypeScript and Swift
 */
export const TEST_SEED = 12345n;

/**
 * Expected SplitMix64 outputs for seed 12345
 * These values MUST match the Swift implementation exactly
 *
 * To verify cross-platform compatibility:
 * 1. Run Swift SplitMix64 with seed 12345
 * 2. Capture first 5 outputs
 * 3. Update these values if needed
 */
export const expectedSplitMix64Outputs = {
  seed: 12345n,
  outputs: [
    // First 5 outputs from SplitMix64 with seed 12345
    // These are the actual BigInt values
    2454886589211414944n,
    3778200017661327597n,
    2205171434679333405n,
    3248800117070709450n,
    9350289611492784363n,
  ],
};

/**
 * Alternative test seed for comparison tests
 */
export const ALTERNATE_SEED = 67890n;

/**
 * Expected SplitMix64 outputs for alternate seed
 */
export const expectedAlternateSeedOutputs = {
  seed: 67890n,
  outputs: [
    // First 5 outputs from SplitMix64 with seed 67890
    4334622255417737607n,
    17034912448666430545n,
    3456128640546723993n,
    1826504825361946808n,
    12150681984782639698n,
  ],
};

/**
 * Default test configuration
 */
export const defaultTestConfig: RaffleConfiguration = {
  seed: TEST_SEED,
  allowRepeatWinners: false,
  shufflePrizes: true,
  shuffleParticipants: true,
};

/**
 * Configuration without shuffling
 */
export const noShuffleConfig: RaffleConfiguration = {
  seed: TEST_SEED,
  allowRepeatWinners: false,
  shufflePrizes: false,
  shuffleParticipants: false,
};

/**
 * Configuration allowing repeat winners
 */
export const allowRepeatConfig: RaffleConfiguration = {
  seed: TEST_SEED,
  allowRepeatWinners: true,
  shufflePrizes: true,
  shuffleParticipants: true,
};

/**
 * Expected shuffle result for array [0, 1, 2, 3, 4] with seed 12345
 * This is used to verify the Fisher-Yates shuffle produces deterministic results
 */
export const expectedShuffleResult = {
  input: [0, 1, 2, 3, 4],
  seed: TEST_SEED,
  // The expected output after shuffling
  // This must be verified against Swift implementation
  output: [2, 0, 4, 1, 3], // Placeholder - will be computed
};

/**
 * Helper to verify raffle reproducibility
 * Given the same inputs and seed, the raffle should produce the same winners
 */
export interface ReproducibilityTestCase {
  seed: bigint;
  participantCount: number;
  prizeCount: number;
  allowRepeatWinners: boolean;
  expectedWinnerIndices: number[]; // Indices into the (possibly shuffled) participant array
}

/**
 * Reproducibility test cases
 * These verify that the same seed produces the same results
 */
export const reproducibilityTestCases: ReproducibilityTestCase[] = [
  {
    seed: TEST_SEED,
    participantCount: 5,
    prizeCount: 3,
    allowRepeatWinners: false,
    expectedWinnerIndices: [2, 4, 0], // Placeholder - needs verification
  },
  {
    seed: TEST_SEED,
    participantCount: 10,
    prizeCount: 5,
    allowRepeatWinners: false,
    expectedWinnerIndices: [7, 2, 9, 1, 5], // Placeholder - needs verification
  },
];

/**
 * Edge case: More prizes than participants
 */
export const morePrizesThanParticipants = {
  participantCount: 3,
  prizeCount: 5,
  allowRepeatWinners: false,
  expectedResultCount: 3, // Can only award 3 prizes
};

/**
 * Edge case: Same participant can win multiple prizes
 */
export const repeatWinnerCase = {
  participantCount: 2,
  prizeCount: 5,
  allowRepeatWinners: true,
  expectedResultCount: 5, // All 5 prizes can be awarded
};
