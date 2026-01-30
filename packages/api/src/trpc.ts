/**
 * tRPC initialization and context setup
 * This file contains the core tRPC configuration for the API
 */

import { initTRPC } from '@trpc/server';
import SuperJSON from 'superjson';

/**
 * Context type for tRPC procedures
 * Extend this interface to add user auth, database connections, etc.
 */
export interface Context {
  /**
   * Request headers (useful for auth tokens)
   */
  headers?: Headers;
}

/**
 * Create context for tRPC requests
 * @param opts - Context options
 * @returns The context object
 */
export function createContext(opts?: { headers?: Headers }): Context {
  return {
    headers: opts?.headers,
  };
}

/**
 * Initialize tRPC with SuperJSON transformer for enhanced type safety
 */
const t = initTRPC.context<Context>().create({
  transformer: SuperJSON,
  errorFormatter({ shape }) {
    return shape;
  },
});

/**
 * Export reusable router and procedure helpers
 */
export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Middleware for authenticated procedures
 * @example
 * ```ts
 * export const protectedProcedure = publicProcedure.use(authMiddleware);
 * ```
 */
export const authMiddleware = t.middleware(async ({ ctx, next }) => {
  // TODO: Implement authentication logic
  // For now, this is a placeholder
  // You can check ctx.headers for auth tokens

  return next({
    ctx: {
      ...ctx,
      // Add user data here after authentication
    },
  });
});

/**
 * Protected procedure that requires authentication
 * Extend this when implementing auth
 */
export const protectedProcedure = publicProcedure.use(authMiddleware);
