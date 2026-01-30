/**
 * Main tRPC API router
 * Exports the app router and type definitions for client use
 * @packageDocumentation
 */

import { router } from './trpc';
import { healthRouter } from './routers/health';

/**
 * Main application router
 * Add new routers here as you build features
 */
export const appRouter = router({
  health: healthRouter,
});

/**
 * Export type definition of the API
 * This is used by the tRPC client for end-to-end type safety
 */
export type AppRouter = typeof appRouter;

/**
 * Re-export commonly used items
 */
export { createContext } from './trpc';
export type { Context } from './trpc';
