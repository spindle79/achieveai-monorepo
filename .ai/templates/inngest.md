# Inngest (Serverless Job Queue)

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- `inngest`: v3.24.0 (tested)

## Overview

Inngest is a serverless job queue and workflow engine that runs on your existing infrastructure (Vercel, Netlify, etc.). It provides durable execution, retries, scheduling, and complex workflows without managing infrastructure.

**Use this when:**
- You're deploying to serverless platforms (Vercel, Netlify)
- You want zero infrastructure management
- You need complex multi-step workflows
- You want built-in observability and debugging
- You need event-driven architecture

**Skip this if:**
- You need complete control over queue infrastructure
- You have very high volume (>1M jobs/month on free tier)
- You prefer self-hosted solutions

## Prerequisites

- [ ] Inngest account created at https://www.inngest.com
- [ ] Inngest event key and signing key available

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/inngest/` - Inngest client and function definitions
- `apps/web/src/app/api/inngest/route.ts` - Inngest API handler
- `packages/api/src/` - Trigger events from tRPC procedures

**Key decision:** Inngest functions live in your Next.js app and are served via an API route. Events can be triggered from anywhere in your application. Inngest handles the execution, retries, and scheduling.

## Integration Steps

### 1. Install Inngest

```bash
pnpm add inngest --filter web
```

### 2. Configure Environment Variables

**Add to:** `apps/web/.env.local` and `apps/web/.env.example`

```bash
INNGEST_EVENT_KEY=your-event-key
INNGEST_SIGNING_KEY=your-signing-key

# For development
INNGEST_DEV=true
```

**Get keys from:** [Inngest Dashboard](https://app.inngest.com) > Your App > Keys

### 3. Create Inngest Client

**Location:** `apps/web/src/inngest/client.ts`

```typescript
import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'achieveai',
  name: 'AchieveAI',
  eventKey: process.env.INNGEST_EVENT_KEY!,
});
```

### 4. Define Event Types

**Location:** `apps/web/src/inngest/events.ts`

```typescript
export type Events = {
  'email/send': {
    data: {
      to: string;
      subject: string;
      body: string;
    };
  };
  'upload/process': {
    data: {
      fileId: string;
      userId: string;
      fileUrl: string;
    };
  };
  'report/generate': {
    data: {
      reportId: string;
      userId: string;
      startDate: string;
      endDate: string;
    };
  };
};
```

### 5. Create Inngest Functions

**Location:** `apps/web/src/inngest/functions/send-email.ts`

```typescript
import { inngest } from '../client';
import type { Events } from '../events';

export const sendEmail = inngest.createFunction(
  {
    id: 'send-email',
    name: 'Send Email',
    retries: 3,
  },
  { event: 'email/send' },
  async ({ event, step }) => {
    const { to, subject, body } = event.data;

    // Steps are automatically retried on failure
    const result = await step.run('send-email', async () => {
      console.log(`Sending email to ${to}: ${subject}`);

      // Your email sending logic
      // await emailService.send({ to, subject, body });

      return { success: true, sentAt: new Date().toISOString() };
    });

    return result;
  }
);
```

**Multi-step workflow example:**
```typescript
export const processUpload = inngest.createFunction(
  { id: 'process-upload', name: 'Process Upload' },
  { event: 'upload/process' },
  async ({ event, step }) => {
    // Step 1: Download file
    const file = await step.run('download-file', async () => {
      // Download from storage
      return { path: '/tmp/file' };
    });

    // Step 2: Process file
    const processed = await step.run('process-file', async () => {
      // Process the file
      return { processedPath: '/tmp/processed' };
    });

    // Step 3: Upload result
    const uploaded = await step.run('upload-result', async () => {
      // Upload to storage
      return { url: 'https://...' };
    });

    // Step 4: Notify user
    await step.run('notify-user', async () => {
      // Send notification
    });

    return { success: true, url: uploaded.url };
  }
);
```

**See:** [Inngest Functions](https://www.inngest.com/docs/functions)

### 6. Register Functions

**Location:** `apps/web/src/inngest/functions/index.ts`

```typescript
import { sendEmail } from './send-email';
import { processUpload } from './process-upload';

export const functions = [
  sendEmail,
  processUpload,
  // Add more functions...
];
```

### 7. Create API Route Handler

**Location:** `apps/web/src/app/api/inngest/route.ts`

```typescript
import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import { functions } from '@/inngest/functions';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions,
  signingKey: process.env.INNGEST_SIGNING_KEY!,
});
```

This exposes an endpoint at `/api/inngest` that Inngest uses to invoke your functions.

### 8. Send Events from tRPC

**Location:** `packages/api/src/routers/email.ts`

```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { inngest } from '@/inngest/client'; // Import from web app

export const emailRouter = router({
  send: publicProcedure
    .input(
      z.object({
        to: z.string().email(),
        subject: z.string(),
        body: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // Send event to Inngest
      await inngest.send({
        name: 'email/send',
        data: input,
      });

      return { success: true };
    }),
});
```

### 9. Scheduled Functions (Cron)

**Location:** `apps/web/src/inngest/functions/scheduled.ts`

```typescript
import { inngest } from '../client';

export const dailyReport = inngest.createFunction(
  { id: 'daily-report', name: 'Daily Report' },
  { cron: '0 0 * * *' }, // Every day at midnight
  async ({ step }) => {
    const report = await step.run('generate-report', async () => {
      // Generate report
      return { reportId: '123' };
    });

    await step.run('send-report', async () => {
      // Send report via email
    });

    return report;
  }
);
```

**See:** [Scheduled Functions](https://www.inngest.com/docs/guides/scheduled-functions)

### 10. Delayed Execution

```typescript
export const sendReminderEmail = inngest.createFunction(
  { id: 'send-reminder', name: 'Send Reminder Email' },
  { event: 'reminder/schedule' },
  async ({ event, step }) => {
    // Wait for a specific duration
    await step.sleep('wait-24-hours', '24h');

    await step.run('send-reminder', async () => {
      // Send reminder
    });
  }
);

// Or trigger at specific time
await inngest.send({
  name: 'reminder/schedule',
  data: { userId: '123' },
  // Execute at specific time
  ts: new Date('2026-02-01T10:00:00Z').getTime(),
});
```

### 11. Development with Inngest Dev Server

```bash
npx inngest-cli dev
```

Then start your Next.js app. The dev server provides a UI at `http://localhost:8288` to:
- View function runs
- Trigger events manually
- Debug step execution

**See:** [Local Development](https://www.inngest.com/docs/local-development)

## Security Considerations

- [x] Signing key validates requests are from Inngest
- [x] Event key secured in environment variables
- [ ] Validate event payloads in functions
- [ ] Implement authentication for sensitive operations
- [ ] Use environment-specific keys

**See:** [Inngest Security](https://www.inngest.com/docs/platform/security)

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect } from 'vitest';
import { sendEmail } from '@/inngest/functions/send-email';

describe('Inngest Functions', () => {
  it('should send email', async () => {
    // Mock the event
    const result = await sendEmail.invoke({
      event: {
        name: 'email/send',
        data: {
          to: 'test@example.com',
          subject: 'Test',
          body: 'Hello',
        },
      },
    });

    expect(result.success).toBe(true);
  });
});
```

### Integration Tests

- Test event triggering
- Test multi-step workflows
- Test error handling and retries
- Test scheduled functions

### Manual Testing

- [ ] Use Inngest Dev Server to trigger events
- [ ] Monitor function execution in Inngest dashboard
- [ ] Test retry behavior
- [ ] Verify scheduled functions

## Common Issues & Solutions

### Issue 1: Functions Not Appearing in Dashboard

**Symptom:** Functions registered but not visible

**Solution:**
- Ensure `/api/inngest` endpoint is accessible
- Check signing key is correct
- Restart Next.js dev server

### Issue 2: Event Not Triggering Function

**Symptom:** Event sent but function doesn't run

**Solution:**
- Verify event name matches exactly
- Check Inngest Dev Server logs
- Ensure function is registered in `functions` array

### Issue 3: Step Retries Too Many Times

**Symptom:** Step fails and retries excessively

**Solution:**
- Adjust retry count in function config
- Implement error handling within steps
- Use `step.sendEvent()` for manual retry logic

## Monitoring & Observability

**Inngest Dashboard provides:**
- Function run history
- Step-by-step execution traces
- Error logs and stack traces
- Performance metrics
- Event history

**Monitor:**
- Function success/failure rates
- Execution duration
- Retry patterns
- Event volumes

**See:** [Inngest Observability](https://www.inngest.com/docs/platform/monitor)

## Performance Considerations

- Functions execute on your infrastructure (Vercel, Netlify, etc.)
- Steps are durable - function can pause and resume
- Each step runs independently and retries separately
- Use `step.sleep()` for delays without blocking
- Batch operations where possible

## Rollback Strategy

1. Remove Inngest API route
2. Stop sending events
3. Uninstall package: `pnpm remove inngest --filter web`
4. Remove Inngest functions directory
5. Remove environment variables
6. Delete app in Inngest dashboard

## References

- [Inngest Documentation](https://www.inngest.com/docs)
- [Quick Start Guide](https://www.inngest.com/docs/quick-start)
- [Functions](https://www.inngest.com/docs/functions)
- [Events](https://www.inngest.com/docs/events)
- [Steps](https://www.inngest.com/docs/functions/multi-step)
- [Workflows](https://www.inngest.com/docs/guides/multi-step-functions)

## Maintenance Notes

**Watch for:**
- Inngest SDK updates
- Platform pricing changes
- New features (fan-out, batching, etc.)
- Execution time limits on hosting platform

**Update this template when:**
- Inngest API changes
- New workflow patterns emerge
- Best practices updated
