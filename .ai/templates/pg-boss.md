# pg-boss (Postgres-based Job Queue)

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- `pg-boss`: v10.1.4 (tested)

## Overview

pg-boss is a simple, reliable job queue built on Postgres. It requires no additional infrastructure (Redis, etc.) and leverages Postgres features for queuing, making it ideal for teams already using Postgres.

**Use this when:**
- You're already using Postgres
- You want to avoid managing Redis infrastructure
- You need reliable background job processing
- You need scheduled/delayed jobs
- You have moderate job volume (<10k jobs/sec)

**Skip this if:**
- You need extremely high throughput (use BullMQ with Redis)
- You need complex job workflows (use Inngest)
- You don't use Postgres

## Prerequisites

- [ ] Postgres database available (can be same as app database)
- [ ] Database connection string ready

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/queue/` - New package for pg-boss setup and workers
- `packages/api/src/` - Enqueue jobs from tRPC procedures
- `apps/worker/` - Optional: Dedicated worker service

**Key decision:** Create a dedicated `@achieveai/queue` package for job definitions and worker setup. Jobs can be enqueued from the API package and processed by workers in the same process or a separate service.

## Integration Steps

### 1. Create Queue Package

```bash
mkdir -p packages/queue
cd packages/queue
pnpm init
```

**Edit:** `packages/queue/package.json`
```json
{
  "name": "@achieveai/queue",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "pg-boss": "^10.1.4"
  },
  "devDependencies": {
    "typescript": "^5.7.0"
  }
}
```

### 2. Install pg-boss

```bash
cd packages/queue
pnpm add pg-boss
```

### 3. Configure Environment Variables

**Add to:** `.env.local` and `.env.example`

```bash
PGBOSS_DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
# Or reuse your existing database URL
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

**Note:** pg-boss can use the same database as your application. It creates its own tables with a `pgboss.` schema prefix.

### 4. Create pg-boss Client

**Location:** `packages/queue/src/client.ts`

```typescript
import PgBoss from 'pg-boss';

let bossInstance: PgBoss | null = null;

export async function getBoss() {
  if (bossInstance) {
    return bossInstance;
  }

  const boss = new PgBoss({
    connectionString: process.env.PGBOSS_DATABASE_URL || process.env.DATABASE_URL,
    // Optional configuration
    retryLimit: 3,
    retryDelay: 30,
    retryBackoff: true,
    expireInHours: 24,
  });

  await boss.start();
  bossInstance = boss;

  // Graceful shutdown
  process.on('SIGINT', async () => {
    await boss.stop();
    process.exit(0);
  });

  return boss;
}

export type JobPayload<T = unknown> = {
  data: T;
  metadata?: Record<string, any>;
};
```

**See:** [pg-boss Configuration](https://github.com/timgit/pg-boss/blob/master/docs/configuration.md)

### 5. Define Job Types

**Location:** `packages/queue/src/jobs/index.ts`

```typescript
export const JobTypes = {
  SEND_EMAIL: 'send-email',
  PROCESS_UPLOAD: 'process-upload',
  GENERATE_REPORT: 'generate-report',
} as const;

export type SendEmailJob = {
  to: string;
  subject: string;
  body: string;
};

export type ProcessUploadJob = {
  fileId: string;
  userId: string;
};

export type GenerateReportJob = {
  reportId: string;
  userId: string;
};
```

### 6. Create Job Workers

**Location:** `packages/queue/src/workers/email-worker.ts`

```typescript
import type { Job } from 'pg-boss';
import { getBoss } from '../client';
import { JobTypes, type SendEmailJob } from '../jobs';

export async function sendEmailWorker(job: Job<SendEmailJob>) {
  const { to, subject, body } = job.data;

  console.log(`Sending email to ${to}: ${subject}`);

  // Your email sending logic here
  // await emailService.send({ to, subject, body });

  // Return value is stored in job completion record
  return { success: true, sentAt: new Date() };
}

export async function registerEmailWorker() {
  const boss = await getBoss();

  await boss.work(
    JobTypes.SEND_EMAIL,
    { teamSize: 5, teamConcurrency: 2 },
    sendEmailWorker
  );

  console.log('Email worker registered');
}
```

**See:** [pg-boss Workers](https://github.com/timgit/pg-boss/blob/master/docs/readme.md#work)

### 7. Register All Workers

**Location:** `packages/queue/src/workers/index.ts`

```typescript
import { registerEmailWorker } from './email-worker';
// Import other workers...

export async function registerAllWorkers() {
  await registerEmailWorker();
  // Register other workers...

  console.log('All workers registered');
}
```

### 8. Create Queue Service

**Location:** `packages/queue/src/index.ts`

```typescript
import { getBoss } from './client';
import { JobTypes } from './jobs';
import type { SendEmailJob, ProcessUploadJob } from './jobs';

export * from './workers';
export * from './jobs';

export class QueueService {
  static async enqueueEmail(data: SendEmailJob, options?: {
    priority?: number;
    retryLimit?: number;
    startAfter?: Date;
  }) {
    const boss = await getBoss();
    const jobId = await boss.send(JobTypes.SEND_EMAIL, data, {
      priority: options?.priority,
      retryLimit: options?.retryLimit,
      startAfter: options?.startAfter,
    });
    return jobId;
  }

  static async enqueueProcessUpload(data: ProcessUploadJob) {
    const boss = await getBoss();
    return boss.send(JobTypes.PROCESS_UPLOAD, data);
  }

  // Schedule recurring job
  static async scheduleReportGeneration() {
    const boss = await getBoss();
    // Run every day at midnight
    return boss.schedule(
      'daily-report',
      '0 0 * * *',
      { reportType: 'daily' }
    );
  }
}
```

### 9. Use in API Package

**Install dependency:**
```bash
pnpm add @achieveai/queue --filter @achieveai/api
```

**In tRPC procedure:**
```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { QueueService } from '@achieveai/queue';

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
      const jobId = await QueueService.enqueueEmail(input);
      return { jobId };
    }),
});
```

### 10. Start Workers

**Option A: Same process as API (simple)**

**Location:** `packages/api/src/index.ts`

```typescript
import { registerAllWorkers } from '@achieveai/queue';

// Start workers when API starts
registerAllWorkers().catch(console.error);
```

**Option B: Separate worker service (recommended for production)**

**Create:** `apps/worker/src/index.ts`

```typescript
import { registerAllWorkers } from '@achieveai/queue';

async function main() {
  console.log('Starting worker service...');
  await registerAllWorkers();
  console.log('Worker service started');
}

main().catch((error) => {
  console.error('Worker failed to start:', error);
  process.exit(1);
});
```

**Add to:** `apps/worker/package.json`
```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js"
  }
}
```

## Security Considerations

- [x] Database credentials in environment variables
- [x] Job payload validation (validate in workers)
- [ ] Rate limiting on job creation
- [ ] Monitor job queue depth
- [ ] Set job expiration to prevent unbounded growth

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { QueueService } from '@achieveai/queue';

describe('QueueService', () => {
  it('should enqueue email job', async () => {
    const jobId = await QueueService.enqueueEmail({
      to: 'test@example.com',
      subject: 'Test',
      body: 'Hello',
    });

    expect(jobId).toBeTruthy();
  });
});
```

### Integration Tests

- Test job enqueuing
- Test worker processing
- Test job retries on failure
- Test scheduled jobs

### Manual Testing

- [ ] Enqueue a job via API
- [ ] Verify worker picks up job
- [ ] Test job failure and retry
- [ ] Monitor job completion
- [ ] Check pg-boss dashboard: `await boss.getQueueSize(jobName)`

## Common Issues & Solutions

### Issue 1: Jobs Not Processing

**Symptom:** Jobs stuck in queue

**Solution:**
- Ensure workers are running: check logs
- Verify database connection
- Check worker registration

### Issue 2: Duplicate Job Processing

**Symptom:** Same job runs multiple times

**Solution:** Use `singletonKey` option:
```typescript
await boss.send('job-name', data, {
  singletonKey: 'unique-key',
});
```

### Issue 3: Database Connection Errors

**Symptom:** pg-boss fails to connect

**Solution:**
- Verify `DATABASE_URL` is correct
- Ensure Postgres is running
- Check connection pool limits

## Monitoring & Observability

**Monitor:**
- Queue depth per job type
- Job completion rates
- Failed job counts
- Worker utilization

**pg-boss provides:**
```typescript
const boss = await getBoss();

// Get queue metrics
const queueSize = await boss.getQueueSize('send-email');
const failedJobs = await boss.fetch('send-email', 100, { includeMetadata: true });
```

**See:** [pg-boss Monitoring](https://github.com/timgit/pg-boss/blob/master/docs/readme.md#monitoring)

## Performance Considerations

- Set appropriate `teamSize` (parallel workers) and `teamConcurrency` (jobs per worker)
- Use job priorities for critical tasks
- Implement dead letter queue for persistent failures
- Monitor database disk usage (pg-boss archives completed jobs)
- Run maintenance: `await boss.deleteQueue('queue-name')` to clean old jobs

## Rollback Strategy

1. Stop workers
2. Remove queue package from dependencies
3. Drop pg-boss schema: `DROP SCHEMA pgboss CASCADE;`
4. Remove job enqueuing code from API

## References

- [pg-boss Documentation](https://github.com/timgit/pg-boss)
- [Configuration Options](https://github.com/timgit/pg-boss/blob/master/docs/configuration.md)
- [Usage Patterns](https://github.com/timgit/pg-boss/blob/master/docs/readme.md)

## Maintenance Notes

**Watch for:**
- pg-boss version updates
- Postgres version compatibility
- Database disk usage from archived jobs

**Update this template when:**
- pg-boss API changes
- New features added (e.g., priority queues)
- Performance tuning best practices evolve
