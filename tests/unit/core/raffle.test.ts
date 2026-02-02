/**
 * Tests for Raffle Draw Logic
 *
 * Tests the core raffle functionality including prize expansion,
 * winner drawing, and raffle execution.
 */

import {
  expandPrizes,
  getTotalPrizeCount,
  drawNext,
  prepareRaffle,
  runRaffle,
  RaffleRunner,
  validateRaffleSetup,
} from '@/core/raffle';
import { SeededRandomGenerator } from '@/core/random';
import type { Participant, Prize, RaffleConfiguration, ExpandedPrize } from '@/core/types';

import {
  standardParticipants,
  minimalParticipants,
  emptyParticipants,
  createParticipants,
} from '../../fixtures/participants';
import {
  standardPrizes,
  singlePrize,
  emptyPrizes,
  createPrizes,
} from '../../fixtures/prizes';
import {
  TEST_SEED,
  defaultTestConfig,
  noShuffleConfig,
  allowRepeatConfig,
} from '../../fixtures/results';

describe('expandPrizes', () => {
  it('should expand prize with quantity 1 to single entry', () => {
    // Arrange
    const prizes: Prize[] = [{ id: 'p1', name: 'Grand Prize', quantity: 1 }];

    // Act
    const expanded = expandPrizes(prizes);

    // Assert
    expect(expanded).toHaveLength(1);
    expect(expanded[0].prize.name).toBe('Grand Prize');
    expect(expanded[0].instanceNumber).toBe(1);
  });

  it('should expand prize with quantity > 1 to multiple entries', () => {
    // Arrange
    const prizes: Prize[] = [{ id: 'p1', name: 'AirPods', quantity: 3 }];

    // Act
    const expanded = expandPrizes(prizes);

    // Assert
    expect(expanded).toHaveLength(3);
    expect(expanded[0].instanceNumber).toBe(1);
    expect(expanded[1].instanceNumber).toBe(2);
    expect(expanded[2].instanceNumber).toBe(3);
    // All should reference the same prize
    expect(expanded.every((e) => e.prize.name === 'AirPods')).toBe(true);
  });

  it('should expand multiple prizes correctly', () => {
    // Arrange - standardPrizes: iPad(1) + AirPods(3) + GiftCard(5) = 9

    // Act
    const expanded = expandPrizes(standardPrizes);

    // Assert
    expect(expanded).toHaveLength(9);

    // Check iPad (1 instance)
    const ipads = expanded.filter((e) => e.prize.name === 'iPad Pro');
    expect(ipads).toHaveLength(1);
    expect(ipads[0].instanceNumber).toBe(1);

    // Check AirPods (3 instances)
    const airpods = expanded.filter((e) => e.prize.name === 'AirPods');
    expect(airpods).toHaveLength(3);
    expect(airpods.map((a) => a.instanceNumber).sort()).toEqual([1, 2, 3]);

    // Check Gift Cards (5 instances)
    const giftCards = expanded.filter((e) => e.prize.name === 'Gift Card $50');
    expect(giftCards).toHaveLength(5);
  });

  it('should return empty array for empty prizes', () => {
    // Act
    const expanded = expandPrizes(emptyPrizes);

    // Assert
    expect(expanded).toEqual([]);
  });

  it('should assign unique IDs to each expanded prize', () => {
    // Arrange
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];

    // Act
    const expanded = expandPrizes(prizes);

    // Assert
    const ids = expanded.map((e) => e.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(5);
  });
});

describe('getTotalPrizeCount', () => {
  it('should return 0 for empty prizes', () => {
    // Act
    const count = getTotalPrizeCount(emptyPrizes);

    // Assert
    expect(count).toBe(0);
  });

  it('should return quantity for single prize', () => {
    // Act
    const count = getTotalPrizeCount([singlePrize]);

    // Assert
    expect(count).toBe(1);
  });

  it('should sum quantities for multiple prizes', () => {
    // Arrange - standardPrizes: 1 + 3 + 5 = 9

    // Act
    const count = getTotalPrizeCount(standardPrizes);

    // Assert
    expect(count).toBe(9);
  });
});

describe('prepareRaffle', () => {
  it('should create a seeded random generator', () => {
    // Act
    const { generator } = prepareRaffle(
      standardParticipants,
      standardPrizes,
      defaultTestConfig
    );

    // Assert
    expect(generator).toBeInstanceOf(SeededRandomGenerator);
    expect(generator.seed).toBe(TEST_SEED);
  });

  it('should expand prizes', () => {
    // Act
    const { expandedPrizes } = prepareRaffle(
      standardParticipants,
      standardPrizes,
      defaultTestConfig
    );

    // Assert
    expect(expandedPrizes).toHaveLength(9);
  });

  it('should shuffle prizes when shufflePrizes is true', () => {
    // Arrange
    const config: RaffleConfiguration = {
      ...noShuffleConfig,
      shufflePrizes: true,
    };
    // Use the same prizes for both calls
    const manyPrizes = createPrizes(10);

    // Act
    const result1 = prepareRaffle(standardParticipants, manyPrizes, config);
    const result2 = prepareRaffle(standardParticipants, manyPrizes, config);

    // Assert - same seed should produce same shuffle order (comparing prize names, not IDs)
    expect(result1.expandedPrizes.map((p) => p.prize.name)).toEqual(
      result2.expandedPrizes.map((p) => p.prize.name)
    );
  });

  it('should not shuffle prizes when shufflePrizes is false', () => {
    // Arrange
    const prizes = createPrizes(5);
    const originalOrder = expandPrizes(prizes).map((p) => p.prize.name);

    // Act
    const { expandedPrizes } = prepareRaffle(
      standardParticipants,
      prizes,
      noShuffleConfig
    );

    // Assert - order should be preserved
    expect(expandedPrizes.map((p) => p.prize.name)).toEqual(originalOrder);
  });

  it('should shuffle participants when shuffleParticipants is true', () => {
    // Arrange
    const participants = createParticipants(10);
    const config: RaffleConfiguration = {
      ...noShuffleConfig,
      shuffleParticipants: true,
    };

    // Act
    const result1 = prepareRaffle(participants, standardPrizes, config);
    const result2 = prepareRaffle(participants, standardPrizes, config);

    // Assert - same seed should produce same shuffle
    expect(result1.remainingParticipants.map((p) => p.id)).toEqual(
      result2.remainingParticipants.map((p) => p.id)
    );
  });

  it('should not shuffle participants when shuffleParticipants is false', () => {
    // Arrange
    const originalOrder = standardParticipants.map((p) => p.id);

    // Act
    const { remainingParticipants } = prepareRaffle(
      standardParticipants,
      standardPrizes,
      noShuffleConfig
    );

    // Assert
    expect(remainingParticipants.map((p) => p.id)).toEqual(originalOrder);
  });
});

describe('runRaffle', () => {
  it('should return empty array when no participants', () => {
    // Act
    const results = runRaffle(emptyParticipants, standardPrizes, defaultTestConfig);

    // Assert
    expect(results).toEqual([]);
  });

  it('should return empty array when no prizes', () => {
    // Act
    const results = runRaffle(standardParticipants, emptyPrizes, defaultTestConfig);

    // Assert
    expect(results).toEqual([]);
  });

  it('should return results with correct structure', () => {
    // Act
    const results = runRaffle(
      standardParticipants,
      [singlePrize],
      defaultTestConfig
    );

    // Assert
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      prizeName: 'Grand Prize',
      prizeInstanceNumber: 1,
      drawOrder: 1,
    });
    expect(results[0].winner).toBeDefined();
    expect(results[0].timestamp).toBeInstanceOf(Date);
  });

  it('should produce reproducible results with same seed', () => {
    // Act
    const results1 = runRaffle(
      standardParticipants,
      standardPrizes,
      defaultTestConfig
    );
    const results2 = runRaffle(
      standardParticipants,
      standardPrizes,
      defaultTestConfig
    );

    // Assert
    expect(results1.map((r) => r.winner.name)).toEqual(
      results2.map((r) => r.winner.name)
    );
  });

  it('should remove winners when allowRepeatWinners is false', () => {
    // Arrange
    const participants = createParticipants(5);
    const prizes = createPrizes(5);
    const config: RaffleConfiguration = {
      ...defaultTestConfig,
      allowRepeatWinners: false,
    };

    // Act
    const results = runRaffle(participants, prizes, config);

    // Assert - all winners should be different
    const winnerIds = results.map((r) => r.winner.id);
    const uniqueWinners = new Set(winnerIds);
    expect(uniqueWinners.size).toBe(5);
  });

  it('should allow same participant to win multiple prizes when allowRepeatWinners is true', () => {
    // Arrange - 2 participants, 5 prizes
    const participants = createParticipants(2);
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];
    const config: RaffleConfiguration = {
      ...defaultTestConfig,
      allowRepeatWinners: true,
    };

    // Act
    const results = runRaffle(participants, prizes, config);

    // Assert - should have 5 results, some winners will repeat
    expect(results).toHaveLength(5);
    const winnerIds = results.map((r) => r.winner.id);
    const uniqueWinners = new Set(winnerIds);
    expect(uniqueWinners.size).toBeLessThanOrEqual(2);
  });

  it('should stop drawing when no participants left', () => {
    // Arrange - 3 participants, 5 prizes, no repeat winners
    const participants = createParticipants(3);
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];
    const config: RaffleConfiguration = {
      ...defaultTestConfig,
      allowRepeatWinners: false,
    };

    // Act
    const results = runRaffle(participants, prizes, config);

    // Assert - can only draw 3 winners
    expect(results).toHaveLength(3);
  });

  it('should assign correct draw order', () => {
    // Arrange
    const participants = createParticipants(10);
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];

    // Act
    const results = runRaffle(participants, prizes, defaultTestConfig);

    // Assert
    expect(results.map((r) => r.drawOrder)).toEqual([1, 2, 3, 4, 5]);
  });

  it('should handle prizes with different quantities', () => {
    // Arrange - standardPrizes has 1 + 3 + 5 = 9 prizes total
    const participants = createParticipants(20);

    // Act
    const results = runRaffle(participants, standardPrizes, defaultTestConfig);

    // Assert
    expect(results).toHaveLength(9);

    // Check instance numbers
    const ipadResults = results.filter((r) => r.prizeName === 'iPad Pro');
    expect(ipadResults).toHaveLength(1);
    expect(ipadResults[0].prizeInstanceNumber).toBe(1);

    const airpodsResults = results.filter((r) => r.prizeName === 'AirPods');
    expect(airpodsResults).toHaveLength(3);
  });
});

describe('RaffleRunner', () => {
  describe('constructor', () => {
    it('should initialize with correct state', () => {
      // Act
      const runner = new RaffleRunner(
        standardParticipants,
        standardPrizes,
        defaultTestConfig
      );

      // Assert
      expect(runner.hasNext()).toBe(true);
      expect(runner.getProgress()).toEqual({ current: 0, total: 9 });
      expect(runner.getRemainingParticipantsCount()).toBe(5);
      expect(runner.getResults()).toEqual([]);
    });
  });

  describe('hasNext()', () => {
    it('should return true when prizes remain', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        standardPrizes,
        defaultTestConfig
      );

      // Assert
      expect(runner.hasNext()).toBe(true);
    });

    it('should return false when no prizes remain', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 1 }];
      const runner = new RaffleRunner(participants, prizes, defaultTestConfig);

      // Act
      runner.drawNext();

      // Assert
      expect(runner.hasNext()).toBe(false);
    });

    it('should return false when no participants remain', () => {
      // Arrange - 2 participants, 5 prizes, no repeat winners
      const participants = createParticipants(2);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];
      const config: RaffleConfiguration = {
        ...defaultTestConfig,
        allowRepeatWinners: false,
      };
      const runner = new RaffleRunner(participants, prizes, config);

      // Act - draw all participants
      runner.drawNext();
      runner.drawNext();

      // Assert
      expect(runner.hasNext()).toBe(false);
    });
  });

  describe('getCurrentPrize()', () => {
    it('should return current prize', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        noShuffleConfig
      );

      // Act
      const currentPrize = runner.getCurrentPrize();

      // Assert
      expect(currentPrize?.prize.name).toBe('Grand Prize');
    });

    it('should return null when all prizes drawn', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );

      // Act
      runner.drawNext();
      const currentPrize = runner.getCurrentPrize();

      // Assert
      expect(currentPrize).toBeNull();
    });
  });

  describe('drawNext()', () => {
    it('should return raffle result', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );

      // Act
      const result = runner.drawNext();

      // Assert
      expect(result).not.toBeNull();
      expect(result?.prizeName).toBe('Grand Prize');
      expect(standardParticipants.some((p) => p.id === result?.winner.id)).toBe(
        true
      );
    });

    it('should remove winner when allowRepeatWinners is false', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 2 }];
      const config: RaffleConfiguration = {
        ...defaultTestConfig,
        allowRepeatWinners: false,
      };
      const runner = new RaffleRunner(participants, prizes, config);

      // Act
      const result1 = runner.drawNext();
      const remainingAfterFirst = runner.getRemainingParticipantsCount();

      // Assert
      expect(remainingAfterFirst).toBe(4);
    });

    it('should keep winner when allowRepeatWinners is true', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 2 }];
      const runner = new RaffleRunner(participants, prizes, allowRepeatConfig);

      // Act
      runner.drawNext();
      const remainingAfterFirst = runner.getRemainingParticipantsCount();

      // Assert
      expect(remainingAfterFirst).toBe(5);
    });

    it('should return null when no more prizes', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );

      // Act
      runner.drawNext(); // Draw the only prize
      const result = runner.drawNext();

      // Assert
      expect(result).toBeNull();
    });

    it('should increment draw order', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 3 }];
      const runner = new RaffleRunner(participants, prizes, defaultTestConfig);

      // Act
      const results = [runner.drawNext(), runner.drawNext(), runner.drawNext()];

      // Assert
      expect(results.map((r) => r?.drawOrder)).toEqual([1, 2, 3]);
    });
  });

  describe('getResults()', () => {
    it('should return copy of results array', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );
      runner.drawNext();

      // Act
      const results1 = runner.getResults();
      const results2 = runner.getResults();

      // Assert
      expect(results1).not.toBe(results2); // Different references
      expect(results1).toEqual(results2); // Same content
    });

    it('should accumulate results', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 3 }];
      const runner = new RaffleRunner(participants, prizes, defaultTestConfig);

      // Act & Assert
      runner.drawNext();
      expect(runner.getResults()).toHaveLength(1);

      runner.drawNext();
      expect(runner.getResults()).toHaveLength(2);

      runner.drawNext();
      expect(runner.getResults()).toHaveLength(3);
    });
  });

  describe('isComplete()', () => {
    it('should return false initially', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );

      // Assert
      expect(runner.isComplete()).toBe(false);
    });

    it('should return true when all prizes drawn', () => {
      // Arrange
      const runner = new RaffleRunner(
        standardParticipants,
        [singlePrize],
        defaultTestConfig
      );

      // Act
      runner.drawNext();

      // Assert
      expect(runner.isComplete()).toBe(true);
    });
  });

  describe('getProgress()', () => {
    it('should track progress correctly', () => {
      // Arrange
      const participants = createParticipants(5);
      const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 3 }];
      const runner = new RaffleRunner(participants, prizes, defaultTestConfig);

      // Assert initial
      expect(runner.getProgress()).toEqual({ current: 0, total: 3 });

      // Act & Assert progress
      runner.drawNext();
      expect(runner.getProgress()).toEqual({ current: 1, total: 3 });

      runner.drawNext();
      expect(runner.getProgress()).toEqual({ current: 2, total: 3 });

      runner.drawNext();
      expect(runner.getProgress()).toEqual({ current: 3, total: 3 });
    });
  });
});

describe('validateRaffleSetup', () => {
  it('should return error when no participants', () => {
    // Act
    const errors = validateRaffleSetup(
      emptyParticipants,
      standardPrizes,
      defaultTestConfig
    );

    // Assert
    expect(errors).toContain('At least one participant is required');
  });

  it('should return error when no prizes', () => {
    // Act
    const errors = validateRaffleSetup(
      standardParticipants,
      emptyPrizes,
      defaultTestConfig
    );

    // Assert
    expect(errors).toContain('At least one prize is required');
  });

  it('should return error when not enough participants for prizes', () => {
    // Arrange - 3 participants, 5 prizes, no repeat winners
    const participants = createParticipants(3);
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];
    const config: RaffleConfiguration = {
      ...defaultTestConfig,
      allowRepeatWinners: false,
    };

    // Act
    const errors = validateRaffleSetup(participants, prizes, config);

    // Assert
    expect(errors.some((e) => e.includes('Not enough participants'))).toBe(true);
  });

  it('should not return error when repeat winners allowed', () => {
    // Arrange - 3 participants, 5 prizes, repeat winners allowed
    const participants = createParticipants(3);
    const prizes: Prize[] = [{ id: 'p1', name: 'Prize', quantity: 5 }];

    // Act
    const errors = validateRaffleSetup(participants, prizes, allowRepeatConfig);

    // Assert
    expect(errors).toEqual([]);
  });

  it('should return empty array for valid setup', () => {
    // Arrange - need more participants than prizes for valid setup
    // standardPrizes has 9 prizes (1+3+5), so we need at least 9 participants
    const participants = createParticipants(10);

    // Act
    const errors = validateRaffleSetup(
      participants,
      standardPrizes,
      defaultTestConfig
    );

    // Assert
    expect(errors).toEqual([]);
  });
});
