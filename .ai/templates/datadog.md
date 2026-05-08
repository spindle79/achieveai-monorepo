# Datadog Monitoring

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `dd-trace`: v5.28.0 (tested)
- `@datadog/browser-rum`: v5.32.0 (tested, for frontend)

## Overview

Datadog provides comprehensive monitoring including APM (Application Performance Monitoring), logs, metrics, and real user monitoring (RUM) for full-stack observability.

**Use this when:**
- You need enterprise monitoring
- You want APM + logs + metrics in one platform
- You need distributed tracing
- You have complex microservices

**Skip this if:**
- You only need error tracking (use Sentry)
- Budget is limited (Datadog is expensive)
- You have simple monitoring needs

## Prerequisites

- [ ] Datadog account at https://datadog.com
- [ ] API key and application key
- [ ] RUM application created

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/` - Frontend RUM
- `apps/api/` or `packages/api/` - Backend APM
- All packages - Logging

**Key decision:** Use Datadog RUM for frontend monitoring and APM for backend tracing. Centralize logs from all services.

## Integration Steps

### 1. Backend APM (Node.js)

**Install:**
```bash
pnpm add dd-trace --filter @achieveai/api
```

**Configure Environment Variables:**
```bash
DD_API_KEY=your-api-key
DD_SITE=datadoghq.com # or datadoghq.eu
DD_SERVICE=achieveai-api
DD_ENV=production
DD_VERSION=1.0.0
```

**Initialize (MUST be first import):**

**Location:** `packages/api/src/index.ts`

```typescript
// MUST be the very first import
import tracer from 'dd-trace';

tracer.init({
  logInjection: true,
  runtimeMetrics: true,
  profiling: true,
});

// Rest of your imports
import express from 'express';
// ...
```

**For Next.js API routes:**

**Location:** `apps/web/instrumentation.ts` (Next.js 15+)

```typescript
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const tracer = await import('dd-trace');
    tracer.default.init({
      logInjection: true,
      runtimeMetrics: true,
    });
  }
}
```

**See:** [Datadog Node.js APM](https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/nodejs/)

### 2. Frontend RUM (Real User Monitoring)

**Install:**
```bash
pnpm add @datadog/browser-rum --filter web
```

**Configure Environment Variables:**
```bash
NEXT_PUBLIC_DD_APPLICATION_ID=your-app-id
NEXT_PUBLIC_DD_CLIENT_TOKEN=your-client-token
NEXT_PUBLIC_DD_SITE=datadoghq.com
```

**Create RUM Component:**

**Location:** `apps/web/src/components/DatadogRUM.tsx`

```typescript
'use client';

import { datadogRum } from '@datadog/browser-rum';
import { useEffect } from 'react';

export function DatadogRUM() {
  useEffect(() => {
    datadogRum.init({
      applicationId: process.env.NEXT_PUBLIC_DD_APPLICATION_ID!,
      clientToken: process.env.NEXT_PUBLIC_DD_CLIENT_TOKEN!,
      site: process.env.NEXT_PUBLIC_DD_SITE!,
      service: 'achieveai-web',
      env: process.env.NODE_ENV,
      version: '1.0.0',
      sessionSampleRate: 100,
      sessionReplaySampleRate: 20,
      trackUserInteractions: true,
      trackResources: true,
      trackLongTasks: true,
      defaultPrivacyLevel: 'mask-user-input',
    });

    datadogRum.startSessionReplayRecording();
  }, []);

  return null;
}
```

**Add to Layout:**

**Location:** `apps/web/src/app/layout.tsx`

```typescript
import { DatadogRUM } from '@/components/DatadogRUM';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {process.env.NODE_ENV === 'production' && <DatadogRUM />}
      </body>
    </html>
  );
}
```

**See:** [Datadog RUM](https://docs.datadoghq.com/real_user_monitoring/browser/)

### 3. Custom Metrics

**Backend:**
```typescript
import tracer from 'dd-trace';

const dogstatsd = tracer.dogstatsd;

// Increment counter
dogstatsd.increment('api.request.count', 1, { endpoint: '/users' });

// Gauge
dogstatsd.gauge('api.queue.size', 42);

// Histogram
dogstatsd.histogram('api.response.time', 250);
```

**Frontend:**
```typescript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.addAction('checkout.completed', {
  amount: 99.99,
  currency: 'USD',
});
```

### 4. Custom Spans (Distributed Tracing)

```typescript
import tracer from 'dd-trace';

async function processOrder(orderId: string) {
  const span = tracer.startSpan('process.order', {
    tags: {
      'order.id': orderId,
    },
  });

  try {
    // Step 1
    const childSpan = tracer.startSpan('fetch.order', {
      childOf: span,
    });
    const order = await fetchOrder(orderId);
    childSpan.finish();

    // Step 2
    await updateInventory(order);

    span.setTag('order.status', 'completed');
  } catch (error) {
    span.setTag('error', true);
    span.setTag('error.message', error.message);
    throw error;
  } finally {
    span.finish();
  }
}
```

### 5. Log Integration

**Using Winston:**
```bash
pnpm add winston
```

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
  ],
});

// Logs will include trace ID for correlation
logger.info('User logged in', { userId: '123' });
```

**Datadog automatically injects:** `dd.trace_id`, `dd.span_id`

**See:** [Log Injection](https://docs.datadoghq.com/tracing/other_telemetry/connect_logs_and_traces/nodejs/)

### 6. Error Tracking

**Automatic error capture** with APM and RUM

**Manual error reporting:**
```typescript
import { datadogRum } from '@datadog/browser-rum';

try {
  throw new Error('Payment failed');
} catch (error) {
  datadogRum.addError(error, {
    paymentId: '123',
    amount: 99.99,
  });
}
```

### 7. User Context

```typescript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.setUser({
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
});

// Clear on logout
datadogRum.clearUser();
```

### 8. Set Up Dashboards

**In Datadog Dashboard:**
1. Create custom dashboard
2. Add widgets:
   - APM metrics (latency, throughput, errors)
   - RUM metrics (page load time, errors)
   - Custom metrics
3. Set up monitors and alerts

### 9. Create Alerts

**In Datadog:**
1. Go to Monitors > New Monitor
2. Select metric (e.g., error rate)
3. Set threshold
4. Configure notifications (email, Slack, PagerDuty)

### 10. Profiling (Optional)

**Already enabled in tracer.init():**
```typescript
tracer.init({
  profiling: true, // CPU and heap profiling
});
```

**View profiles:** APM > Profiling

**See:** [Continuous Profiler](https://docs.datadoghq.com/profiler/)

## Security Considerations

- [x] API key only on server-side
- [x] Client token public (limited permissions)
- [x] Mask sensitive data in RUM
- [ ] Filter PII from logs
- [ ] Use environment-specific keys
- [ ] Restrict API key permissions

**Sanitize data:**
```typescript
datadogRum.init({
  beforeSend: (event) => {
    // Remove sensitive data
    if (event.view?.url) {
      event.view.url = event.view.url.replace(/token=[^&]*/, 'token=REDACTED');
    }
    return true;
  },
});
```

## Testing Strategy

### Manual Testing

- [ ] Trigger error and check Datadog
- [ ] Make API request and check APM trace
- [ ] Check RUM session in Datadog
- [ ] Verify custom metrics
- [ ] Test distributed tracing across services

### Verify Installation

```bash
# Check tracer loaded
curl localhost:3000/api/health
# View trace in Datadog APM
```

## Common Issues & Solutions

### Issue 1: Traces Not Appearing

**Symptom:** No traces in APM

**Solution:**
- Ensure `dd-trace` is first import
- Check DD_API_KEY is set
- Verify DD_SITE matches your region
- Check network connectivity to Datadog

### Issue 2: High Memory Usage

**Symptom:** Node.js memory increases

**Solution:**
- Reduce profiling: `profiling: false`
- Adjust sampling rate
- Monitor tracer memory usage

### Issue 3: RUM Not Loading

**Symptom:** No RUM sessions

**Solution:**
- Check client token is correct
- Verify site matches (datadoghq.com vs datadoghq.eu)
- Check browser console for errors

## Monitoring & Observability

**Datadog provides:**
- APM traces and service maps
- Real user monitoring
- Log aggregation
- Custom metrics and dashboards
- Alerting and notifications
- Synthetic monitoring

**Monitor:**
- Error rates
- Response times (p50, p95, p99)
- Database query performance
- Frontend page load times
- User journeys

## Performance Considerations

- APM adds <5ms overhead
- RUM adds ~50KB to bundle
- Sample rates reduce data volume
- Profiling adds minimal overhead
- Use async logging

## Rollback Strategy

1. Disable tracer: remove `dd-trace` initialization
2. Remove RUM component
3. Uninstall packages
4. Remove environment variables
5. Keep historical data in Datadog

## References

- [Datadog Documentation](https://docs.datadoghq.com)
- [Node.js APM](https://docs.datadoghq.com/tracing/trace_collection/dd_libraries/nodejs/)
- [Browser RUM](https://docs.datadoghq.com/real_user_monitoring/browser/)
- [Custom Metrics](https://docs.datadoghq.com/metrics/custom_metrics/)
- [Distributed Tracing](https://docs.datadoghq.com/tracing/)

## Maintenance Notes

**Watch for:**
- Datadog pricing changes
- Data retention limits
- dd-trace version updates
- Sampling rate adjustments

**Update this template when:**
- Datadog SDK updates
- New monitoring features added
- Integration patterns change
