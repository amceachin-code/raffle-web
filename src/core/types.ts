/**
 * Core types for the Raffle application
 * These match the Swift implementation for consistency
 */

export interface Participant {
  id: string;
  name: string;
  email?: string;
  externalId?: string;
}

export interface Prize {
  id: string;
  name: string;
  quantity: number;
}

/**
 * An expanded prize represents a single instance of a prize
 * For a prize with quantity 3, there will be 3 ExpandedPrize objects
 */
export interface ExpandedPrize {
  id: string;
  prize: Prize;
  instanceNumber: number;
}

export interface RaffleResult {
  id: string;
  prizeName: string;
  prizeInstanceNumber: number;
  winner: Participant;
  drawOrder: number;
  timestamp: Date;
}

export interface RaffleConfiguration {
  seed: bigint;
  allowRepeatWinners: boolean;
  shufflePrizes: boolean;
  shuffleParticipants: boolean;
}

export interface RaffleCompliance {
  organizationName?: string;
  organizationAddress?: string;
  federalEIN?: string;
  stateRegistrationNumber?: string;
  raffleDate?: Date;
  rafflePurpose?: string;
  totalTicketsSold?: number;
  ticketPrice?: number;
  totalGrossReceipts?: number;
  totalPrizeValue?: number;
  netProceeds?: number;
  responsiblePerson?: string;
  responsiblePersonTitle?: string;
  responsiblePersonPhone?: string;
  responsiblePersonEmail?: string;
}

export type ImportSource = 'manual' | 'csv' | 'google-drive';

export interface ImportMetadata {
  source: ImportSource;
  fileName?: string;
  importedAt: Date;
  recordCount: number;
}

export interface ParseError {
  row?: number;
  field?: string;
  message: string;
}

export interface ParseResult<T> {
  data: T[];
  errors: ParseError[];
  warnings: string[];
}

export type RaffleStep = 'import-participants' | 'import-prizes' | 'configure' | 'draw';

export type RaffleState = 'setup' | 'ready' | 'drawing' | 'paused' | 'completed';
