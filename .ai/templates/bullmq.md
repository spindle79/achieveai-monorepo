# BullMQ (Redis-based Job Queue)

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `bullmq`: v5.22.0 (tested)
- `ioredis`: v5.4.1 (tested, Redis client)

## Overview

BullMQ is a fast, robust job queue built on Redis. It provides high throughput, priority queues, delayed jobs, job retries, and rate limiting. Ideal for high-volume job processing.

**Use this when:**
- You need high throughput (>10k jobs/sec)
- You're already using Redis
- You need advanced features (rate limiting, job priorities, scheduling)
- You need job observability and monitoring

**Skip this if:**
- You don't want to manage Redis (use pg-boss or Inngest)
- You have simple job needs (pg-boss may be sufficient)
- You want serverless-first approach (use Inngest)

## Prerequisites

- [ ] Redis instance available (local, Redis Cloud, or Upstash)
- [ ] Redis connection string ready

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/queue/` - New package for BullMQ setup and workers
- `packages/api/src/` - Enqueue jobs from tRPC procedures
- `apps/worker/` - Optional: Dedicated worker service

**Key decision:** Similar to pg-boss setup, create a dedicated `@achieveai/queue` package. BullMQ separates producers (creating jobs) from workers (processing jobs), allowing independent scaling.

## Integration Steps

### 1. Install Redis

**Local development:**
```bash
# macOS
brew install redis
brew services start redis

# Docker
docker run -d -p 6379:6379 redis:7-alpine
```

**Production options:**
- [Upstash](https://upstash.com) - Serverless Redis
- [Redis Cloud](https://redis.com/try-free/) - Managed Redis
- [Railway](https://railway.app) - Easy Redis deployment

### 2. Create Queue Package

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
    "bullmq": "^5.22.0",
    "ioredis": "^5.4.1"
  },
  "devDependencies": {
    "typescript": "^5.7.0"
  }
}
```

### 3. Install Dependencies

```bash
cd packages/queue
pnpm add bullmq ioredis
```

### 4. Configure Environment Variables

**Add to:** `.env.local` and `.env.example`

```bash
REDIS_URL="redis://localhost:6379"
# Or for cloud Redis:
# REDIS_URL="rediss://default:password@your-redis.upstash.io:6379"
```

### 5. Create Redis Connection

**Location:** `packages/queue/src/redis.ts`

```typescript
import { Redis } from 'ioredis';

let redisConnection: Redis | null = null;

export function getRedisConnection() {
  if (redisConnection) {
    return redisConnection;
  }

  redisConnection = new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: null, // Required for BullMQ
    enableReadyCheck: false,
  });

  redisConnection.on('error', (error) => {
    console.error('Redis connection error:', error);
  });

  return redisConnection;
}
```

### 6. Define Job Types

**Location:** `packages/queue/src/jobs/types.ts`

```typescript
export const QueueNames = {
  EMAIL: 'email',
  UPLOADS: 'uploads',
  REPORTS: 'reports',
} as const;

export type SendEmailJob = {
  to: string;
  subject: string;
  body: string;
};

export type ProcessUploadJob = {
  fileId: string;
  userId: string;
  fileUrl: string;
};

export type GenerateReportJob = {
  reportId: string;
  userId: string;
  startDate: string;
  endDate: string;
};
```

### 7. Create Queue Instances

**Location:** `packages/queue/src/queues.ts`

```typescript
import { Queue } from 'bullmq';
import { getRedisConnection } from './redis';
import { QueueNames } from './jobs/types';
import type { SendEmailJob, ProcessUploadJob, GenerateReportJob } from './jobs/types';

const connection = getRedisConnection();

export const emailQueue = new Queue<SendEmailJob>(QueueNames.EMAIL, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 1000,
    },
    removeOnFail: {
      age: 86400, // Keep failed jobs for 24 hours
    },
  },
});

export const uploadQueue = new Queue<ProcessUploadJob>(QueueNames.UPLOADS, {
  connection,
});

export const reportQueue = new Queue<GenerateReportJob>(QueueNames.REPORTS, {
  connection,
});
```

**See:** [BullMQ Queue Options](https://docs.bullmq.io/guide/queues)

### 8. Create Workers

**Location:** `packages/queue/src/workers/email-worker.ts`

```typescript
import { Worker, Job } from 'bullmq';
import { getRedisConnection } from '../redis';
import { QueueNames, type SendEmailJob } from '../jobs/types';

async function processEmail(job: Job<SendEmailJob>) {
  const { to, subject, body } = job.data;

  console.log(`Processing email job ${job.id}: ${to}`);

  // Your email sending logic
  // await emailService.send({ to, subject, body });

  // Simulate work
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return { success: true, sentAt: new Date().toISOString() };
}

export function createEmailWorker() {
  const connection = getRedisConnection();

  const worker = new Worker(QueueNames.EMAIL, processEmail, {
    connection,
    concurrency: 5, // Process 5 jobs in parallel
    limiter: {
      max: 100, // Max 100 jobs
      duration: 60000, // per 60 seconds (rate limiting)
    },
  });

  worker.on('completed', (job) => {
    console.log(`Email job ${job.id} completed`);
  });

  worker.on('failed', (job, error) => {
    console.error(`Email job ${job?.id} failed:`, error);
  });

  return worker;
}
```

**See:** [BullMQ Workers](https://docs.bullmq.io/guide/workers)

### 9. Register All Workers

**Location:** `packages/queue/src/workers/index.ts`

```typescript
import { createEmailWorker } from './email-worker';
import type { Worker } from 'bullmq';

let workers: Worker[] = [];

export function startWorkers() {
  if (workers.length > 0) {
    console.log('Workers already started');
    return workers;
  }

  workers = [
    createEmailWorker(),
    // Add other workers...
  ];

  console.log(`Started ${workers.length} workers`);

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('Shutting down workers...');
    await Promise.all(workers.map((w) => w.close()));
    process.exit(0);
  });

  return workers;
}

export function stopWorkers() {
  return Promise.all(workers.map((w) => w.close()));
}
```

### 10. Create Queue Service

**Location:** `packages/queue/src/index.ts`

```typescript
import { emailQueue, uploadQueue, reportQueue } from './queues';
import type { SendEmailJob, ProcessUploadJob, GenerateReportJob } from './jobs/types';

export * from './workers';
export * from './jobs/types';
export { emailQueue, uploadQueue, reportQueue };

export class QueueService {
  // Add email to queue
  static async sendEmail(data: SendEmailJob, options?: {
    priority?: number;
    delay?: number;
  }) {
    return emailQueue.add('send-email', data, {
      priority: options?.priority,
      delay: options?.delay,
    });
  }

  // Add with custom job ID (prevents duplicates)
  static async sendEmailUnique(data: SendEmailJob, jobId: string) {
    return emailQueue.add('send-email', data, {
      jobId,
    });
  }

  // Bulk add jobs
  static async sendBulkEmails(emails: SendEmailJob[]) {
    return emailQueue.addBulk(
      emails.map((email) => ({
        name: 'send-email',
        data: email,
      }))
    );
  }

  // Schedule recurring job
  static async scheduleReportGeneration(data: GenerateReportJob) {
    return reportQueue.add('daily-report', data, {
      repeat: {
        pattern: '0 0 * * *', // Every day at midnight
      },
    });
  }

  // Get job status
  static async getJobStatus(jobId: string) {
    const job = await emailQueue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();
    return { id: job.id, state, data: job.data };
  }
}
```

**See:** [BullMQ Jobs](https://docs.bullmq.io/guide/jobs)

### 11. Use in API Package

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
      const job = await QueueService.sendEmail(input);
      return { jobId: job.id };
    }),

  getStatus: publicProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ input }) => {
      return QueueService.getJobStatus(input.jobId);
    }),
});
```

### 12. Start Workers

**Create:** `apps/worker/src/index.ts`

```typescript
import { startWorkers } from '@achieveai/queue';

async function main() {
  console.log('Starting BullMQ workers...');
  startWorkers();
  console.log('Workers started successfully');
}

main().catch((error) => {
  console.error('Failed to start workers:', error);
  process.exit(1);
});
```

### 13. Add BullMQ Dashboard (Optional)

```bash
pnpm add @bull-board/api @bull-board/express --filter web
```

**Create dashboard route:**
```typescript
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { emailQueue } from '@achieveai/queue';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [new BullMQAdapter(emailQueue)],
  serverAdapter,
});

// Mount in your Express/Next.js app
```

**See:** [Bull Board](https://github.com/felixmosh/bull-board)

## Security Considerations

- [x] Redis credentials in environment variables
- [x] Use TLS for Redis in production (rediss://)
- [ ] Validate job payloads in workers
- [ ] Implement authentication for dashboard
- [ ] Rate limit job creation
- [ ] Monitor Redis memory usage

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { QueueService, emailQueue } from '@achieveai/queue';

describe('QueueService', () => {
  afterAll(async () => {
    await emailQueue.obliterate({ force: true });
    await emailQueue.close();
  });

  it('should add email to queue', async () => {
    const job = await QueueService.sendEmail({
      to: 'test@example.com',
      subject: 'Test',
      body: 'Hello',
    });

    expect(job.id).toBeTruthy();
  });
});
```

### Integration Tests

- Test job processing end-to-end
- Test job retries on failure
- Test rate limiting
- Test scheduled jobs

## Common Issues & Solutions

### Issue 1: "Connection timeout"

**Symptom:** Workers can't connect to Redis

**Solution:**
- Verify `REDIS_URL` is correct
- Check Redis is running
- Ensure `maxRetriesPerRequest: null` is set

### Issue 2: Jobs Not Processing

**Symptom:** Jobs stuck in queue

**Solution:**
- Ensure workers are running
- Check worker logs for errors
- Verify Redis connection

### Issue 3: Memory Issues

**Symptom:** Redis running out of memory

**Solution:**
- Configure job retention policies
- Use `removeOnComplete` and `removeOnFail`
- Monitor Redis memory usage

## Monitoring & Observability

**Monitor:**
- Queue depths
- Job completion rates
- Failed job counts
- Worker metrics
- Redis memory usage

**BullMQ provides events:**
```typescript
emailQueue.on('waiting', (job) => {
  console.log(`Job ${job.id} waiting`);
});

emailQueue.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});
```

**See:** [BullMQ Events](https://docs.bullmq.io/guide/events)

## Performance Considerations

- Set appropriate concurrency per worker
- Use bulk operations for adding many jobs
- Implement rate limiting for external APIs
- Configure Redis memory limits
- Use separate Redis instances for different workloads
- Scale workers horizontally

## Rollback Strategy

1. Stop all workers
2. Drain queues: `await queue.drain()`
3. Remove queue package from dependencies
4. Clean Redis: `await queue.obliterate({ force: true })`
5. Remove Redis instance

## References

- [BullMQ Documentation](https://docs.bullmq.io)
- [Queue Guide](https://docs.bullmq.io/guide/queues)
- [Worker Guide](https://docs.bullmq.io/guide/workers)
- [Job Options](https://docs.bullmq.io/guide/jobs/job-options)
- [Best Practices](https://docs.bullmq.io/guide/going-to-production)

## Maintenance Notes

**Watch for:**
- BullMQ version updates
- Redis version compatibility
- Memory usage patterns
- Rate limit adjustments

**Update this template when:**
- BullMQ API changes
- New features added
- Performance patterns evolve
