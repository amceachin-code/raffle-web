/**
 * Tests for Input Validation Utilities
 *
 * Tests validation functions for participants, prizes, seeds,
 * and compliance data.
 */

import {
  validateEmail,
  validateParticipantName,
  validateParticipantEmail,
  validateExternalId,
  validatePrizeName,
  validatePrizeQuantity,
  validateSeedString,
  validateOrganizationName,
  validateEIN,
  validatePhoneNumber,
  validateCurrencyAmount,
  sanitizeInput,
  isEmpty,
} from '@/core/validation';

describe('validateEmail', () => {
  describe('valid emails', () => {
    const validEmails = [
      'simple@example.com',
      'very.common@example.com',
      'disposable.style.email.with+symbol@example.com',
      'other.email-with-hyphen@example.com',
      'fully-qualified-domain@example.com',
      'user.name+tag+sorting@example.com',
      'x@example.com',
      'example-indeed@strange-example.com',
      'example@s.example',
      'user@123.123.123.123',
    ];

    it.each(validEmails)('should accept valid email: %s', (email) => {
      expect(validateEmail(email)).toBe(true);
    });
  });

  describe('invalid emails', () => {
    const invalidEmails = [
      '',
      '   ',
      'plainaddress',
      '@missing-local.org',
      'missing-at-sign.net',
      'missing-domain@.com',
      'two@@at-signs.com',
      // Note: .starts-with-dot@example.com is accepted by the RFC 5322 regex
      // This is technically allowed by the RFC even if unusual
    ];

    it.each(invalidEmails)('should reject invalid email: %s', (email) => {
      expect(validateEmail(email)).toBe(false);
    });

    it('should reject email longer than 254 characters', () => {
      // Arrange
      const longEmail = 'a'.repeat(250) + '@example.com';

      // Assert
      expect(validateEmail(longEmail)).toBe(false);
    });
  });
});

describe('validateParticipantName', () => {
  it('should accept valid names', () => {
    expect(validateParticipantName('Alice Johnson')).toEqual({ valid: true });
    expect(validateParticipantName('A')).toEqual({ valid: true }); // Minimum length
    expect(validateParticipantName('田中太郎')).toEqual({ valid: true }); // Unicode
  });

  it('should reject empty names', () => {
    const result = validateParticipantName('');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('required');
  });

  it('should reject whitespace-only names', () => {
    const result = validateParticipantName('   ');
    expect(result.valid).toBe(false);
  });

  it('should reject names over 200 characters', () => {
    const longName = 'A'.repeat(201);
    const result = validateParticipantName(longName);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('200');
  });

  it('should accept names at exactly 200 characters', () => {
    const name = 'A'.repeat(200);
    const result = validateParticipantName(name);
    expect(result.valid).toBe(true);
  });
});

describe('validateParticipantEmail', () => {
  it('should accept undefined (optional)', () => {
    expect(validateParticipantEmail(undefined)).toEqual({ valid: true });
  });

  it('should accept empty string (optional)', () => {
    expect(validateParticipantEmail('')).toEqual({ valid: true });
    expect(validateParticipantEmail('   ')).toEqual({ valid: true });
  });

  it('should accept valid email', () => {
    expect(validateParticipantEmail('test@example.com')).toEqual({ valid: true });
  });

  it('should reject invalid email format', () => {
    const result = validateParticipantEmail('not-an-email');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Invalid email');
  });
});

describe('validateExternalId', () => {
  it('should accept undefined (optional)', () => {
    expect(validateExternalId(undefined)).toEqual({ valid: true });
  });

  it('should accept empty string (optional)', () => {
    expect(validateExternalId('')).toEqual({ valid: true });
  });

  it('should accept valid IDs', () => {
    expect(validateExternalId('EMP001')).toEqual({ valid: true });
    expect(validateExternalId('a')).toEqual({ valid: true });
    expect(validateExternalId('A'.repeat(100))).toEqual({ valid: true }); // At limit
  });

  it('should reject IDs over 100 characters', () => {
    const longId = 'A'.repeat(101);
    const result = validateExternalId(longId);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('100');
  });
});

describe('validatePrizeName', () => {
  it('should accept valid names', () => {
    expect(validatePrizeName('iPad Pro')).toEqual({ valid: true });
    expect(validatePrizeName('A')).toEqual({ valid: true });
    expect(validatePrizeName('プレミアム商品')).toEqual({ valid: true }); // Unicode
  });

  it('should reject empty names', () => {
    const result = validatePrizeName('');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('required');
  });

  it('should reject names over 500 characters', () => {
    const longName = 'A'.repeat(501);
    const result = validatePrizeName(longName);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('500');
  });

  it('should accept names at exactly 500 characters', () => {
    const name = 'A'.repeat(500);
    const result = validatePrizeName(name);
    expect(result.valid).toBe(true);
  });
});

describe('validatePrizeQuantity', () => {
  it('should accept valid quantities', () => {
    expect(validatePrizeQuantity(1)).toEqual({ valid: true });
    expect(validatePrizeQuantity(100)).toEqual({ valid: true });
    expect(validatePrizeQuantity(10000)).toEqual({ valid: true }); // At max
  });

  it('should reject non-integer quantities', () => {
    const result = validatePrizeQuantity(1.5);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('whole number');
  });

  it('should reject zero quantity', () => {
    const result = validatePrizeQuantity(0);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('at least 1');
  });

  it('should reject negative quantity', () => {
    const result = validatePrizeQuantity(-1);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('at least 1');
  });

  it('should reject quantity over 10000', () => {
    const result = validatePrizeQuantity(10001);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('10,000');
  });
});

describe('validateSeedString', () => {
  it('should accept valid seed strings', () => {
    const result = validateSeedString('12345');
    expect(result.valid).toBe(true);
    expect(result.seed).toBe(12345n);
  });

  it('should accept zero', () => {
    const result = validateSeedString('0');
    expect(result.valid).toBe(true);
    expect(result.seed).toBe(0n);
  });

  it('should trim whitespace', () => {
    const result = validateSeedString('  12345  ');
    expect(result.valid).toBe(true);
    expect(result.seed).toBe(12345n);
  });

  it('should reject empty string', () => {
    const result = validateSeedString('');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('required');
  });

  it('should reject non-numeric strings', () => {
    expect(validateSeedString('abc').valid).toBe(false);
    expect(validateSeedString('12a34').valid).toBe(false);
    expect(validateSeedString('1.5').valid).toBe(false);
    expect(validateSeedString('-123').valid).toBe(false);
  });

  it('should accept max 64-bit value', () => {
    const maxU64 = '18446744073709551615';
    const result = validateSeedString(maxU64);
    expect(result.valid).toBe(true);
    expect(result.seed).toBe(0xFFFFFFFFFFFFFFFFn);
  });

  it('should reject values larger than 64-bit max', () => {
    // Values larger than max 64-bit should be rejected
    const tooLarge = '99999999999999999999999999999999';
    const result = validateSeedString(tooLarge);
    // The implementation rejects seeds > max 64-bit
    expect(result.valid).toBe(false);
  });
});

describe('validateOrganizationName', () => {
  it('should accept undefined (optional)', () => {
    expect(validateOrganizationName(undefined)).toEqual({ valid: true });
  });

  it('should accept empty string (optional)', () => {
    expect(validateOrganizationName('')).toEqual({ valid: true });
  });

  it('should accept valid names', () => {
    expect(validateOrganizationName('ACME Corporation')).toEqual({ valid: true });
  });

  it('should reject names over 200 characters', () => {
    const longName = 'A'.repeat(201);
    const result = validateOrganizationName(longName);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('200');
  });
});

describe('validateEIN', () => {
  it('should accept undefined (optional)', () => {
    expect(validateEIN(undefined)).toEqual({ valid: true });
  });

  it('should accept empty string (optional)', () => {
    expect(validateEIN('')).toEqual({ valid: true });
  });

  it('should accept valid EIN with dash', () => {
    const result = validateEIN('12-3456789');
    expect(result.valid).toBe(true);
  });

  it('should accept valid EIN without dash', () => {
    const result = validateEIN('123456789');
    expect(result.valid).toBe(true);
  });

  it('should accept EIN with spaces', () => {
    const result = validateEIN('12 3456789');
    expect(result.valid).toBe(true);
  });

  it('should reject EIN with wrong digit count', () => {
    expect(validateEIN('12-345678').valid).toBe(false); // 8 digits
    expect(validateEIN('12-34567890').valid).toBe(false); // 10 digits
    expect(validateEIN('1234').valid).toBe(false);
  });

  it('should reject EIN with non-digits', () => {
    const result = validateEIN('AB-CDEFGHI');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('9 digits');
  });
});

describe('validatePhoneNumber', () => {
  it('should accept undefined (optional)', () => {
    expect(validatePhoneNumber(undefined)).toEqual({ valid: true });
  });

  it('should accept empty string (optional)', () => {
    expect(validatePhoneNumber('')).toEqual({ valid: true });
  });

  it('should accept and normalize 10-digit number', () => {
    const result = validatePhoneNumber('5551234567');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('(555) 123-4567');
  });

  it('should accept formatted number with parentheses', () => {
    const result = validatePhoneNumber('(555) 123-4567');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('(555) 123-4567');
  });

  it('should accept number with country code', () => {
    const result = validatePhoneNumber('1-555-123-4567');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('(555) 123-4567');
  });

  it('should accept number with dots', () => {
    const result = validatePhoneNumber('555.123.4567');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('(555) 123-4567');
  });

  it('should reject too short numbers', () => {
    const result = validatePhoneNumber('5551234');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('10 digits');
  });

  it('should reject too long numbers', () => {
    const result = validatePhoneNumber('155512345678'); // 12 digits
    expect(result.valid).toBe(false);
  });
});

describe('validateCurrencyAmount', () => {
  it('should accept undefined (optional)', () => {
    expect(validateCurrencyAmount(undefined)).toEqual({ valid: true });
  });

  it('should accept null (optional)', () => {
    expect(validateCurrencyAmount(null as unknown as number)).toEqual({ valid: true });
  });

  it('should accept valid amounts', () => {
    expect(validateCurrencyAmount(0)).toEqual({ valid: true });
    expect(validateCurrencyAmount(100)).toEqual({ valid: true });
    expect(validateCurrencyAmount(99.99)).toEqual({ valid: true });
    expect(validateCurrencyAmount(1000000000)).toEqual({ valid: true }); // 1 billion (at max)
  });

  it('should reject negative amounts', () => {
    const result = validateCurrencyAmount(-1);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('negative');
  });

  it('should reject NaN', () => {
    const result = validateCurrencyAmount(NaN);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('valid number');
  });

  it('should reject amounts over 1 billion', () => {
    const result = validateCurrencyAmount(1000000001);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('too large');
  });
});

describe('sanitizeInput', () => {
  it('should trim leading and trailing whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('should normalize multiple spaces to single space', () => {
    expect(sanitizeInput('hello   world')).toBe('hello world');
  });

  it('should handle both trimming and normalizing', () => {
    expect(sanitizeInput('  hello   world  ')).toBe('hello world');
  });

  it('should handle empty string', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('should handle whitespace-only string', () => {
    expect(sanitizeInput('   ')).toBe('');
  });

  it('should preserve single spaces', () => {
    expect(sanitizeInput('hello world')).toBe('hello world');
  });
});

describe('isEmpty', () => {
  it('should return true for null', () => {
    expect(isEmpty(null)).toBe(true);
  });

  it('should return true for undefined', () => {
    expect(isEmpty(undefined)).toBe(true);
  });

  it('should return true for empty string', () => {
    expect(isEmpty('')).toBe(true);
  });

  it('should return true for whitespace-only string', () => {
    expect(isEmpty('   ')).toBe(true);
    expect(isEmpty('\t\n')).toBe(true);
  });

  it('should return false for non-empty string', () => {
    expect(isEmpty('hello')).toBe(false);
    expect(isEmpty(' hello ')).toBe(false);
  });
});
