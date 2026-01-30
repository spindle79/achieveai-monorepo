# @achieveai/api

tRPC 11.8.1 API server with end-to-end type safety for the AchieveAI monorepo.

## Features

- **tRPC 11.8.1** with native React Server Components support
- **SuperJSON** transformer for enhanced type serialization
- **Zod** validation for inputs
- **Type-safe** client/server communication
- **Comprehensive tests** with Vitest

## Usage

### Server Setup (Next.js API Route)

```typescript
// app/api/trpc/[trpc]/route.ts
import { appRouter, createContext } from '@achieveai/api';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';

const handler = (req: Request) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => createContext({ headers: req.headers }),
  });
};

export { handler as GET, handler as POST };
```

### Client Setup

```typescript
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@achieveai/api';
import { transformer } from '@achieveai/api/client';

const trpc = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: '/api/trpc',
      transformer,
    }),
  ],
});

// Use the client
const health = await trpc.health.check.query();
```

## Adding New Endpoints

1. Create a new router in `src/routers/`:

```typescript
// src/routers/user.ts
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';

export const userRouter = router({
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      // Fetch user logic
      return { id: input.id, name: 'User' };
    }),
});
```

2. Add the router to the app router in `src/index.ts`:

```typescript
export const appRouter = router({
  health: healthRouter,
  user: userRouter, // Add here
});
```

3. Add tests in `tests/`:

```typescript
// tests/user.test.ts
import { describe, expect, it } from 'vitest';
import { appRouter } from '../src';
import { createContext } from '../src/trpc';

describe('User Router', () => {
  const caller = appRouter.createCaller(createContext());

  it('should get user by id', async () => {
    const result = await caller.user.get({ id: '123' });
    expect(result.id).toBe('123');
  });
});
```

## Architecture

- `src/trpc.ts` - tRPC initialization and context
- `src/routers/` - Feature-specific routers
- `src/procedures/` - Reusable procedure middleware
- `src/index.ts` - Main app router export
- `src/client.ts` - Client configuration
- `tests/` - Integration tests

## Testing

```bash
pnpm test          # Run tests once
pnpm test:watch    # Run tests in watch mode
```
