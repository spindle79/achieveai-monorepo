# Sentry Error Tracking

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- `@sentry/nextjs`: v8.42.0 (tested)

## Overview

Sentry provides real-time error tracking, performance monitoring, and session replay for debugging production issues.

**Use this when:**
- You need production error tracking
- You want stack traces and context
- You need performance monitoring
- You want session replay

**Skip this if:**
- You only need basic logging (use console + CloudWatch)
- Budget is extremely tight (free tier limited)

## Prerequisites

- [ ] Sentry account created at https://sentry.io
- [ ] Sentry project created
- [ ] DSN (Data Source Name) available

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/` - Sentry configuration files
- `packages/api/` - Backend error tracking

**Key decision:** Use Sentry's Next.js SDK for automatic error capture, breadcrumbs, and performance monitoring. Separate projects for frontend and backend recommended.

## Integration Steps

### 1. Install Sentry

```bash
cd apps/web
npx @sentry/wizard@latest -i nextjs
```

This wizard will:
- Install `@sentry/nextjs`
- Create configuration files
- Add necessary scripts

Or manual install:
```bash
pnpm add @sentry/nextjs --filter web
```

### 2. Configure Environment Variables

**Add to:** `apps/web/.env.local` and `.env.example`

```bash
NEXT_PUBLIC_SENTRY_DSN=https://your-key@o00000.ingest.us.sentry.io/0000000
SENTRY_AUTH_TOKEN=your-auth-token # For uploading source maps
SENTRY_ORG=your-org
SENTRY_PROJECT=your-project
```

### 3. Create Sentry Configuration

**Location:** `apps/web/sentry.client.config.ts`

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance Monitoring
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Session Replay
  replaysOnErrorSampleRate: 1.0, // 100% of errors
  replaysSessionSampleRate: 0.1, // 10% of sessions

  // Environment
  environment: process.env.NODE_ENV,

  // Don't log errors in development
  enabled: process.env.NODE_ENV === 'production',

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});
```

**Location:** `apps/web/sentry.server.config.ts`

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  environment: process.env.NODE_ENV,
  enabled: process.env.NODE_ENV === 'production',
});
```

**Location:** `apps/web/sentry.edge.config.ts`

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  environment: process.env.NODE_ENV,
});
```

### 4. Update Next.js Config

**Location:** `apps/web/next.config.js`

```javascript
const { withSentryConfig } = require('@sentry/nextjs');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your Next.js config
};

module.exports = withSentryConfig(
  nextConfig,
  {
    // Sentry webpack plugin options
    silent: true,
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
  },
  {
    // Upload source maps for better stack traces
    widenClientFileUpload: true,
    transpileClientSDK: true,
    hideSourceMaps: true,
    disableLogger: true,
  }
);
```

### 5. Capture Errors Manually

**In components:**
```typescript
'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export function MyComponent() {
  useEffect(() => {
    try {
      // Risky operation
      throw new Error('Something went wrong');
    } catch (error) {
      Sentry.captureException(error);
    }
  }, []);

  return <div>Component</div>;
}
```

**In Server Actions:**
```typescript
'use server';

import * as Sentry from '@sentry/nextjs';

export async function myAction() {
  try {
    // Server action logic
  } catch (error) {
    Sentry.captureException(error);
    throw error;
  }
}
```

### 6. Add User Context

```typescript
import * as Sentry from '@sentry/nextjs';

// Set user context
Sentry.setUser({
  id: user.id,
  email: user.email,
  username: user.name,
});

// Clear user context on logout
Sentry.setUser(null);
```

### 7. Add Custom Context

```typescript
import * as Sentry from '@sentry/nextjs';

// Add breadcrumbs
Sentry.addBreadcrumb({
  category: 'payment',
  message: 'User initiated checkout',
  level: 'info',
});

// Add tags
Sentry.setTag('page_locale', 'en-US');

// Add extra context
Sentry.setContext('character', {
  name: 'Mighty Fighter',
  level: 42,
});
```

### 8. Create Error Boundary

**Location:** `apps/web/src/components/ErrorBoundary.tsx`

```typescript
'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

export function ErrorBoundary({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

**Use in app:**
```typescript
// apps/web/src/app/error.tsx
export { ErrorBoundary as default } from '@/components/ErrorBoundary';
```

### 9. Performance Monitoring

```typescript
import * as Sentry from '@sentry/nextjs';

// Manual transaction
const transaction = Sentry.startTransaction({
  name: 'Process Order',
  op: 'task',
});

try {
  // Do work
  const span = transaction.startChild({ op: 'database', description: 'Fetch user' });
  // Database operation
  span.finish();
} finally {
  transaction.finish();
}
```

**Automatic:** Next.js routes are automatically tracked

### 10. Source Maps Upload

**Automatic with wizard setup**

Or manual:
```bash
npx @sentry/cli releases files <release-name> upload-sourcemaps .next
```

**See:** [Source Maps](https://docs.sentry.io/platforms/javascript/sourcemaps/)

## Security Considerations

- [x] DSN is public (safe to expose)
- [x] Auth token only used in build (not exposed)
- [ ] Sanitize sensitive data before sending
- [ ] Filter PII in Sentry dashboard settings
- [ ] Use environment-specific projects

**Filter sensitive data:**
```typescript
Sentry.init({
  beforeSend(event) {
    // Remove sensitive data
    if (event.request?.headers) {
      delete event.request.headers.Authorization;
    }
    return event;
  },
});
```

## Testing Strategy

### Manual Testing

- [ ] Trigger an error in development
- [ ] Check Sentry dashboard for event
- [ ] Verify stack trace is readable
- [ ] Test user context
- [ ] Test breadcrumbs

### Test Error Trigger

**Create test button:**
```typescript
<button onClick={() => {
  throw new Error('Test Sentry error');
}}>
  Trigger Error
</button>
```

## Common Issues & Solutions

### Issue 1: Source Maps Not Working

**Symptom:** Minified stack traces

**Solution:**
- Verify SENTRY_AUTH_TOKEN is set
- Check source maps uploaded: Sentry > Settings > Source Maps
- Ensure release names match

### Issue 2: Too Many Events

**Symptom:** Quota exceeded quickly

**Solution:**
- Lower sample rates
- Filter out known errors
- Use `ignoreErrors` option

```typescript
Sentry.init({
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection',
  ],
});
```

### Issue 3: Session Replay Not Working

**Symptom:** No replays in Sentry

**Solution:**
- Ensure `replaysOnErrorSampleRate` or `replaysSessionSampleRate` > 0
- Check browser compatibility
- Verify integration is enabled

## Monitoring & Observability

**Sentry Dashboard provides:**
- Error frequency and trends
- Stack traces with source maps
- User impact metrics
- Performance metrics
- Session replays

**Monitor:**
- Error rates
- Response times
- User-affected errors
- Release health

**Set up alerts:**
- New error types
- Error rate spikes
- Performance degradation

## Performance Considerations

- Sample rates reduce data sent
- Session replay adds ~50-100KB
- Source maps only uploaded at build time
- Minimal runtime overhead

## Rollback Strategy

1. Disable Sentry in config (set `enabled: false`)
2. Remove Sentry SDK
3. Remove sentry config files
4. Remove from next.config.js
5. Keep Sentry project (historical data)

## References

- [Sentry Next.js Documentation](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [Error Monitoring](https://docs.sentry.io/product/issues/)
- [Performance Monitoring](https://docs.sentry.io/product/performance/)
- [Session Replay](https://docs.sentry.io/product/session-replay/)

## Maintenance Notes

**Watch for:**
- Sentry SDK updates
- Quota usage
- Source map size
- Sample rate adjustments

**Update this template when:**
- @sentry/nextjs major updates
- Next.js integration changes
- New Sentry features added
