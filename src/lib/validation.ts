/**
 * Shared validation utility functions.
 * Pure functions — no side effects, no external imports.
 * Used across registration, profile editing, session creation, and feed posting.
 */

/**
 * Validates a user display name.
 * Must be between 2 and 50 characters (inclusive).
 * Returns an error string if invalid, null if valid.
 * Satisfies Requirements 1.5 and 3.3.
 */
export function validateDisplayName(name: string): string | null {
  if (name.length < 2) {
    return 'Display name must be at least 2 characters.';
  }
  if (name.length > 50) {
    return 'Display name must be 50 characters or fewer.';
  }
  return null;
}

/**
 * Validates a community feed post body.
 * Trims whitespace before checking. Must be between 1 and 500 characters.
 * Returns an error string if invalid, null if valid.
 * Satisfies Requirements 6.2 and 6.3.
 */
export function validatePostBody(body: string): string | null {
  const trimmed = body.trim();
  if (trimmed.length < 1) {
    return 'Post body cannot be empty.';
  }
  if (trimmed.length > 500) {
    return 'Post body must be 500 characters or fewer.';
  }
  return null;
}

/**
 * Validates session scheduling inputs.
 * - scheduledAt must be in the future (after the current time).
 * - maxPlayers must be an integer between 2 and 10 (inclusive).
 * Returns an error string describing the first violation found, null if both are valid.
 * Satisfies Requirements 4.2 and 4.3.
 */
export function validateSessionInputs(
  scheduledAt: Date,
  maxPlayers: number
): string | null {
  if (scheduledAt <= new Date()) {
    return 'Session date and time must be in the future.';
  }
  if (maxPlayers < 2 || maxPlayers > 10) {
    return 'Maximum players must be between 2 and 10.';
  }
  return null;
}

/**
 * Validates a basic email address format.
 * Checks that the string contains "@" and at least one "." after the "@".
 * Returns an error string if the format is invalid, null if valid.
 * Satisfies Requirement 1.4.
 */
export function validateEmail(email: string): string | null {
  const atIndex = email.indexOf('@');
  if (atIndex < 1) {
    return 'Please enter a valid email address.';
  }
  const afterAt = email.slice(atIndex + 1);
  if (!afterAt.includes('.')) {
    return 'Please enter a valid email address.';
  }
  return null;
}

/**
 * Validates a user password.
 * Password must be at least 8 characters long.
 * Returns an error string if the password is too short, null if valid.
 * Satisfies Requirement 1.3.
 */
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return null;
}
