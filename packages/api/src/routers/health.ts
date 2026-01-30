/**
 * Health check router
 * Provides endpoints for service health monitoring
 */

import { publicProcedure, router } from '../trpc';

export const healthRouter = router({
  /**
   * Basic health check endpoint
   * @returns Health status information
   */
  check: publicProcedure.query(() => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }),

  /**
   * Ping endpoint for connectivity testing
   * @returns Simple pong response
   */
  ping: publicProcedure.query(() => {
    return { message: 'pong' };
  }),
});
