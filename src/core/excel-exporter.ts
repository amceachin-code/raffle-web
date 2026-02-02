/**
 * Excel Exporter
 *
 * Generates XLSX files with 6 sheets for California raffle compliance:
 * 1. Winners - All raffle results
 * 2. Participants - Full participant list
 * 3. Prizes - All prizes with quantities
 * 4. Configuration - Raffle settings and seed
 * 5. Compliance - CA regulatory information
 * 6. Summary - Statistics and overview
 */

import * as XLSX from 'xlsx';
import type {
  Participant,
  Prize,
  RaffleResult,
  RaffleConfiguration,
  RaffleCompliance,
} from './types';
import { seedToString } from './random';
import { getTotalPrizeCount } from './raffle';

/**
 * Format a date for display in the spreadsheet
 */
function formatDate(date: Date): string {
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format currency for display
 */
function formatCurrency(amount: number | undefined): string {
  if (amount === undefined) return '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

/**
 * Create the Winners sheet
 */
function createWinnersSheet(results: RaffleResult[]): XLSX.WorkSheet {
  const data = [
    ['Draw #', 'Prize Name', 'Instance', 'Winner Name', 'Winner Email', 'Winner ID', 'Timestamp'],
    ...results.map((r) => [
      r.drawOrder,
      r.prizeName,
      r.prizeInstanceNumber,
      r.winner.name,
      r.winner.email || '',
      r.winner.externalId || '',
      formatDate(r.timestamp),
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths
  ws['!cols'] = [
    { wch: 8 },  // Draw #
    { wch: 30 }, // Prize Name
    { wch: 10 }, // Instance
    { wch: 25 }, // Winner Name
    { wch: 30 }, // Winner Email
    { wch: 15 }, // Winner ID
    { wch: 22 }, // Timestamp
  ];

  return ws;
}

/**
 * Create the Participants sheet
 */
function createParticipantsSheet(participants: Participant[]): XLSX.WorkSheet {
  const data = [
    ['#', 'Name', 'Email', 'External ID'],
    ...participants.map((p, i) => [
      i + 1,
      p.name,
      p.email || '',
      p.externalId || '',
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  ws['!cols'] = [
    { wch: 6 },  // #
    { wch: 30 }, // Name
    { wch: 35 }, // Email
    { wch: 15 }, // External ID
  ];

  return ws;
}

/**
 * Create the Prizes sheet
 */
function createPrizesSheet(prizes: Prize[]): XLSX.WorkSheet {
  const data = [
    ['#', 'Prize Name', 'Quantity'],
    ...prizes.map((p, i) => [
      i + 1,
      p.name,
      p.quantity,
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  ws['!cols'] = [
    { wch: 6 },  // #
    { wch: 40 }, // Prize Name
    { wch: 10 }, // Quantity
  ];

  return ws;
}

/**
 * Create the Configuration sheet
 */
function createConfigurationSheet(config: RaffleConfiguration): XLSX.WorkSheet {
  const data = [
    ['Setting', 'Value'],
    ['Random Seed (Reproducibility Code)', seedToString(config.seed)],
    ['Allow Repeat Winners', config.allowRepeatWinners ? 'Yes' : 'No'],
    ['Shuffle Prizes', config.shufflePrizes ? 'Yes' : 'No'],
    ['Shuffle Participants', config.shuffleParticipants ? 'Yes' : 'No'],
    [],
    ['Reproducibility Note'],
    ['To reproduce this exact raffle, use the same seed with identical participant and prize data.'],
    ['The random seed ensures the same sequence of winners when all inputs match.'],
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  ws['!cols'] = [
    { wch: 35 }, // Setting
    { wch: 50 }, // Value
  ];

  return ws;
}

/**
 * Create the Compliance sheet for CA regulations
 */
function createComplianceSheet(compliance?: RaffleCompliance): XLSX.WorkSheet {
  const c = compliance || {};

  const data = [
    ['California Raffle Compliance Information'],
    [],
    ['Organization Information'],
    ['Organization Name', c.organizationName || ''],
    ['Organization Address', c.organizationAddress || ''],
    ['Federal EIN', c.federalEIN || ''],
    ['State Registration Number', c.stateRegistrationNumber || ''],
    [],
    ['Raffle Details'],
    ['Raffle Date', c.raffleDate ? formatDate(c.raffleDate) : ''],
    ['Raffle Purpose', c.rafflePurpose || ''],
    [],
    ['Financial Information'],
    ['Total Tickets Sold', c.totalTicketsSold?.toString() || ''],
    ['Ticket Price', formatCurrency(c.ticketPrice)],
    ['Total Gross Receipts', formatCurrency(c.totalGrossReceipts)],
    ['Total Prize Value', formatCurrency(c.totalPrizeValue)],
    ['Net Proceeds', formatCurrency(c.netProceeds)],
    [],
    ['Responsible Person'],
    ['Name', c.responsiblePerson || ''],
    ['Title', c.responsiblePersonTitle || ''],
    ['Phone', c.responsiblePersonPhone || ''],
    ['Email', c.responsiblePersonEmail || ''],
    [],
    ['Certification'],
    ['I certify that this raffle was conducted in accordance with California Penal Code Section 320.5.'],
    ['Date: _____________________  Signature: _____________________'],
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  ws['!cols'] = [
    { wch: 30 }, // Label
    { wch: 50 }, // Value
  ];

  return ws;
}

/**
 * Create the Summary sheet
 */
function createSummarySheet(
  results: RaffleResult[],
  participants: Participant[],
  prizes: Prize[],
  config: RaffleConfiguration
): XLSX.WorkSheet {
  const totalPrizes = getTotalPrizeCount(prizes);
  const uniqueWinners = new Set(results.map((r) => r.winner.id)).size;
  const participantsWhoWon = new Set(results.map((r) => r.winner.id));
  const participantsWithoutPrize = participants.filter(
    (p) => !participantsWhoWon.has(p.id)
  ).length;

  // Count wins per participant
  const winCounts = new Map<string, number>();
  for (const result of results) {
    const count = winCounts.get(result.winner.id) || 0;
    winCounts.set(result.winner.id, count + 1);
  }
  const maxWins = Math.max(...Array.from(winCounts.values()), 0);

  const data = [
    ['Raffle Summary Report'],
    ['Generated', formatDate(new Date())],
    [],
    ['Statistics'],
    ['Total Participants', participants.length],
    ['Total Prizes (Unique)', prizes.length],
    ['Total Prize Instances', totalPrizes],
    ['Total Drawings Completed', results.length],
    [],
    ['Winner Statistics'],
    ['Unique Winners', uniqueWinners],
    ['Participants Without Prizes', participantsWithoutPrize],
    ['Maximum Wins by Single Participant', maxWins],
    ['Repeat Winners Allowed', config.allowRepeatWinners ? 'Yes' : 'No'],
    [],
    ['Configuration'],
    ['Random Seed', seedToString(config.seed)],
    ['Prizes Shuffled', config.shufflePrizes ? 'Yes' : 'No'],
    ['Participants Shuffled', config.shuffleParticipants ? 'Yes' : 'No'],
    [],
    ['Prize Distribution'],
    ['Prize Name', 'Quantity', 'Winners'],
    ...prizes.map((p) => {
      const winners = results
        .filter((r) => r.prizeName === p.name)
        .map((r) => r.winner.name)
        .join(', ');
      return [p.name, p.quantity, winners];
    }),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  ws['!cols'] = [
    { wch: 35 }, // Label
    { wch: 15 }, // Value
    { wch: 60 }, // Additional
  ];

  return ws;
}

/**
 * Export raffle results to an XLSX file
 *
 * Creates a workbook with 6 sheets for CA compliance.
 *
 * @returns Blob containing the XLSX file
 */
export function exportToExcel(
  results: RaffleResult[],
  config: RaffleConfiguration,
  participants: Participant[],
  prizes: Prize[],
  compliance?: RaffleCompliance
): Blob {
  const wb = XLSX.utils.book_new();

  // Add sheets in order
  XLSX.utils.book_append_sheet(wb, createWinnersSheet(results), 'Winners');
  XLSX.utils.book_append_sheet(wb, createParticipantsSheet(participants), 'Participants');
  XLSX.utils.book_append_sheet(wb, createPrizesSheet(prizes), 'Prizes');
  XLSX.utils.book_append_sheet(wb, createConfigurationSheet(config), 'Configuration');
  XLSX.utils.book_append_sheet(wb, createComplianceSheet(compliance), 'Compliance');
  XLSX.utils.book_append_sheet(
    wb,
    createSummarySheet(results, participants, prizes, config),
    'Summary'
  );

  // Generate binary XLSX
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

  return new Blob([wbout], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

/**
 * Generate a filename for the export
 */
export function generateExportFilename(organizationName?: string): string {
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
  const prefix = organizationName
    ? organizationName.replace(/[^a-zA-Z0-9]/g, '_')
    : 'raffle';
  return `${prefix}_results_${dateStr}.xlsx`;
}

/**
 * Trigger download of the XLSX file in the browser
 */
export function downloadExcel(
  results: RaffleResult[],
  config: RaffleConfiguration,
  participants: Participant[],
  prizes: Prize[],
  compliance?: RaffleCompliance
): void {
  const blob = exportToExcel(results, config, participants, prizes, compliance);
  const filename = generateExportFilename(compliance?.organizationName);

  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
