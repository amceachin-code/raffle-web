/**
 * Raffle Draw Logic
 *
 * Implements the core raffle functionality matching the Swift implementation.
 */

import { SeededRandomGenerator } from './random';
import type {
  Participant,
  Prize,
  ExpandedPrize,
  RaffleResult,
  RaffleConfiguration,
} from './types';

/**
 * Generate a unique ID for entities
 */
function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Expand prizes by quantity into individual prize instances
 *
 * For example, a prize with quantity 3 becomes 3 ExpandedPrize objects,
 * each with instanceNumber 1, 2, or 3.
 */
export function expandPrizes(prizes: Prize[]): ExpandedPrize[] {
  const expanded: ExpandedPrize[] = [];

  for (const prize of prizes) {
    for (let i = 1; i <= prize.quantity; i++) {
      expanded.push({
        id: generateId(),
        prize,
        instanceNumber: i,
      });
    }
  }

  return expanded;
}

/**
 * Get the total number of prizes to be drawn
 */
export function getTotalPrizeCount(prizes: Prize[]): number {
  return prizes.reduce((sum, prize) => sum + prize.quantity, 0);
}

/**
 * Draw a single winner for a prize
 *
 * @param remainingParticipants - Participants eligible to win
 * @param prize - The prize being drawn for
 * @param generator - The seeded random generator
 * @param drawOrder - The order of this draw (1-indexed)
 * @returns The result and updated participant list
 */
export function drawNext(
  remainingParticipants: Participant[],
  prize: ExpandedPrize,
  generator: SeededRandomGenerator,
  drawOrder: number
): { result: RaffleResult; updatedParticipants: Participant[] } | null {
  if (remainingParticipants.length === 0) {
    return null;
  }

  const winner = generator.randomElement(remainingParticipants);
  if (!winner) {
    return null;
  }

  const result: RaffleResult = {
    id: generateId(),
    prizeName: prize.prize.name,
    prizeInstanceNumber: prize.instanceNumber,
    winner,
    drawOrder,
    timestamp: new Date(),
  };

  return {
    result,
    updatedParticipants: remainingParticipants,
  };
}

/**
 * Prepare the raffle for drawing
 *
 * This sets up the expanded prizes and participant lists,
 * optionally shuffling them based on configuration.
 *
 * @param participants - All participants
 * @param prizes - All prizes
 * @param config - Raffle configuration
 * @returns Prepared data for drawing
 */
export function prepareRaffle(
  participants: Participant[],
  prizes: Prize[],
  config: RaffleConfiguration
): {
  generator: SeededRandomGenerator;
  expandedPrizes: ExpandedPrize[];
  remainingParticipants: Participant[];
} {
  const generator = new SeededRandomGenerator(config.seed);

  // Expand prizes
  let expanded = expandPrizes(prizes);

  // Optionally shuffle prizes
  if (config.shufflePrizes) {
    expanded = generator.shuffled(expanded);
  }

  // Copy participants
  let participantList = [...participants];

  // Optionally shuffle participants
  if (config.shuffleParticipants) {
    participantList = generator.shuffled(participantList);
  }

  return {
    generator,
    expandedPrizes: expanded,
    remainingParticipants: participantList,
  };
}

/**
 * Run the complete raffle and return all results
 *
 * @param participants - All participants
 * @param prizes - All prizes
 * @param config - Raffle configuration
 * @returns Array of all raffle results
 */
export function runRaffle(
  participants: Participant[],
  prizes: Prize[],
  config: RaffleConfiguration
): RaffleResult[] {
  if (participants.length === 0 || prizes.length === 0) {
    return [];
  }

  const { generator, expandedPrizes, remainingParticipants } = prepareRaffle(
    participants,
    prizes,
    config
  );

  const results: RaffleResult[] = [];
  let currentParticipants = [...remainingParticipants];

  for (let i = 0; i < expandedPrizes.length; i++) {
    const prize = expandedPrizes[i];

    // Check if we have participants left
    if (currentParticipants.length === 0) {
      break;
    }

    const winner = generator.randomElement(currentParticipants);
    if (!winner) {
      break;
    }

    const result: RaffleResult = {
      id: generateId(),
      prizeName: prize.prize.name,
      prizeInstanceNumber: prize.instanceNumber,
      winner,
      drawOrder: i + 1,
      timestamp: new Date(),
    };

    results.push(result);

    // Remove winner if not allowing repeats
    if (!config.allowRepeatWinners) {
      currentParticipants = currentParticipants.filter(
        (p) => p.id !== winner.id
      );
    }
  }

  return results;
}

/**
 * Create a RaffleRunner for interactive (step-by-step) drawing
 *
 * This allows drawing one winner at a time with pause/resume capability.
 */
export class RaffleRunner {
  private generator: SeededRandomGenerator;
  private expandedPrizes: ExpandedPrize[];
  private remainingParticipants: Participant[];
  private currentIndex: number = 0;
  private results: RaffleResult[] = [];
  private allowRepeatWinners: boolean;

  constructor(
    participants: Participant[],
    prizes: Prize[],
    config: RaffleConfiguration
  ) {
    const prepared = prepareRaffle(participants, prizes, config);
    this.generator = prepared.generator;
    this.expandedPrizes = prepared.expandedPrizes;
    this.remainingParticipants = prepared.remainingParticipants;
    this.allowRepeatWinners = config.allowRepeatWinners;
  }

  /**
   * Check if there are more prizes to draw
   */
  hasNext(): boolean {
    return (
      this.currentIndex < this.expandedPrizes.length &&
      this.remainingParticipants.length > 0
    );
  }

  /**
   * Get the current prize to be drawn
   */
  getCurrentPrize(): ExpandedPrize | null {
    if (this.currentIndex >= this.expandedPrizes.length) {
      return null;
    }
    return this.expandedPrizes[this.currentIndex];
  }

  /**
   * Get progress information
   */
  getProgress(): { current: number; total: number } {
    return {
      current: this.currentIndex,
      total: this.expandedPrizes.length,
    };
  }

  /**
   * Get remaining participants count
   */
  getRemainingParticipantsCount(): number {
    return this.remainingParticipants.length;
  }

  /**
   * Draw the next winner
   */
  drawNext(): RaffleResult | null {
    if (!this.hasNext()) {
      return null;
    }

    const prize = this.expandedPrizes[this.currentIndex];
    const winner = this.generator.randomElement(this.remainingParticipants);

    if (!winner) {
      return null;
    }

    const result: RaffleResult = {
      id: generateId(),
      prizeName: prize.prize.name,
      prizeInstanceNumber: prize.instanceNumber,
      winner,
      drawOrder: this.currentIndex + 1,
      timestamp: new Date(),
    };

    this.results.push(result);
    this.currentIndex++;

    // Remove winner if not allowing repeats
    if (!this.allowRepeatWinners) {
      this.remainingParticipants = this.remainingParticipants.filter(
        (p) => p.id !== winner.id
      );
    }

    return result;
  }

  /**
   * Get all results drawn so far
   */
  getResults(): RaffleResult[] {
    return [...this.results];
  }

  /**
   * Check if the raffle is complete
   */
  isComplete(): boolean {
    return !this.hasNext();
  }
}

/**
 * Validate that a raffle can be run
 *
 * @returns An array of error messages, or empty array if valid
 */
export function validateRaffleSetup(
  participants: Participant[],
  prizes: Prize[],
  config: RaffleConfiguration
): string[] {
  const errors: string[] = [];

  if (participants.length === 0) {
    errors.push('At least one participant is required');
  }

  if (prizes.length === 0) {
    errors.push('At least one prize is required');
  }

  const totalPrizes = getTotalPrizeCount(prizes);

  if (!config.allowRepeatWinners && participants.length < totalPrizes) {
    errors.push(
      `Not enough participants (${participants.length}) for all prizes (${totalPrizes}). ` +
        'Enable "Allow Repeat Winners" or add more participants.'
    );
  }

  return errors;
}
