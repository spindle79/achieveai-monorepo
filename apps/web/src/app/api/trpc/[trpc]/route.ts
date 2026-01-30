/**
 * tRPC API Route Handler for Next.js 16
 * Handles all tRPC requests via the /api/trpc endpoint
 */

import { appRouter, createContext } from '@achieveai/api';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';

/**
 * Handle tRPC requests
 */
const handler = (req: Request) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => createContext({ headers: req.headers }),
  });
};

export { handler as GET, handler as POST };
