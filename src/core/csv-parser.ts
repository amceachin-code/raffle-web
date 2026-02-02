/**
 * CSV Parser for Participants and Prizes
 *
 * Uses PapaParse for robust CSV parsing with proper handling of:
 * - Quoted fields
 * - Commas within fields
 * - Unicode characters
 * - Various line endings
 */

import Papa from 'papaparse';
import type { Participant, Prize, ParseResult, ParseError } from './types';
import { validateEmail } from './validation';

/**
 * Generate a unique ID
 */
function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Normalize header names to lowercase and trim whitespace
 */
function normalizeHeader(header: string): string {
  return header.toLowerCase().trim();
}

/**
 * Parse participants from CSV content
 *
 * Expected columns:
 * - name (required): Participant name
 * - email (optional): Email address
 * - id (optional): External identifier
 *
 * Column headers are case-insensitive and whitespace-trimmed.
 */
export function parseParticipants(csv: string): ParseResult<Participant> {
  const result: ParseResult<Participant> = {
    data: [],
    errors: [],
    warnings: [],
  };

  if (!csv.trim()) {
    result.errors.push({ message: 'CSV content is empty' });
    return result;
  }

  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: normalizeHeader,
  });

  // Check for parsing errors
  if (parsed.errors.length > 0) {
    for (const error of parsed.errors) {
      result.errors.push({
        row: error.row !== undefined ? error.row + 2 : undefined, // +2 for 1-indexed + header
        message: error.message,
      });
    }
  }

  // Validate headers
  const headers = parsed.meta.fields || [];
  if (!headers.includes('name')) {
    result.errors.push({
      message: 'Missing required column: "name". The CSV must have a "name" column.',
    });
    return result;
  }

  // Parse each row
  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    const rowNum = i + 2; // 1-indexed + header row

    const name = row.name?.trim();
    if (!name) {
      result.errors.push({
        row: rowNum,
        field: 'name',
        message: `Row ${rowNum}: Name is required`,
      });
      continue;
    }

    const email = row.email?.trim() || undefined;
    const externalId = row.id?.trim() || row.externalid?.trim() || undefined;

    // Validate email if provided
    if (email && !validateEmail(email)) {
      result.warnings.push(`Row ${rowNum}: Invalid email format "${email}"`);
    }

    result.data.push({
      id: generateId(),
      name,
      email,
      externalId,
    });
  }

  // Check for duplicates
  const nameSet = new Set<string>();
  const emailSet = new Set<string>();

  for (const participant of result.data) {
    if (nameSet.has(participant.name)) {
      result.warnings.push(`Duplicate participant name: "${participant.name}"`);
    }
    nameSet.add(participant.name);

    if (participant.email) {
      if (emailSet.has(participant.email)) {
        result.warnings.push(`Duplicate email: "${participant.email}"`);
      }
      emailSet.add(participant.email);
    }
  }

  if (result.data.length === 0 && result.errors.length === 0) {
    result.errors.push({ message: 'No valid participants found in CSV' });
  }

  return result;
}

/**
 * Parse prizes from CSV content
 *
 * Expected columns:
 * - name (required): Prize name
 * - quantity (optional, default 1): Number of this prize
 *
 * Column headers are case-insensitive and whitespace-trimmed.
 */
export function parsePrizes(csv: string): ParseResult<Prize> {
  const result: ParseResult<Prize> = {
    data: [],
    errors: [],
    warnings: [],
  };

  if (!csv.trim()) {
    result.errors.push({ message: 'CSV content is empty' });
    return result;
  }

  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: normalizeHeader,
  });

  // Check for parsing errors
  if (parsed.errors.length > 0) {
    for (const error of parsed.errors) {
      result.errors.push({
        row: error.row !== undefined ? error.row + 2 : undefined,
        message: error.message,
      });
    }
  }

  // Validate headers
  const headers = parsed.meta.fields || [];
  if (!headers.includes('name')) {
    result.errors.push({
      message: 'Missing required column: "name". The CSV must have a "name" column.',
    });
    return result;
  }

  // Parse each row
  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    const rowNum = i + 2;

    const name = row.name?.trim();
    if (!name) {
      result.errors.push({
        row: rowNum,
        field: 'name',
        message: `Row ${rowNum}: Prize name is required`,
      });
      continue;
    }

    // Parse quantity
    let quantity = 1;
    const quantityStr = row.quantity?.trim();
    if (quantityStr) {
      const parsed = parseInt(quantityStr, 10);
      if (isNaN(parsed) || parsed < 1) {
        result.errors.push({
          row: rowNum,
          field: 'quantity',
          message: `Row ${rowNum}: Quantity must be a positive integer, got "${quantityStr}"`,
        });
        continue;
      }
      quantity = parsed;
    }

    result.data.push({
      id: generateId(),
      name,
      quantity,
    });
  }

  // Check for duplicate prize names
  const nameSet = new Set<string>();
  for (const prize of result.data) {
    if (nameSet.has(prize.name)) {
      result.warnings.push(`Duplicate prize name: "${prize.name}"`);
    }
    nameSet.add(prize.name);
  }

  if (result.data.length === 0 && result.errors.length === 0) {
    result.errors.push({ message: 'No valid prizes found in CSV' });
  }

  return result;
}

/**
 * Parse tab-separated content (for pasting from spreadsheets)
 *
 * Automatically detects if first row is headers.
 */
export function parseTabSeparatedParticipants(
  content: string
): ParseResult<Participant> {
  // Convert tab-separated to CSV
  const csv = content
    .split('\n')
    .map((line) => {
      // Split by tab and wrap each field in quotes (escaping existing quotes)
      return line
        .split('\t')
        .map((field) => `"${field.replace(/"/g, '""')}"`)
        .join(',');
    })
    .join('\n');

  return parseParticipants(csv);
}

/**
 * Parse tab-separated prizes (for pasting from spreadsheets)
 */
export function parseTabSeparatedPrizes(content: string): ParseResult<Prize> {
  const csv = content
    .split('\n')
    .map((line) => {
      return line
        .split('\t')
        .map((field) => `"${field.replace(/"/g, '""')}"`)
        .join(',');
    })
    .join('\n');

  return parsePrizes(csv);
}

/**
 * Generate sample participants CSV content
 */
export function getSampleParticipantsCsv(): string {
  return `name,email,id
Alice Johnson,alice@example.com,001
Bob Smith,bob@example.com,002
Carol Williams,carol@example.com,003
David Brown,david@example.com,004
Eve Davis,eve@example.com,005`;
}

/**
 * Generate sample prizes CSV content
 */
export function getSamplePrizesCsv(): string {
  return `name,quantity
iPad Pro,1
AirPods,3
Gift Card $50,5`;
}
