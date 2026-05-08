# Supabase Authentication

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `@supabase/supabase-js`: v2.45.0 (tested)
- `@supabase/ssr`: v0.5.1 (tested, for Next.js App Router)

## Overview

Supabase provides a complete authentication solution with email/password, OAuth providers, magic links, and more. It integrates seamlessly with Supabase's database and includes Row Level Security (RLS) for secure data access.

**Use this when:**
- You want a complete auth solution with minimal setup
- You're already using Supabase for database
- You need OAuth providers (Google, GitHub, etc.)
- You want built-in email verification and password reset

**Skip this if:**
- You need highly customized auth flows
- You're using a different database provider

## Prerequisites

- [ ] Supabase project created at https://supabase.com
- [ ] Database URL and anon key available
- [ ] Email provider configured in Supabase dashboard (for email auth)

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/lib/supabase/` - Client and server utilities
- `apps/web/middleware.ts` - Auth refresh middleware
- `packages/api/` - Optional: tRPC context integration
- `packages/types/` - User type definitions

**Key decision:** Supabase Auth uses cookies for session management in Next.js App Router. We create separate clients for Server Components, Client Components, and Server Actions to handle Next.js caching correctly.

## Integration Steps

### 1. Install Dependencies

```bash
pnpm add @supabase/supabase-js @supabase/ssr --filter web
```

### 2. Configure Environment Variables

**Add to:** `apps/web/.env.local` and `apps/web/.env.example`

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Create Supabase Clients

**Location:** `apps/web/src/lib/supabase/`

Create three client files for different contexts:

**`client.ts`** - For Client Components:
```typescript
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

**`server.ts`** - For Server Components:
```typescript
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}
```

**`middleware.ts`** - For Middleware:
```typescript
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options) {
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  await supabase.auth.getUser();
  return response;
}
```

**See:** [Supabase Next.js SSR Guide](https://supabase.com/docs/guides/auth/server-side/nextjs)

### 4. Add Middleware

**Location:** `apps/web/middleware.ts`

```typescript
import { updateSession } from '@/lib/supabase/middleware';
import { type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

### 5. Create Auth Components

**Login Component** (`apps/web/src/components/auth/LoginForm.tsx`):
```typescript
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@achieveai/ui';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) console.error(error);
  };

  return (
    <form onSubmit={handleLogin}>
      {/* Form implementation */}
    </form>
  );
}
```

### 6. Protect Routes

**Server Component** example:
```typescript
// apps/web/src/app/dashboard/page.tsx
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return <div>Protected content</div>;
}
```

### 7. Add OAuth Providers (Optional)

**Configure in Supabase Dashboard:**
1. Go to Authentication > Providers
2. Enable desired providers (Google, GitHub, etc.)
3. Add OAuth credentials

**Client implementation:**
```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${location.origin}/auth/callback`,
  },
});
```

**See:** [Supabase OAuth Guide](https://supabase.com/docs/guides/auth/social-login)

### 8. Create Auth Callback Route

**Location:** `apps/web/src/app/auth/callback/route.ts`

```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
```

## Security Considerations

- [x] API keys managed via environment variables
- [x] HttpOnly cookies for session storage
- [x] Row Level Security (RLS) policies in Supabase
- [ ] Configure email rate limits in Supabase dashboard
- [ ] Set up CAPTCHA for signup (optional)
- [ ] Enable email confirmations for production

**See:** [Supabase Security Best Practices](https://supabase.com/docs/guides/auth#security)

## Testing Strategy

### Unit Tests

Test auth utility functions:
```typescript
// apps/web/tests/unit/auth.test.ts
import { describe, it, expect, vi } from 'vitest';

describe('Auth utilities', () => {
  it('should create client with correct config', () => {
    // Test client creation
  });
});
```

### Integration Tests

- Test login flow
- Test signup flow
- Test OAuth redirect
- Test logout
- Test protected routes redirect to login

### Manual Testing

- [ ] Sign up with email/password
- [ ] Verify email confirmation
- [ ] Login with credentials
- [ ] Test OAuth providers
- [ ] Test password reset
- [ ] Test logout
- [ ] Verify session persistence across page reloads

## Common Issues & Solutions

### Issue 1: Session Not Persisting

**Symptom:** User logged out on page refresh

**Solution:** Ensure middleware is running on all routes (check `matcher` config)

### Issue 2: "Auth session missing" Error

**Symptom:** Error when accessing user data

**Solution:** Use the correct client for the context (server vs client). Server Components need `await createClient()` from `server.ts`

### Issue 3: OAuth Redirect Not Working

**Symptom:** OAuth login fails or redirects to wrong URL

**Solution:** Check redirect URL in Supabase dashboard matches your callback route exactly

## Monitoring & Observability

**Monitor:**
- Failed login attempts (Supabase dashboard)
- Email delivery rates
- OAuth provider errors
- Session expiration rates

**Supabase provides:**
- Built-in auth logs
- User analytics
- Email delivery status

## Performance Considerations

- Sessions cached by Next.js automatically
- Use Server Components to reduce client bundle
- Supabase Auth is globally distributed (fast)
- Consider implementing rate limiting for auth endpoints

## Rollback Strategy

1. Remove middleware auth check
2. Remove protected route checks
3. Remove Supabase client utilities
4. Uninstall packages: `pnpm remove @supabase/supabase-js @supabase/ssr --filter web`
5. Remove environment variables

## References

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Next.js App Router Guide](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [OAuth Providers](https://supabase.com/docs/guides/auth/social-login)

## Maintenance Notes

**Watch for:**
- @supabase/ssr package updates (breaking changes possible)
- Next.js caching behavior changes
- OAuth provider API changes

**Update this template when:**
- Supabase releases major version updates
- Next.js changes cookie handling
- New auth providers added
