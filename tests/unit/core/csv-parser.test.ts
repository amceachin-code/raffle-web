/**
 * Tests for CSV Parser
 *
 * Tests CSV parsing functionality for participants and prizes,
 * including edge cases like quoted values, unicode, and error handling.
 */

import {
  parseParticipants,
  parsePrizes,
  parseTabSeparatedParticipants,
  parseTabSeparatedPrizes,
  getSampleParticipantsCsv,
  getSamplePrizesCsv,
} from '@/core/csv-parser';

import {
  validParticipantsCsv,
  missingNameColumnCsv as participantsMissingName,
  invalidEmailCsv,
  unicodeParticipantsCsv,
  quotedValuesCsv,
  whitespaceCsv,
  caseInsensitiveHeadersCsv,
  tabSeparatedParticipants,
} from '../../fixtures/participants';
import {
  validPrizesCsv,
  missingNameColumnCsv as prizesMissingName,
  invalidQuantityCsv,
  unicodePrizesCsv,
  defaultQuantityCsv,
  tabSeparatedPrizes,
} from '../../fixtures/prizes';

describe('parseParticipants', () => {
  describe('valid CSV parsing', () => {
    it('should parse valid participant CSV', () => {
      // Act
      const result = parseParticipants(validParticipantsCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(5);
      expect(result.data[0].name).toBe('Alice Johnson');
      expect(result.data[0].email).toBe('alice@example.com');
      expect(result.data[0].externalId).toBe('001');
    });

    it('should generate unique IDs for each participant', () => {
      // Act
      const result = parseParticipants(validParticipantsCsv);

      // Assert
      const ids = result.data.map((p) => p.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(5);
    });

    it('should handle CSV with only required columns', () => {
      // Arrange - use proper CSV format with comma
      const csv = `name,
Alice,
Bob,
Carol,`;

      // Act
      const result = parseParticipants(csv);

      // Assert - PapaParse may add a delimiter detection warning for single-column
      // Filter out that specific warning which is not a real error
      const realErrors = result.errors.filter(
        (e) => !e.message.includes('auto-detect delimiting')
      );
      expect(realErrors).toHaveLength(0);
      expect(result.data).toHaveLength(3);
      expect(result.data[0].email).toBeUndefined();
      expect(result.data[0].externalId).toBeUndefined();
    });

    it('should handle case-insensitive headers', () => {
      // Act
      const result = parseParticipants(caseInsensitiveHeadersCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].name).toBe('Alice Johnson');
    });

    it('should trim whitespace from headers and values', () => {
      // Act
      const result = parseParticipants(whitespaceCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data[0].name).toBe('Alice Johnson');
      expect(result.data[0].email).toBe('alice@example.com');
    });

    it('should handle quoted values with commas', () => {
      // Act
      const result = parseParticipants(quotedValuesCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].name).toBe('Johnson, Alice');
      expect(result.data[1].name).toBe('Smith, Bob Jr.');
    });

    it('should handle Unicode characters', () => {
      // Act
      const result = parseParticipants(unicodeParticipantsCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(3);
      expect(result.data[0].name).toBe('田中太郎');
      expect(result.data[1].name).toBe('José García');
      expect(result.data[2].name).toBe('Müller Franz');
    });
  });

  describe('error handling', () => {
    it('should error on empty CSV', () => {
      // Act
      const result = parseParticipants('');

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('empty');
    });

    it('should error on whitespace-only CSV', () => {
      // Act
      const result = parseParticipants('   \n  \n  ');

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should error on missing required name column', () => {
      // Act
      const result = parseParticipants(participantsMissingName);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some((e) => e.message.includes('name'))).toBe(true);
    });

    it('should error on rows with empty name', () => {
      // Arrange
      const csv = `name,email
Alice,alice@example.com
,bob@example.com
Carol,carol@example.com`;

      // Act
      const result = parseParticipants(csv);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some((e) => e.message.includes('Name is required'))).toBe(
        true
      );
      expect(result.data).toHaveLength(2); // Alice and Carol
    });
  });

  describe('warnings', () => {
    it('should warn on invalid email format', () => {
      // Act
      const result = parseParticipants(invalidEmailCsv);

      // Assert
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(
        result.warnings.some((w) => w.includes('Invalid email format'))
      ).toBe(true);
      // Data should still be parsed
      expect(result.data).toHaveLength(2);
    });

    it('should warn on duplicate participant names', () => {
      // Arrange
      const csv = `name,email
Alice,alice1@example.com
Alice,alice2@example.com
Bob,bob@example.com`;

      // Act
      const result = parseParticipants(csv);

      // Assert
      expect(result.warnings.some((w) => w.includes('Duplicate participant name'))).toBe(
        true
      );
    });

    it('should warn on duplicate emails', () => {
      // Arrange
      const csv = `name,email
Alice,same@example.com
Bob,same@example.com`;

      // Act
      const result = parseParticipants(csv);

      // Assert
      expect(result.warnings.some((w) => w.includes('Duplicate email'))).toBe(true);
    });
  });

  describe('external ID handling', () => {
    it('should accept id column', () => {
      // Arrange
      const csv = `name,id
Alice,A001
Bob,B002`;

      // Act
      const result = parseParticipants(csv);

      // Assert
      expect(result.data[0].externalId).toBe('A001');
      expect(result.data[1].externalId).toBe('B002');
    });

    it('should accept externalid column', () => {
      // Arrange
      const csv = `name,externalid
Alice,A001
Bob,B002`;

      // Act
      const result = parseParticipants(csv);

      // Assert
      expect(result.data[0].externalId).toBe('A001');
    });
  });
});

describe('parsePrizes', () => {
  describe('valid CSV parsing', () => {
    it('should parse valid prize CSV', () => {
      // Act
      const result = parsePrizes(validPrizesCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(3);
      expect(result.data[0].name).toBe('iPad Pro');
      expect(result.data[0].quantity).toBe(1);
      expect(result.data[1].name).toBe('AirPods');
      expect(result.data[1].quantity).toBe(3);
    });

    it('should default quantity to 1 when not provided', () => {
      // Act
      const result = parsePrizes(defaultQuantityCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].quantity).toBe(1);
      expect(result.data[1].quantity).toBe(1);
    });

    it('should handle Unicode prize names', () => {
      // Act
      const result = parsePrizes(unicodePrizesCsv);

      // Assert
      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(3);
      expect(result.data[0].name).toBe('プレミアム商品');
    });

    it('should generate unique IDs for each prize', () => {
      // Act
      const result = parsePrizes(validPrizesCsv);

      // Assert
      const ids = result.data.map((p) => p.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(3);
    });
  });

  describe('error handling', () => {
    it('should error on empty CSV', () => {
      // Act
      const result = parsePrizes('');

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('empty');
    });

    it('should error on missing required name column', () => {
      // Act
      const result = parsePrizes(prizesMissingName);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some((e) => e.message.includes('name'))).toBe(true);
    });

    it('should error on invalid quantity values', () => {
      // Act
      const result = parsePrizes(invalidQuantityCsv);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      // Should have errors for negative, non-numeric, and zero quantities
      expect(result.errors.length).toBe(3);
    });

    it('should error on negative quantity', () => {
      // Arrange
      const csv = `name,quantity
Prize,-5`;

      // Act
      const result = parsePrizes(csv);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('positive integer');
    });

    it('should error on zero quantity', () => {
      // Arrange
      const csv = `name,quantity
Prize,0`;

      // Act
      const result = parsePrizes(csv);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('positive integer');
    });

    it('should error on non-numeric quantity', () => {
      // Arrange
      const csv = `name,quantity
Prize,abc`;

      // Act
      const result = parsePrizes(csv);

      // Assert
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].message).toContain('positive integer');
    });
  });

  describe('warnings', () => {
    it('should warn on duplicate prize names', () => {
      // Arrange
      const csv = `name,quantity
Grand Prize,1
Grand Prize,2`;

      // Act
      const result = parsePrizes(csv);

      // Assert
      expect(result.warnings.some((w) => w.includes('Duplicate prize name'))).toBe(
        true
      );
    });
  });
});

describe('parseTabSeparatedParticipants', () => {
  it('should parse tab-separated content', () => {
    // Act
    const result = parseTabSeparatedParticipants(tabSeparatedParticipants);

    // Assert
    expect(result.errors).toHaveLength(0);
    expect(result.data).toHaveLength(3);
    expect(result.data[0].name).toBe('Alice Johnson');
    expect(result.data[0].email).toBe('alice@example.com');
  });

  it('should handle content with existing quotes', () => {
    // Arrange
    const content = `name\temail
"Alice"\talice@example.com`;

    // Act
    const result = parseTabSeparatedParticipants(content);

    // Assert
    // The quotes should be escaped properly
    expect(result.errors).toHaveLength(0);
  });
});

describe('parseTabSeparatedPrizes', () => {
  it('should parse tab-separated prize content', () => {
    // Act
    const result = parseTabSeparatedPrizes(tabSeparatedPrizes);

    // Assert
    expect(result.errors).toHaveLength(0);
    expect(result.data).toHaveLength(3);
    expect(result.data[0].name).toBe('iPad Pro');
    expect(result.data[0].quantity).toBe(1);
    expect(result.data[1].quantity).toBe(3);
  });
});

describe('getSampleParticipantsCsv', () => {
  it('should return valid sample CSV', () => {
    // Act
    const csv = getSampleParticipantsCsv();
    const result = parseParticipants(csv);

    // Assert
    expect(result.errors).toHaveLength(0);
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.data[0].name).toBeTruthy();
    expect(result.data[0].email).toBeTruthy();
  });
});

describe('getSamplePrizesCsv', () => {
  it('should return valid sample CSV', () => {
    // Act
    const csv = getSamplePrizesCsv();
    const result = parsePrizes(csv);

    // Assert
    expect(result.errors).toHaveLength(0);
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.data[0].name).toBeTruthy();
    expect(result.data[0].quantity).toBeGreaterThan(0);
  });
});

describe('row number tracking', () => {
  it('should report correct row numbers for errors', () => {
    // Arrange - row 3 has empty name (header is row 1, data starts row 2)
    const csv = `name,email
Alice,alice@example.com
,missing-name@example.com
Carol,carol@example.com`;

    // Act
    const result = parseParticipants(csv);

    // Assert
    const errorWithRow = result.errors.find((e) => e.row !== undefined);
    expect(errorWithRow?.row).toBe(3); // Row 3 in the file (1-indexed + header)
  });

  it('should report field name in errors', () => {
    // Arrange
    const csv = `name,email
,alice@example.com`;

    // Act
    const result = parseParticipants(csv);

    // Assert
    const error = result.errors.find((e) => e.field === 'name');
    expect(error).toBeDefined();
  });
});
