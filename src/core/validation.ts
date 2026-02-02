/**
 * Input Validation Utilities
 *
 * Provides validation functions for participant and prize data,
 * matching the validation logic from the Swift implementation.
 */

/**
 * RFC 5322 compliant email regex
 * This is a practical regex that handles most common email formats.
 */
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Validate an email address
 */
export function validateEmail(email: string): boolean {
  if (!email || email.length === 0) {
    return false;
  }
  if (email.length > 254) {
    return false;
  }
  return EMAIL_REGEX.test(email);
}

/**
 * Validate a participant name
 */
export function validateParticipantName(name: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, error: 'Name is required' };
  }

  if (trimmed.length < 1) {
    return { valid: false, error: 'Name must be at least 1 character' };
  }

  if (trimmed.length > 200) {
    return { valid: false, error: 'Name must be less than 200 characters' };
  }

  return { valid: true };
}

/**
 * Validate an optional participant email
 */
export function validateParticipantEmail(email: string | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!email || email.trim() === '') {
    return { valid: true }; // Email is optional
  }

  if (!validateEmail(email.trim())) {
    return { valid: false, error: 'Invalid email format' };
  }

  return { valid: true };
}

/**
 * Validate an optional external ID
 */
export function validateExternalId(id: string | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!id || id.trim() === '') {
    return { valid: true }; // External ID is optional
  }

  if (id.length > 100) {
    return { valid: false, error: 'External ID must be less than 100 characters' };
  }

  return { valid: true };
}

/**
 * Validate a prize name
 */
export function validatePrizeName(name: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, error: 'Prize name is required' };
  }

  if (trimmed.length > 500) {
    return { valid: false, error: 'Prize name must be less than 500 characters' };
  }

  return { valid: true };
}

/**
 * Validate prize quantity
 */
export function validatePrizeQuantity(quantity: number): {
  valid: boolean;
  error?: string;
} {
  if (!Number.isInteger(quantity)) {
    return { valid: false, error: 'Quantity must be a whole number' };
  }

  if (quantity < 1) {
    return { valid: false, error: 'Quantity must be at least 1' };
  }

  if (quantity > 10000) {
    return { valid: false, error: 'Quantity must be less than 10,000' };
  }

  return { valid: true };
}

/**
 * Validate a reproducibility seed string
 */
export function validateSeedString(seedStr: string): {
  valid: boolean;
  seed?: bigint;
  error?: string;
} {
  const trimmed = seedStr.trim();

  if (!trimmed) {
    return { valid: false, error: 'Seed is required' };
  }

  // Check if it's a valid number string
  if (!/^\d+$/.test(trimmed)) {
    return { valid: false, error: 'Seed must be a positive integer' };
  }

  try {
    const seed = BigInt(trimmed);

    // Check if seed is within valid range (64-bit unsigned)
    if (seed < 0n) {
      return { valid: false, error: 'Seed must be a positive number' };
    }

    if (seed > 0xFFFFFFFFFFFFFFFFn) {
      return { valid: false, error: 'Seed is too large (max 64-bit)' };
    }

    return { valid: true, seed };
  } catch {
    return { valid: false, error: 'Invalid seed format' };
  }
}

/**
 * Validate compliance organization name
 */
export function validateOrganizationName(name: string | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!name || name.trim() === '') {
    return { valid: true }; // Optional
  }

  if (name.length > 200) {
    return { valid: false, error: 'Organization name must be less than 200 characters' };
  }

  return { valid: true };
}

/**
 * Validate a US Federal EIN (Employer Identification Number)
 * Format: XX-XXXXXXX
 */
export function validateEIN(ein: string | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!ein || ein.trim() === '') {
    return { valid: true }; // Optional
  }

  // Allow with or without dash
  const cleaned = ein.replace(/[-\s]/g, '');

  if (!/^\d{9}$/.test(cleaned)) {
    return { valid: false, error: 'EIN must be 9 digits (format: XX-XXXXXXX)' };
  }

  return { valid: true };
}

/**
 * Validate a US phone number
 * Accepts various formats, normalizes to (XXX) XXX-XXXX
 */
export function validatePhoneNumber(phone: string | undefined): {
  valid: boolean;
  normalized?: string;
  error?: string;
} {
  if (!phone || phone.trim() === '') {
    return { valid: true }; // Optional
  }

  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');

  // Handle country code
  let normalized = digits;
  if (digits.length === 11 && digits.startsWith('1')) {
    normalized = digits.slice(1);
  }

  if (normalized.length !== 10) {
    return { valid: false, error: 'Phone number must be 10 digits' };
  }

  // Format as (XXX) XXX-XXXX
  const formatted = `(${normalized.slice(0, 3)}) ${normalized.slice(3, 6)}-${normalized.slice(6)}`;

  return { valid: true, normalized: formatted };
}

/**
 * Validate a currency amount
 */
export function validateCurrencyAmount(amount: number | undefined): {
  valid: boolean;
  error?: string;
} {
  if (amount === undefined || amount === null) {
    return { valid: true }; // Optional
  }

  if (typeof amount !== 'number' || isNaN(amount)) {
    return { valid: false, error: 'Must be a valid number' };
  }

  if (amount < 0) {
    return { valid: false, error: 'Amount cannot be negative' };
  }

  if (amount > 1000000000) {
    return { valid: false, error: 'Amount is too large' };
  }

  return { valid: true };
}

/**
 * Sanitize input string by trimming and normalizing whitespace
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

/**
 * Check if a value is empty (null, undefined, or empty string)
 */
export function isEmpty(value: string | null | undefined): boolean {
  return value === null || value === undefined || value.trim() === '';
}
