/**
 * tRPC client configuration with React Query integration
 * Supports React Server Components (RSC) with tRPC 11
 */

import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@achieveai/api';

/**
 * Typed tRPC React hooks
 */
export const trpc = createTRPCReact<AppRouter>();
