# Adding a New Page

## Overview

Add a new page to the Next.js 16.1 application using the App Router.

## Decision: Page Type

### Static Page
- Content doesn't change based on user/data
- Can be Server Component (default)
- Examples: About, Terms, Privacy

### Dynamic Page
- Fetches data based on route params
- Uses tRPC or database queries
- Examples: User Profile, Product Details

### Interactive Page
- Requires client-side state/interactions
- Needs 'use client' directive
- Examples: Dashboard, Settings, Forms

## Steps to Add a New Page

### 1. Create Page Directory

```bash
cd apps/web/src/app
mkdir [page-name]
```

**For dynamic routes:**
```bash
mkdir [page-name]/[id]  # Dynamic parameter
```

### 2. Create page.tsx

#### Static Page Example
```tsx
// apps/web/src/app/about/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us - AchieveAI',
  description: 'Learn about our mission and team',
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">About Us</h1>
      <p className="text-lg">Content here...</p>
    </div>
  );
}
```

#### Dynamic Page with tRPC (Server Component)
```tsx
// apps/web/src/app/users/[id]/page.tsx
import { appRouter, createContext } from '@achieveai/api';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  const caller = appRouter.createCaller(createContext());
  const user = await caller.user.get({ id }).catch(() => null);

  if (!user) return { title: 'User Not Found' };

  return {
    title: `${user.name} - AchieveAI`,
    description: `Profile page for ${user.name}`,
  };
}

export default async function UserPage({ params }: Props) {
  const { id } = await params;

  const caller = appRouter.createCaller(createContext());
  const user = await caller.user.get({ id }).catch(() => null);

  if (!user) notFound();

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-4">{user.name}</h1>
      <p className="text-lg text-muted-foreground">{user.email}</p>
    </div>
  );
}
```

#### Interactive Page (Client Component)
```tsx
// apps/web/src/app/dashboard/page.tsx
'use client';

import { Button, Card, CardContent, CardHeader, CardTitle } from '@achieveai/ui';
import { trpc } from '@/lib/trpc';
import { useAppStore } from '@/store/app-store';

export default function DashboardPage() {
  const { data: stats, isLoading } = trpc.stats.get.useQuery();
  const { currentUser } = useAppStore();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats?.users}</p>
          </CardContent>
        </Card>
        {/* More cards... */}
      </div>
    </div>
  );
}
```

### 3. Add Layout (Optional)

If the page needs a specific layout:

```tsx
// apps/web/src/app/dashboard/layout.tsx
import { Sidebar } from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
```

### 4. Add Loading State (Optional)

```tsx
// apps/web/src/app/dashboard/loading.tsx
export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary" />
    </div>
  );
}
```

### 5. Add Error Boundary (Optional)

```tsx
// apps/web/src/app/dashboard/error.tsx
'use client';

import { Button } from '@achieveai/ui';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
      <p className="text-muted-foreground mb-8">{error.message}</p>
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
```

### 6. Add Not Found Page (Optional)

```tsx
// apps/web/src/app/dashboard/not-found.tsx
import { Button } from '@achieveai/ui';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
      <p className="text-muted-foreground mb-8">Could not find requested resource</p>
      <Link href="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
```

### 7. Update Navigation

Add link to main navigation:

```tsx
// apps/web/src/components/Navigation.tsx
import Link from 'next/link';

export function Navigation() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
      <Link href="/dashboard">Dashboard</Link>
      {/* Add new link */}
    </nav>
  );
}
```

### 8. Write Tests

```tsx
// apps/web/tests/e2e/dashboard.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Dashboard Page', () => {
  test('should load and display content', async ({ page }) => {
    await page.goto('/dashboard');

    await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
  });

  test('should show user stats', async ({ page }) => {
    await page.goto('/dashboard');

    // Wait for data to load
    await expect(page.getByText(/total users/i)).toBeVisible();
    await expect(page.getByText(/\d+/)).toBeVisible();
  });
});
```

## Best Practices

### Server Components (Default)
- Use by default for better performance
- Fetch data directly in the component
- Can use async/await
- Automatically optimized

### Client Components
- Only use when necessary:
  - Using hooks (useState, useEffect)
  - Event handlers (onClick, onChange)
  - Browser APIs (localStorage, window)
  - Third-party libraries that use hooks
- Add 'use client' at the top
- Keep them small and focused

### Metadata
- Always add metadata for SEO
- Use generateMetadata for dynamic pages
- Include title and description
- Consider Open Graph tags

### Data Fetching
- **Server Components**: Use tRPC caller directly
- **Client Components**: Use tRPC hooks
- Add loading states
- Handle errors gracefully

### Layouts
- Create layout.tsx for shared UI
- Layouts are Server Components by default
- Can be nested
- Preserve state across navigations

### Route Groups
Use for organization without affecting URLs:
```
app/
  (marketing)/
    about/
    contact/
  (app)/
    dashboard/
    settings/
```

### Parallel Routes
For advanced layouts:
```
app/
  @sidebar/
  @main/
  layout.tsx
```

## Common Patterns

### Protected Page
```tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function ProtectedPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return <div>Protected content</div>;
}
```

### Prefetching Data
```tsx
import Link from 'next/link';

// Prefetch on hover
<Link href="/dashboard" prefetch={true}>
  Dashboard
</Link>
```

### Revalidation
```tsx
// Revalidate every 60 seconds
export const revalidate = 60;

// Never cache
export const dynamic = 'force-dynamic';

// Always static
export const dynamic = 'force-static';
```

## Troubleshooting

### "use client" not working
- Ensure it's the very first line
- No imports or code before it
- Not in comments

### Data not updating
- Check revalidation settings
- Clear Next.js cache: `rm -rf .next`
- Check if component is Server or Client

### Hydration errors
- Server and client HTML must match
- Avoid using browser APIs in Server Components
- Check for timestamp/random data mismatches

## File Structure Summary

```
apps/web/src/app/
└── [page-name]/
    ├── page.tsx           # Main page component (required)
    ├── layout.tsx         # Layout wrapper (optional)
    ├── loading.tsx        # Loading state (optional)
    ├── error.tsx          # Error boundary (optional)
    ├── not-found.tsx      # 404 page (optional)
    └── [dynamic]/         # Dynamic routes (optional)
        └── page.tsx
```

## Next Steps

1. Add page to navigation
2. Write E2E tests
3. Test on mobile
4. Check accessibility
5. Optimize images/assets
6. Add analytics tracking
