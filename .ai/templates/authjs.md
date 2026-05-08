# Auth.js (NextAuth)

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `next-auth`: v5.0.0-beta.25 (Auth.js for Next.js 15+)

## Overview

Auth.js (formerly NextAuth) provides flexible authentication for Next.js applications with support for multiple providers, JWT/database sessions, and extensive customization options.

**Use this when:**
- You need flexibility in auth providers and strategies
- You want full control over the auth flow
- You're building a custom authentication system
- You need both database and JWT sessions

**Skip this if:**
- You want a simpler, batteries-included solution (use Supabase Auth)
- You don't need multiple auth providers

## Prerequisites

- [ ] Database ready (optional, for database sessions)
- [ ] OAuth provider credentials (Google, GitHub, etc.)
- [ ] Auth secret generated (`openssl rand -base64 32`)

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/app/api/auth/[...nextauth]/` - Auth.js route handler
- `apps/web/src/lib/auth.ts` - Auth configuration
- `packages/types/` - User and session types
- `packages/api/` - Optional: Add user to tRPC context

**Key decision:** Auth.js v5 uses Edge Runtime by default and integrates with Next.js middleware for session management. We configure it once and use throughout the app.

## Integration Steps

### 1. Install Dependencies

```bash
pnpm add next-auth@beta --filter web
```

### 2. Configure Environment Variables

**Add to:** `apps/web/.env.local` and `apps/web/.env.example`

```bash
AUTH_SECRET=your-secret-here
AUTH_URL=http://localhost:3000 # Production: https://yourdomain.com

# OAuth providers (example)
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
AUTH_GITHUB_ID=your-github-client-id
AUTH_GITHUB_SECRET=your-github-client-secret
```

### 3. Create Auth Configuration

**Location:** `apps/web/src/lib/auth.ts`

```typescript
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');

      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false; // Redirect unauthenticated users to login
      } else if (isLoggedIn) {
        return Response.redirect(new URL('/dashboard', nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
```

**See:** [Auth.js Configuration](https://authjs.dev/getting-started/installation)

### 4. Create API Route

**Location:** `apps/web/src/app/api/auth/[...nextauth]/route.ts`

```typescript
import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;
```

### 5. Add Middleware

**Location:** `apps/web/middleware.ts`

```typescript
import { auth } from '@/lib/auth';

export default auth((req) => {
  // req.auth contains session info
  // Middleware logic here
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

### 6. Create Login Page

**Location:** `apps/web/src/app/login/page.tsx`

```typescript
import { signIn } from '@/lib/auth';
import { Button } from '@achieveai/ui';

export default function LoginPage() {
  return (
    <div>
      <h1>Sign In</h1>
      <form
        action={async () => {
          'use server';
          await signIn('google');
        }}
      >
        <Button type="submit">Sign in with Google</Button>
      </form>
      <form
        action={async () => {
          'use server';
          await signIn('github');
        }}
      >
        <Button type="submit">Sign in with GitHub</Button>
      </form>
    </div>
  );
}
```

### 7. Access Session in Components

**Server Component:**
```typescript
import { auth } from '@/lib/auth';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    return <div>Not authenticated</div>;
  }

  return <div>Welcome, {session.user.name}</div>;
}
```

**Client Component:**
```typescript
'use client';

import { useSession } from 'next-auth/react';

export function UserProfile() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;
  if (!session) return <div>Not logged in</div>;

  return <div>Hello, {session.user.name}</div>;
}
```

### 8. Add Logout Functionality

```typescript
import { signOut } from '@/lib/auth';
import { Button } from '@achieveai/ui';

export function LogoutButton() {
  return (
    <form
      action={async () => {
        'use server';
        await signOut();
      }}
    >
      <Button type="submit">Sign out</Button>
    </form>
  );
}
```

### 9. Database Sessions (Optional)

For database sessions instead of JWT, add an adapter:

```bash
pnpm add @auth/prisma-adapter --filter web
```

Update `auth.ts`:
```typescript
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';

export const authConfig = {
  adapter: PrismaAdapter(prisma),
  // ... rest of config
};
```

**See:** [Database Adapters](https://authjs.dev/getting-started/adapters)

## Security Considerations

- [x] AUTH_SECRET is cryptographically secure (min 32 chars)
- [x] OAuth redirect URIs configured correctly
- [ ] CSRF protection enabled (default in Auth.js v5)
- [ ] Session token rotation configured
- [ ] Rate limiting on auth endpoints

**See:** [Auth.js Security](https://authjs.dev/guides/basics/security)

## Testing Strategy

### Unit Tests

```typescript
// apps/web/tests/unit/auth.test.ts
import { describe, it, expect } from 'vitest';

describe('Auth configuration', () => {
  it('should have required environment variables', () => {
    expect(process.env.AUTH_SECRET).toBeDefined();
  });
});
```

### Integration Tests

- Test OAuth login flow
- Test session persistence
- Test logout functionality
- Test protected route access

### Manual Testing

- [ ] Sign in with each OAuth provider
- [ ] Verify session persists across page reloads
- [ ] Test logout
- [ ] Verify protected routes redirect correctly
- [ ] Test in different browsers

## Common Issues & Solutions

### Issue 1: "OAUTH_CALLBACK_ERROR"

**Symptom:** OAuth providers fail with callback error

**Solution:** Ensure callback URLs in provider settings match: `https://yourdomain.com/api/auth/callback/[provider]`

### Issue 2: Session Not Available

**Symptom:** `auth()` returns null despite being logged in

**Solution:** Ensure middleware is configured correctly and running on protected routes

### Issue 3: "AUTH_SECRET Missing"

**Symptom:** Error on startup about missing AUTH_SECRET

**Solution:** Generate a secret with `openssl rand -base64 32` and add to `.env.local`

## Monitoring & Observability

**Monitor:**
- Failed authentication attempts
- Session creation/destruction rates
- OAuth provider errors
- Token refresh failures

**Log:**
- Authentication errors
- Provider-specific issues
- Session expiration events

## Performance Considerations

- JWT sessions are faster (no database lookup)
- Database sessions provide better security and control
- Edge runtime enables global deployment
- Consider session token size for JWT strategy

## Rollback Strategy

1. Remove auth middleware
2. Remove API route handler
3. Remove auth configuration
4. Uninstall package: `pnpm remove next-auth --filter web`
5. Remove environment variables
6. Remove database tables (if using adapter)

## References

- [Auth.js Documentation](https://authjs.dev)
- [Next.js Integration](https://authjs.dev/getting-started/installation?framework=next.js)
- [Providers](https://authjs.dev/getting-started/providers)
- [Callbacks](https://authjs.dev/guides/basics/callbacks)
- [Database Adapters](https://authjs.dev/getting-started/adapters)

## Maintenance Notes

**Watch for:**
- Auth.js v5 stable release (currently beta)
- Breaking changes in provider APIs
- Next.js App Router changes
- Security advisories

**Update this template when:**
- Auth.js v5 reaches stable
- New providers added
- Callback patterns change
