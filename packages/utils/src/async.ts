/**
 * Async utilities
 */

import type { Result } from '@achieveai/types';

/**
 * Wraps an async function to return a Result type instead of throwing
 * @param promise - The promise to wrap
 * @returns A Result with either success data or error
 *
 * @example
 * ```ts
 * const result = await tryCatch(fetchUser('123'));
 * if (result.success) {
 *   console.log(result.data);
 * } else {
 *   console.error(result.error);
 * }
 * ```
 */
export async function tryCatch<T>(promise: Promise<T>): Promise<Result<T, Error>> {
  try {
    const data = await promise;
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }
}

/**
 * Delays execution for a specified number of milliseconds
 * @param ms - The number of milliseconds to delay
 * @returns A promise that resolves after the delay
 *
 * @example
 * ```ts
 * await sleep(1000); // Wait 1 second
 * ```
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries an async function a specified number of times
 * @param fn - The async function to retry
 * @param maxRetries - Maximum number of retry attempts
 * @param delayMs - Delay between retries in milliseconds
 * @returns The result of the function
 *
 * @example
 * ```ts
 * const data = await retry(() => fetchData(), 3, 1000);
 * ```
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (i < maxRetries) {
        await sleep(delayMs);
      }
    }
  }

  throw lastError!;
}

/**
 * Debounces an async function
 * @param fn - The async function to debounce
 * @param delayMs - The debounce delay in milliseconds
 * @returns A debounced version of the function
 *
 * @example
 * ```ts
 * const debouncedSearch = debounce(searchApi, 300);
 * debouncedSearch('query');
 * ```
 */
export function debounce<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeoutId: NodeJS.Timeout | undefined;

  return (...args: Parameters<T>) => {
    return new Promise((resolve) => {
      if (timeoutId) clearTimeout(timeoutId);

      timeoutId = setTimeout(async () => {
        resolve(await fn(...args));
      }, delayMs);
    });
  };
}
