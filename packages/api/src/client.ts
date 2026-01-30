/**
 * tRPC client configuration
 * Use this to configure the tRPC client in your frontend application
 * @packageDocumentation
 */

import type { AppRouter } from './index';
import SuperJSON from 'superjson';

/**
 * Type-safe tRPC client configuration
 * Import this type in your frontend to ensure type safety
 */
export type { AppRouter };

/**
 * Transformer configuration for the client
 * Must match the server transformer (SuperJSON)
 */
export const transformer = SuperJSON;

/**
 * Default headers for API requests
 * Extend this function to add auth tokens, etc.
 */
export function getHeaders() {
  return {
    'Content-Type': 'application/json',
  };
}
