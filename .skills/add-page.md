# Skill: add-page

Creates a new Next.js page with proper structure and patterns.

## Usage

```bash
/add-page <page-name> [options]
```

## Examples

```bash
/add-page about
/add-page dashboard --interactive
/add-page users/[id] --dynamic
```

## What This Skill Does

1. **Determines page type** (static, dynamic, or interactive)
2. **Creates page structure** following Next.js 16 App Router conventions
3. **Adds metadata** for SEO
4. **Implements data fetching** (if needed)
5. **Adds loading/error states** (if applicable)
6. **Creates E2E tests** for the new page
7. **Updates navigation** (if needed)

## Instructions for AI

When this skill is invoked:

### Step 1: Load the Workflow
Read and follow `.ai/workflows/adding-new-page.md` precisely.

### Step 2: Gather Requirements

Ask the user:
```
1. What type of page is this?
   a) Static (content doesn't change)
   b) Dynamic (uses route parameters like /users/[id])
   c) Interactive (needs forms, buttons, client state)

2. Does it need to fetch data?
   □ Yes - from tRPC API
   □ Yes - from database
   □ No - static content

3. Does it need authentication?
   □ Yes - protected page
   □ No - public page

4. What should be in the metadata?
   - Page title: _______
   - Description: _______

5. Should this be added to navigation?
   □ Yes
   □ No
```

### Step 3: Execute the Workflow

Follow `.ai/workflows/adding-new-page.md` step-by-step:

1. **Create directory structure**:
   ```bash
   mkdir -p apps/web/src/app/[page-name]
   ```

2. **Create page.tsx** based on page type:
   - Static → Server Component (default)
   - Dynamic → Server Component with params
   - Interactive → Client Component with 'use client'

3. **Add metadata**:
   ```typescript
   export const metadata: Metadata = {
     title: '[Page Title] - AchieveAI',
     description: '[Page Description]',
   };
   ```

4. **Implement data fetching** (if needed):
   - Server Component: Use tRPC caller
   - Client Component: Use tRPC hooks

5. **Add supporting files** (as needed):
   - `loading.tsx` - Loading state
   - `error.tsx` - Error boundary
   - `not-found.tsx` - 404 handler
   - `layout.tsx` - Custom layout

6. **Create E2E test**:
   ```typescript
   // apps/web/tests/e2e/[page-name].spec.ts
   test('should load page', async ({ page }) => {
     await page.goto('/[page-name]');
     await expect(page.getByRole('heading')).toBeVisible();
   });
   ```

7. **Update navigation** (if requested)

### Step 4: Implementation Templates

#### Static Page Template
```typescript
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '[Title]',
  description: '[Description]',
};

export default function [Name]Page() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">[Title]</h1>
      {/* Content */}
    </div>
  );
}
```

#### Dynamic Page Template
```typescript
import { appRouter, createContext } from '@achieveai/api';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  // Fetch data for metadata
  return { title: '[Title]' };
}

export default async function [Name]Page({ params }: Props) {
  const { id } = await params;
  const caller = appRouter.createCaller(createContext());
  const data = await caller.[resource].get({ id }).catch(() => null);

  if (!data) notFound();

  return <div>{/* Render data */}</div>;
}
```

#### Interactive Page Template
```typescript
'use client';

import { trpc } from '@/lib/trpc';

export default function [Name]Page() {
  const { data, isLoading } = trpc.[resource].list.useQuery();

  if (isLoading) return <div>Loading...</div>;

  return <div>{/* Interactive UI */}</div>;
}
```

### Step 5: Verify Implementation

```bash
# Type check
pnpm type-check

# Run E2E test
pnpm test:e2e [page-name].spec.ts

# Check in browser
pnpm dev
# Navigate to /[page-name]
```

### Step 6: Provide Summary

Report to user:
```
✅ Page created: /[page-name]
📁 Location: apps/web/src/app/[page-name]/page.tsx
🧪 E2E Test: apps/web/tests/e2e/[page-name].spec.ts
📱 Type: [Static/Dynamic/Interactive]

Files created:
- page.tsx
- loading.tsx (if applicable)
- error.tsx (if applicable)
- [page-name].spec.ts

View at: http://localhost:3000/[page-name]

Next steps:
- Review the page in browser
- Add more content/features
- Test on mobile devices
- Check accessibility
```

## Common Scenarios

### Protected Page
```typescript
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function ProtectedPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  return <div>Protected content</div>;
}
```

### Page with Form
```typescript
'use client';

import { Button, Input } from '@achieveai/ui';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export default function FormPage() {
  const [email, setEmail] = useState('');
  const create = trpc.user.create.useMutation();

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      create.mutate({ email });
    }}>
      <Input value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button type="submit">Submit</Button>
    </form>
  );
}
```

### Page with Tabs/Parallel Routes
Guide user to create more complex layouts if needed.

## Related Workflows

- `.ai/workflows/adding-new-page.md` - Main workflow
- `.ai/coding-standards.md` - React patterns
- `.ai/testing-guide.md` - E2E testing

## Related Skills

- `/add-component` - Create reusable components for the page
- `/add-api` - Create API endpoints for data fetching
- `/add-test` - Add more tests
