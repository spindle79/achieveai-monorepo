# Prisma ORM with Postgres

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `prisma`: v6.2.0 (tested)
- `@prisma/client`: v6.2.0 (tested)

## Overview

Prisma is a next-generation ORM that provides a type-safe database client, declarative migrations, and powerful query builder for Postgres (and other databases).

**Use this when:**
- You want full control over database schema and migrations
- You prefer writing schema in Prisma's DSL
- You need advanced query capabilities (complex joins, aggregations)
- You want excellent TypeScript integration

**Skip this if:**
- You prefer auto-generated APIs (use Supabase)
- You need real-time subscriptions out of the box
- You want to avoid managing migrations

## Prerequisites

- [ ] Postgres database available (local or hosted)
- [ ] Database connection string ready
- [ ] Node.js 18+ installed

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/database/` - New package for Prisma schema and client
- `packages/api/src/` - Import Prisma client in tRPC procedures
- `packages/types/` - Optional: Export Prisma types

**Key decision:** Create a dedicated `@achieveai/database` package to house Prisma schema, migrations, and client. This allows multiple packages/apps to share the same database client.

## Integration Steps

### 1. Create Database Package

```bash
mkdir -p packages/database
cd packages/database
pnpm init
```

**Edit:** `packages/database/package.json`
```json
{
  "name": "@achieveai/database",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^6.2.0"
  },
  "devDependencies": {
    "prisma": "^6.2.0",
    "typescript": "^5.7.0"
  }
}
```

### 2. Initialize Prisma

```bash
cd packages/database
pnpm add -D prisma
pnpm add @prisma/client
npx prisma init
```

This creates:
- `prisma/schema.prisma` - Database schema
- `.env` - Environment variables

### 3. Configure Database Connection

**Edit:** `packages/database/.env`
```bash
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
```

**For production:** Use environment-specific URLs

**Popular hosted options:**
- [Neon](https://neon.tech) - Serverless Postgres
- [Supabase](https://supabase.com) - Can use Prisma with Supabase Postgres
- [Railway](https://railway.app) - Easy Postgres deployment
- [Render](https://render.com) - Managed Postgres

### 4. Define Schema

**Edit:** `packages/database/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  posts     Post[]

  @@map("users")
}

model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?
  published Boolean  @default(false)
  authorId  String   @map("author_id")
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("posts")
}
```

**See:** [Prisma Schema Reference](https://www.prisma.io/docs/orm/reference/prisma-schema-reference)

### 5. Create Initial Migration

```bash
cd packages/database
pnpm db:migrate
# Enter migration name: "initial_schema"
```

This creates:
- `prisma/migrations/` - Migration files
- Applies migration to database
- Generates Prisma Client

### 6. Create Database Client

**Location:** `packages/database/src/index.ts`

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export * from '@prisma/client';
```

**Why global caching?** Prevents hot-reload in development from creating too many Prisma clients.

### 7. Add to Monorepo Workspace

**Edit:** `pnpm-workspace.yaml` (workspace root)
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'packages/database' # Should already be included by packages/*
```

### 8. Use in API Package

**Install dependency:**
```bash
pnpm add @achieveai/database --filter @achieveai/api
```

**Create router:** `packages/api/src/routers/users.ts`
```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { prisma } from '@achieveai/database';

export const usersRouter = router({
  list: publicProcedure.query(async () => {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: { posts: true },
    });
  }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return prisma.user.findUniqueOrThrow({
        where: { id: input.id },
        include: { posts: true },
      });
    }),

  create: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return prisma.user.create({
        data: input,
      });
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return prisma.user.update({
        where: { id },
        data,
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await prisma.user.delete({
        where: { id: input.id },
      });
      return { success: true };
    }),
});
```

### 9. Use in Frontend

**Same as before with tRPC:**
```typescript
'use client';

import { trpc } from '@/lib/trpc';

export default function UsersPage() {
  const { data: users } = trpc.users.list.useQuery();

  return (
    <div>
      {users?.map((user) => (
        <div key={user.id}>
          {user.name} - {user.posts.length} posts
        </div>
      ))}
    </div>
  );
}
```

### 10. Add Turbo Configuration

**Edit:** `turbo.json` (workspace root)
```json
{
  "pipeline": {
    "db:generate": {
      "cache": false
    },
    "db:migrate": {
      "cache": false
    },
    "build": {
      "dependsOn": ["^build", "db:generate"],
      "outputs": [".next/**", "dist/**"]
    }
  }
}
```

### 11. Seeding (Optional)

**Create:** `packages/database/prisma/seed.ts`
```typescript
import { prisma } from '../src';

async function main() {
  const user = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice',
      posts: {
        create: [
          { title: 'First Post', content: 'Hello World!' },
        ],
      },
    },
  });

  console.log('Created user:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

**Add to package.json:**
```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  },
  "devDependencies": {
    "tsx": "^4.19.0"
  }
}
```

**Run seed:**
```bash
npx prisma db seed
```

**See:** [Seeding](https://www.prisma.io/docs/orm/prisma-migrate/workflows/seeding)

## Security Considerations

- [x] Database URL in environment variables
- [x] Use parameterized queries (built-in with Prisma)
- [ ] Implement row-level security at application layer
- [ ] Validate all inputs with Zod
- [ ] Use database connection pooling for production
- [ ] Set up read replicas for scaling reads

**See:** [Prisma Best Practices](https://www.prisma.io/docs/orm/prisma-client/deployment/best-practices)

## Testing Strategy

### Unit Tests

```typescript
// packages/api/tests/routers/users.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { appRouter } from '../src';
import { prisma } from '@achieveai/database';

describe('Users Router', () => {
  beforeEach(async () => {
    // Clean database before each test
    await prisma.user.deleteMany();
  });

  afterEach(async () => {
    await prisma.$disconnect();
  });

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

- Test complex queries with joins
- Test transactions
- Test cascading deletes
- Test unique constraints

### Manual Testing

- [ ] Run migrations in development
- [ ] Use Prisma Studio to inspect data: `pnpm db:studio`
- [ ] Test CRUD operations through tRPC
- [ ] Verify cascading behavior

## Common Issues & Solutions

### Issue 1: "Prisma Client not generated"

**Symptom:** Import errors or type errors

**Solution:** Run `pnpm db:generate` in the database package

### Issue 2: Migration Conflicts

**Symptom:** Migration fails with conflicts

**Solution:**
- Reset database: `npx prisma migrate reset`
- Or create new migration: `npx prisma migrate dev`

### Issue 3: Too Many Connections

**Symptom:** Database connection errors in development

**Solution:** Ensure Prisma client is cached globally (see step 6)

## Monitoring & Observability

**Monitor:**
- Query performance (Prisma logs)
- Connection pool usage
- Slow query logs
- Database size

**Use Prisma logging:**
```typescript
new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'stdout', level: 'error' },
  ],
});

prisma.$on('query', (e) => {
  console.log('Query: ' + e.query);
  console.log('Duration: ' + e.duration + 'ms');
});
```

**See:** [Prisma Logging](https://www.prisma.io/docs/orm/prisma-client/observability-and-logging/logging)

## Performance Considerations

- Use indexes for frequently queried fields
- Implement pagination: `skip` and `take`
- Use `select` to fetch only needed fields
- Batch queries with `findMany` instead of multiple `findUnique`
- Use database connection pooling (Prisma Data Proxy or PgBouncer)
- Cache results with TanStack Query

**See:** [Prisma Performance](https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance)

## Rollback Strategy

1. Remove database package from dependencies
2. Remove Prisma client imports
3. Delete `packages/database/` directory
4. Update turborepo configuration
5. Export data if needed: `npx prisma db pull` then use dump tools

## References

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma Schema Reference](https://www.prisma.io/docs/orm/reference/prisma-schema-reference)
- [Prisma Client API](https://www.prisma.io/docs/orm/prisma-client)
- [Migrations](https://www.prisma.io/docs/orm/prisma-migrate)
- [Best Practices](https://www.prisma.io/docs/orm/prisma-client/deployment/best-practices)

## Maintenance Notes

**Watch for:**
- Prisma major version updates
- Database schema changes requiring migrations
- Postgres version compatibility
- Connection pooling strategies

**Update this template when:**
- Prisma releases breaking changes
- New Prisma features added
- Migration workflow improves
