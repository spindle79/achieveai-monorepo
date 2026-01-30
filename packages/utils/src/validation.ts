/**
 * Validation utilities
 */

/**
 * Validates an email address format
 * @param email - The email address to validate
 * @returns `true` if the email is valid, `false` otherwise
 *
 * @example
 * ```ts
 * isValidEmail('user@example.com'); // true
 * isValidEmail('invalid-email'); // false
 * ```
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates a URL format
 * @param url - The URL to validate
 * @returns `true` if the URL is valid, `false` otherwise
 *
 * @example
 * ```ts
 * isValidUrl('https://example.com'); // true
 * isValidUrl('not-a-url'); // false
 * ```
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks if a value is defined (not null or undefined)
 * @param value - The value to check
 * @returns `true` if the value is defined
 *
 * @example
 * ```ts
 * isDefined('hello'); // true
 * isDefined(null); // false
 * isDefined(undefined); // false
 * ```
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Checks if a string is empty or only whitespace
 * @param value - The string to check
 * @returns `true` if the string is empty or whitespace
 *
 * @example
 * ```ts
 * isEmpty(''); // true
 * isEmpty('  '); // true
 * isEmpty('hello'); // false
 * ```
 */
export function isEmpty(value: string): boolean {
  return value.trim().length === 0;
}
