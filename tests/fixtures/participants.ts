/**
 * Participant Test Fixtures
 *
 * Sample participant data for use across tests.
 * Similar to pytest fixtures pattern - provides reusable test data.
 */

import type { Participant } from '@/core/types';

/**
 * Factory function to create a participant
 * @param overrides - Optional overrides for default values
 */
export function createParticipant(overrides: Partial<Participant> = {}): Participant {
  return {
    id: `participant-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: 'Test Participant',
    email: 'test@example.com',
    externalId: undefined,
    ...overrides,
  };
}

/**
 * Factory function to create multiple participants
 * @param count - Number of participants to create
 * @param template - Optional template for participant creation
 */
export function createParticipants(
  count: number,
  template: Partial<Participant> = {}
): Participant[] {
  return Array.from({ length: count }, (_, i) =>
    createParticipant({
      ...template,
      id: `participant-${i + 1}`,
      name: `Participant ${i + 1}`,
      email: `participant${i + 1}@example.com`,
    })
  );
}

/**
 * Standard test participants - 5 participants with different properties
 */
export const standardParticipants: Participant[] = [
  {
    id: 'p1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    externalId: '001',
  },
  {
    id: 'p2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    externalId: '002',
  },
  {
    id: 'p3',
    name: 'Carol Williams',
    email: 'carol@example.com',
    externalId: '003',
  },
  {
    id: 'p4',
    name: 'David Brown',
    email: 'david@example.com',
    externalId: '004',
  },
  {
    id: 'p5',
    name: 'Eve Davis',
    email: 'eve@example.com',
    externalId: '005',
  },
];

/**
 * Participants with missing optional fields
 */
export const minimalParticipants: Participant[] = [
  { id: 'm1', name: 'Minimal One' },
  { id: 'm2', name: 'Minimal Two' },
  { id: 'm3', name: 'Minimal Three' },
];

/**
 * Participants with Unicode names
 */
export const unicodeParticipants: Participant[] = [
  { id: 'u1', name: '田中太郎', email: 'tanaka@example.jp' },
  { id: 'u2', name: 'José García', email: 'jose@example.es' },
  { id: 'u3', name: 'Müller Franz', email: 'muller@example.de' },
  { id: 'u4', name: 'Александр Иванов', email: 'alex@example.ru' },
  { id: 'u5', name: '김철수', email: 'kim@example.kr' },
];

/**
 * Large participant set (100 participants)
 */
export const largeParticipantSet: Participant[] = createParticipants(100);

/**
 * Valid CSV content for participants
 */
export const validParticipantsCsv = `name,email,id
Alice Johnson,alice@example.com,001
Bob Smith,bob@example.com,002
Carol Williams,carol@example.com,003
David Brown,david@example.com,004
Eve Davis,eve@example.com,005`;

/**
 * CSV with missing required column
 */
export const missingNameColumnCsv = `email,id
alice@example.com,001
bob@example.com,002`;

/**
 * CSV with invalid email
 */
export const invalidEmailCsv = `name,email,id
Alice Johnson,not-an-email,001
Bob Smith,bob@example.com,002`;

/**
 * CSV with Unicode characters
 */
export const unicodeParticipantsCsv = `name,email,id
田中太郎,tanaka@example.jp,001
José García,jose@example.es,002
Müller Franz,muller@example.de,003`;

/**
 * CSV with quoted values containing commas
 */
export const quotedValuesCsv = `name,email,id
"Johnson, Alice",alice@example.com,001
"Smith, Bob Jr.",bob@example.com,002`;

/**
 * CSV with extra whitespace
 */
export const whitespaceCsv = `  name  ,  email  ,  id
  Alice Johnson  ,  alice@example.com  ,  001
  Bob Smith  ,  bob@example.com  ,  002  `;

/**
 * CSV with case-insensitive headers
 */
export const caseInsensitiveHeadersCsv = `NAME,EMAIL,ID
Alice Johnson,alice@example.com,001
Bob Smith,bob@example.com,002`;

/**
 * Tab-separated content (for paste tests)
 */
export const tabSeparatedParticipants = `name\temail\tid
Alice Johnson\talice@example.com\t001
Bob Smith\tbob@example.com\t002
Carol Williams\tcarol@example.com\t003`;

/**
 * Empty participants array
 */
export const emptyParticipants: Participant[] = [];
