# Skill: add-api

Creates a new tRPC API endpoint with full type safety and testing.

## Usage

```bash
/add-api <feature-name>
```

## Examples

```bash
/add-api user
/add-api todo
/add-api product
```

## What This Skill Does

1. **Creates a new tRPC router** with proper structure
2. **Implements CRUD operations** with Zod validation
3. **Adds comprehensive tests** for all endpoints
4. **Updates the app router** to include new routes
5. **Shows frontend usage examples** with type safety

## Instructions for AI

When this skill is invoked:

### Step 1: Load the Workflow
Read and follow `.ai/workflows/creating-api-endpoint.md` precisely.

### Step 2: Gather Requirements

Ask the user:
```
1. What operations do you need?
   □ get (by ID)
   □ list (with pagination)
   □ create
   □ update
   □ delete
   □ Other: _______

2. What are the main data fields?
   Example: id, name, email, createdAt

3. Which operations require authentication?
   □ All operations
   □ Only mutations (create, update, delete)
   □ Only specific ones: _______
   □ None (public API)

4. Any special validation rules?
   (email format, string length, number ranges, etc.)
```

### Step 3: Execute the Workflow

Follow `.ai/workflows/creating-api-endpoint.md` step-by-step:

1. **Create router file**: `packages/api/src/routers/[feature].ts`
2. **Define Zod schemas** for input validation
3. **Implement procedures**:
   - Use `publicProcedure` for public endpoints
   - Use `protectedProcedure` for authenticated endpoints
4. **Add to app router**: Update `packages/api/src/index.ts`
5. **Write tests**: `packages/api/tests/[feature].test.ts`
6. **Run tests**: Ensure all pass

### Step 4: Implementation Template

```typescript
// packages/api/src/routers/[feature].ts
import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../trpc';

// Input schemas
const get[Feature]Input = z.object({
  id: z.string().uuid(),
});

const create[Feature]Input = z.object({
  // Define fields with validation
});

export const [feature]Router = router({
  get: publicProcedure
    .input(get[Feature]Input)
    .query(async ({ input, ctx }) => {
      // Implementation
    }),

  list: publicProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(10),
    }))
    .query(async ({ input, ctx }) => {
      // Implementation with pagination
    }),

  create: protectedProcedure
    .input(create[Feature]Input)
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),

  // Add other operations...
});
```

### Step 5: Verify Implementation

```bash
# Type check
cd packages/api
pnpm type-check

# Run tests
pnpm test

# Verify API is exported
grep "[feature]Router" src/index.ts
```

### Step 6: Show Frontend Usage

Provide example code:

```typescript
'use client';
import { trpc } from '@/lib/trpc';

export function [Feature]Example() {
  // Query example
  const { data, isLoading } = trpc.[feature].get.useQuery({
    id: '123'
  });

  // Mutation example
  const create = trpc.[feature].create.useMutation({
    onSuccess: () => {
      console.log('Created successfully!');
    },
  });

  return (
    <div>
      {isLoading ? 'Loading...' : <pre>{JSON.stringify(data, null, 2)}</pre>}
      <button onClick={() => create.mutate({ /* data */ })}>
        Create New
      </button>
    </div>
  );
}
```

### Step 7: Provide Summary

Report to user:
```
✅ API Router created: [feature]Router
📁 Location: packages/api/src/routers/[feature].ts
🧪 Tests: packages/api/tests/[feature].test.ts
🔌 Available endpoints:
  - trpc.[feature].get
  - trpc.[feature].list
  - trpc.[feature].create
  - trpc.[feature].update
  - trpc.[feature].delete

Type-safe usage:
[Show code example]

Next steps:
- Implement database logic (TODO comments added)
- Add more validation rules if needed
- Use in your frontend components
```

## Related Workflows

- `.ai/workflows/creating-api-endpoint.md` - Main workflow
- `.ai/coding-standards.md` - API design patterns
- `.ai/testing-guide.md` - API testing patterns

## Related Skills

- `/add-test` - Add more tests
- `/add-component` - Create UI to consume this API
