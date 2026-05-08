# Supabase Database Integration

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `@supabase/supabase-js`: v2.45.0 (tested)
- `@supabase/ssr`: v0.5.1 (tested, for Next.js)

## Overview

Supabase provides a Postgres database with auto-generated REST and GraphQL APIs, real-time subscriptions, Row Level Security (RLS), and built-in auth integration.

**Use this when:**
- You want a fully managed Postgres database
- You need real-time data subscriptions
- You want auto-generated, type-safe APIs
- You need built-in auth and RLS

**Skip this if:**
- You need full control over database schema migrations
- You prefer writing SQL migrations manually (use Prisma)
- You don't need real-time features

## Prerequisites

- [ ] Supabase project created at https://supabase.com
- [ ] Database initialized
- [ ] Connection string and keys available

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/lib/supabase/` - Client utilities (if using directly)
- `packages/api/src/db/` - Database queries (if wrapping in tRPC)
- `packages/types/src/database.types.ts` - Generated database types
- `packages/config/` - Optional: Shared Supabase config

**Key decision:** Supabase can be used directly from frontend or wrapped in tRPC for additional type safety and business logic. For this monorepo, we recommend using Supabase through tRPC procedures to maintain consistency with the API layer.

## Integration Steps

### 1. Install Dependencies

```bash
pnpm add @supabase/supabase-js @supabase/ssr --filter web
# If using from API package:
pnpm add @supabase/supabase-js --filter @achieveai/api
```

### 2. Configure Environment Variables

**Add to:** `.env.local` and `.env.example`

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key # Server-side only, DO NOT expose to client
```

### 3. Generate TypeScript Types

**Install Supabase CLI:**
```bash
pnpm add -D supabase --workspace-root
```

**Login and link project:**
```bash
npx supabase login
npx supabase link --project-ref your-project-ref
```

**Generate types:**
```bash
npx supabase gen types typescript --linked > packages/types/src/database.types.ts
```

**Add script to:** `package.json` (workspace root)
```json
{
  "scripts": {
    "db:types": "supabase gen types typescript --linked > packages/types/src/database.types.ts"
  }
}
```

**See:** [Supabase CLI](https://supabase.com/docs/guides/cli)

### 4. Create Database Client Utility

**Location:** `packages/api/src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@achieveai/types/database.types';

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // Use service role for server-side
  {
    auth: {
      persistSession: false, // Disable for server-side
    },
  }
);
```

### 5. Create tRPC Procedures

**Location:** `packages/api/src/routers/users.ts`

```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { supabase } from '../lib/supabase';

export const usersRouter = router({
  list: publicProcedure.query(async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', input.id)
        .single();

      if (error) throw new Error(error.message);
      return data;
    }),

  create: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from('users')
        .insert(input)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', input.id);

      if (error) throw new Error(error.message);
      return { success: true };
    }),
});
```

### 6. Use in Frontend

**Location:** `apps/web/src/app/users/page.tsx`

```typescript
'use client';

import { trpc } from '@/lib/trpc';

export default function UsersPage() {
  const { data: users, isLoading } = trpc.users.list.useQuery();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Users</h1>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

### 7. Set Up Row Level Security (RLS)

**In Supabase SQL Editor:**

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own data
CREATE POLICY "Users can read own data"
ON users FOR SELECT
USING (auth.uid() = id);

-- Policy: Users can update their own data
CREATE POLICY "Users can update own data"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Policy: Anyone can read public profiles
CREATE POLICY "Public profiles are viewable"
ON users FOR SELECT
USING (is_public = true);
```

**See:** [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

### 8. Real-time Subscriptions (Optional)

**Frontend with real-time:**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function RealtimeUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    // Initial fetch
    supabase.from('users').select('*').then(({ data }) => {
      setUsers(data || []);
    });

    // Subscribe to changes
    const channel = supabase
      .channel('users-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Change received!', payload);
          // Update local state based on payload
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return <div>{/* Render users */}</div>;
}
```

**See:** [Realtime Documentation](https://supabase.com/docs/guides/realtime)

### 9. Database Migrations

**Create migration:**
```bash
npx supabase migration new create_users_table
```

**Edit migration file:**
```sql
-- supabase/migrations/20260130_create_users_table.sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

**Apply migrations:**
```bash
npx supabase db push
```

**See:** [Database Migrations](https://supabase.com/docs/guides/cli/local-development#database-migrations)

## Security Considerations

- [x] RLS enabled on all tables
- [x] Service role key only used server-side
- [x] Anon key used for client-side (respects RLS)
- [ ] Validate all user inputs with Zod
- [ ] Implement rate limiting
- [ ] Use parameterized queries (built-in with Supabase)

**See:** [Supabase Security](https://supabase.com/docs/guides/platform/going-into-prod#security)

## Testing Strategy

### Unit Tests

```typescript
// packages/api/tests/routers/users.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { appRouter } from '../src';

describe('Users Router', () => {
  it('should create user', async () => {
    const caller = appRouter.createCaller({});
    const user = await caller.users.create({
      email: 'test@example.com',
      name: 'Test User',
    });

    expect(user.email).toBe('test@example.com');
  });
});
```

### Integration Tests

- Test CRUD operations
- Test RLS policies
- Test real-time subscriptions
- Test error handling

### Manual Testing

- [ ] Create records via Supabase Studio
- [ ] Query data through tRPC
- [ ] Test RLS policies with different users
- [ ] Verify real-time updates
- [ ] Test migrations in development

## Common Issues & Solutions

### Issue 1: "Row Level Security" Policy Violation

**Symptom:** Queries return empty or fail with RLS error

**Solution:**
- Ensure RLS policies exist for the operation
- Use service role key for admin operations
- Check auth context is passed correctly

### Issue 2: Type Mismatches

**Symptom:** TypeScript errors with Supabase queries

**Solution:** Regenerate types with `pnpm db:types` after schema changes

### Issue 3: Real-time Not Working

**Symptom:** Subscriptions don't receive updates

**Solution:**
- Enable replication for the table in Supabase Dashboard
- Check channel subscription status
- Verify RLS policies allow SELECT

## Monitoring & Observability

**Supabase Dashboard provides:**
- Query performance metrics
- Database size and connections
- Real-time connections
- Slow query logs

**Monitor:**
- Query response times
- Connection pool usage
- RLS policy performance
- Real-time subscription count

## Performance Considerations

- Use indexes for frequently queried columns
- Implement pagination for large datasets
- Cache query results with TanStack Query
- Use database functions for complex operations
- Monitor connection pool size
- Use `explain analyze` for slow queries

**See:** [Supabase Performance](https://supabase.com/docs/guides/platform/performance)

## Rollback Strategy

1. Remove Supabase client utilities
2. Remove tRPC procedures using Supabase
3. Uninstall packages
4. Remove environment variables
5. Export data if needed (Supabase Dashboard > Database > Backups)

## References

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Database Migrations](https://supabase.com/docs/guides/cli/local-development)
- [Realtime](https://supabase.com/docs/guides/realtime)

## Maintenance Notes

**Watch for:**
- @supabase/supabase-js major updates
- Database schema changes requiring type regeneration
- RLS policy updates
- Postgres version updates

**Update this template when:**
- Supabase client library changes significantly
- New features added (e.g., edge functions)
- Best practices evolve
