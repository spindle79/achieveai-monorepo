# Creating a New API Endpoint

## Overview

All API endpoints are created using tRPC 11.8.1 with full type safety. This guide shows how to add new endpoints to the `@achieveai/api` package.

## Steps

### 1. Create Router File

```bash
cd packages/api/src/routers
touch user.ts
```

### 2. Define Input Schema with Zod

```typescript
import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../trpc';

// Define input schemas
const getUserInput = z.object({
  id: z.string().uuid('Invalid user ID'),
});

const createUserInput = z.object({
  email: z.string().email('Invalid email'),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
});

const updateUserInput = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});
```

### 3. Implement Procedures

```typescript
export const userRouter = router({
  /**
   * Get user by ID
   */
  get: publicProcedure
    .input(getUserInput)
    .query(async ({ input, ctx }) => {
      // TODO: Fetch from database
      return {
        id: input.id,
        email: 'user@example.com',
        name: 'John Doe',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }),

  /**
   * List all users with pagination
   */
  list: publicProcedure
    .input(
      z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(10),
      })
    )
    .query(async ({ input, ctx }) => {
      // TODO: Fetch from database with pagination
      return {
        items: [],
        total: 0,
        page: input.page,
        limit: input.limit,
      };
    }),

  /**
   * Create new user
   */
  create: publicProcedure
    .input(createUserInput)
    .mutation(async ({ input, ctx }) => {
      // TODO: Save to database
      return {
        id: crypto.randomUUID(),
        ...input,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }),

  /**
   * Update user
   */
  update: protectedProcedure
    .input(updateUserInput)
    .mutation(async ({ input, ctx }) => {
      // TODO: Update in database
      return {
        id: input.id,
        email: input.email || 'user@example.com',
        name: input.name || 'John Doe',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }),

  /**
   * Delete user
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      // TODO: Delete from database
      return { success: true };
    }),
});
```

### 4. Add Router to App Router

```typescript
// packages/api/src/index.ts
import { userRouter } from './routers/user';

export const appRouter = router({
  health: healthRouter,
  user: userRouter, // Add here
});
```

### 5. Write Tests

```bash
cd packages/api/tests
touch user.test.ts
```

```typescript
import { describe, expect, it } from 'vitest';
import { appRouter } from '../src';
import { createContext } from '../src/trpc';

describe('User Router', () => {
  const caller = appRouter.createCaller(createContext());

  describe('get', () => {
    it('should return user by id', async () => {
      const user = await caller.user.get({ id: crypto.randomUUID() });

      expect(user).toMatchObject({
        id: expect.any(String),
        email: expect.any(String),
        name: expect.any(String),
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });

    it('should throw error for invalid id', async () => {
      await expect(
        caller.user.get({ id: 'invalid' })
      ).rejects.toThrow('Invalid user ID');
    });
  });

  describe('create', () => {
    it('should create new user', async () => {
      const input = {
        email: 'test@example.com',
        name: 'Test User',
      };

      const user = await caller.user.create(input);

      expect(user).toMatchObject({
        id: expect.any(String),
        ...input,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });

    it('should validate email', async () => {
      await expect(
        caller.user.create({ email: 'invalid', name: 'Test' })
      ).rejects.toThrow('Invalid email');
    });
  });
});
```

### 6. Run Tests

```bash
cd packages/api
pnpm test
```

### 7. Use in Frontend

The endpoint is now automatically type-safe in your Next.js app:

```tsx
'use client';

import { trpc } from '@/lib/trpc';

export function UserProfile({ userId }: { userId: string }) {
  // Query
  const { data: user, isLoading } = trpc.user.get.useQuery({ id: userId });

  // Mutation
  const updateUser = trpc.user.update.useMutation({
    onSuccess: () => {
      console.log('User updated!');
    },
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <button
        onClick={() =>
          updateUser.mutate({
            id: userId,
            name: 'New Name',
          })
        }
      >
        Update Name
      </button>
    </div>
  );
}
```

## Best Practices

### Input Validation
- Always use Zod for input validation
- Provide helpful error messages
- Validate at API boundary
- Use strict validation rules

### Error Handling
```typescript
import { TRPCError } from '@trpc/server';

publicProcedure
  .input(input)
  .query(async ({ input }) => {
    const user = await db.user.findUnique({ where: { id: input.id } });

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    return user;
  });
```

### Using Context
```typescript
// Add data to context
export function createContext(opts?: { headers?: Headers }) {
  return {
    headers: opts?.headers,
    db: prisma, // Add database
    session: null, // Add user session
  };
}

// Use in procedure
protectedProcedure
  .input(input)
  .query(async ({ input, ctx }) => {
    // ctx.db, ctx.session available here
    const user = await ctx.db.user.findUnique({
      where: { id: ctx.session.userId },
    });
    return user;
  });
```

### Middleware
```typescript
// Create auth middleware
const authMiddleware = t.middleware(async ({ ctx, next }) => {
  const token = ctx.headers?.get('authorization');

  if (!token) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }

  const session = await verifyToken(token);

  return next({
    ctx: {
      ...ctx,
      session,
    },
  });
});

// Use middleware
export const protectedProcedure = publicProcedure.use(authMiddleware);
```

### Response Types
```typescript
// Define return type
interface UserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

publicProcedure
  .input(input)
  .query(async ({ input }): Promise<UserResponse> => {
    // TypeScript will enforce this return type
    return {
      id: input.id,
      email: 'user@example.com',
      name: 'John Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });
```

### Pagination
```typescript
const paginationInput = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.enum(['createdAt', 'name']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

publicProcedure
  .input(paginationInput)
  .query(async ({ input }) => {
    const skip = (input.page - 1) * input.limit;

    const [items, total] = await Promise.all([
      db.user.findMany({
        skip,
        take: input.limit,
        orderBy: { [input.sortBy]: input.sortOrder },
      }),
      db.user.count(),
    ]);

    return {
      items,
      total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(total / input.limit),
    };
  });
```

## Common Patterns

### Batch Queries
```typescript
getBatch: publicProcedure
  .input(z.object({ ids: z.array(z.string().uuid()) }))
  .query(async ({ input }) => {
    const users = await db.user.findMany({
      where: { id: { in: input.ids } },
    });
    return users;
  }),
```

### Optimistic Updates
```tsx
const utils = trpc.useUtils();

const updateUser = trpc.user.update.useMutation({
  onMutate: async (newData) => {
    // Cancel outgoing queries
    await utils.user.get.cancel({ id: newData.id });

    // Snapshot previous value
    const previous = utils.user.get.getData({ id: newData.id });

    // Optimistically update
    utils.user.get.setData({ id: newData.id }, (old) => ({
      ...old!,
      ...newData,
    }));

    return { previous };
  },
  onError: (err, newData, context) => {
    // Rollback on error
    utils.user.get.setData({ id: newData.id }, context?.previous);
  },
  onSettled: (data, error, variables) => {
    // Refetch after mutation
    utils.user.get.invalidate({ id: variables.id });
  },
});
```

### Subscriptions (Advanced)
```typescript
// For real-time updates, use tRPC subscriptions
onUserUpdate: publicProcedure
  .input(z.object({ userId: z.string() }))
  .subscription(async function* ({ input }) {
    // Yield updates as they happen
    // This requires WebSocket setup
  }),
```

## Testing Tips

- Test both success and error cases
- Test input validation
- Mock database calls
- Test with different user permissions
- Use realistic test data
