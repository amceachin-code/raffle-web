/**
 * Google Sheets Helper
 * Provides utilities for fetching and parsing Google Sheets as CSV
 */

/**
 * Fetch a Google Sheet and export it as CSV content
 *
 * @param accessToken - OAuth access token for Google APIs
 * @param spreadsheetId - The ID of the spreadsheet (from the URL)
 * @param sheetId - Optional specific sheet ID (gid parameter)
 * @returns CSV content as a string
 */
export async function fetchSheetAsCsv(
  accessToken: string,
  spreadsheetId: string,
  sheetId?: string
): Promise<string> {
  const url = sheetId
    ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${sheetId}`
    : `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Authentication expired. Please reconnect to Google Drive.');
    }
    if (response.status === 403) {
      throw new Error('Access denied. You may not have permission to view this spreadsheet.');
    }
    if (response.status === 404) {
      throw new Error('Spreadsheet not found. It may have been deleted or moved.');
    }
    throw new Error(`Failed to export spreadsheet: ${response.statusText}`);
  }

  return response.text();
}

/**
 * Get information about all sheets in a spreadsheet
 *
 * @param accessToken - OAuth access token for Google APIs
 * @param spreadsheetId - The ID of the spreadsheet
 * @returns Array of sheet info objects
 */
export interface SheetInfo {
  sheetId: number;
  title: string;
  index: number;
}

export async function getSheetsList(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetInfo[]> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get sheets list: ${response.statusText}`);
  }

  const data = await response.json();

  return (data.sheets || []).map((sheet: { properties: { sheetId: number; title: string; index: number } }) => ({
    sheetId: sheet.properties.sheetId,
    title: sheet.properties.title,
    index: sheet.properties.index,
  }));
}

/**
 * Extract spreadsheet ID from a Google Sheets URL
 *
 * @param url - Full Google Sheets URL
 * @returns Spreadsheet ID or null if not a valid Sheets URL
 */
export function extractSpreadsheetId(url: string): string | null {
  // Match patterns like:
  // https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
  // https://docs.google.com/spreadsheets/d/SPREADSHEET_ID
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

/**
 * Extract sheet ID (gid) from a Google Sheets URL
 *
 * @param url - Full Google Sheets URL
 * @returns Sheet ID or null if not specified
 */
export function extractSheetId(url: string): string | null {
  // Match gid parameter in URL
  const match = url.match(/[?&]gid=(\d+)/);
  return match ? match[1] : null;
}
