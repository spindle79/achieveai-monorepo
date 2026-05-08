# Render Deployment

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Overview

Render provides unified cloud platform for deploying web services, static sites, databases, cron jobs, and background workers with automatic HTTPS, health checks, and zero-downtime deploys.

**Use this when:**
- You need full-stack deployment (frontend + backend + database)
- You want Docker support
- You need background workers and cron jobs
- You want managed Postgres/Redis
- You prefer simpler pricing than AWS

**Skip this if:**
- You only need static hosting (Netlify simpler)
- You only need Next.js (Vercel better optimized)
- You need maximum control (use AWS/GCP)

## Prerequisites

- [ ] Render account at https://render.com
- [ ] GitHub/GitLab repository
- [ ] Docker knowledge (optional)

## Architecture Decisions

### Deployment Strategy

**Services to deploy:**
- `apps/web/` → Web Service (Next.js)
- `apps/api/` → Web Service (Node.js API)
- `apps/worker/` → Background Worker
- Database → Managed PostgreSQL

**Key decision:** Render excels at deploying multiple interconnected services. Use for full-stack monorepo deployments.

## Integration Steps

### 1. Deploy Web Service (Next.js)

**In Render Dashboard:**
1. New → Web Service
2. Connect repository
3. Configure:
   - Name: `achieveai-web`
   - Environment: `Node`
   - Build command: `cd apps/web && pnpm install && pnpm build`
   - Start command: `cd apps/web && pnpm start`
   - Instance type: `Starter` (free) or `Standard`

**Or create:** `render.yaml` (Infrastructure as Code)

```yaml
services:
  - type: web
    name: achieveai-web
    env: node
    region: oregon
    plan: starter
    buildCommand: cd apps/web && pnpm install && pnpm build
    startCommand: cd apps/web && pnpm start
    healthCheckPath: /
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: achieveai-db
          property: connectionString
```

**See:** [Web Services](https://render.com/docs/web-services)

### 2. Deploy API Service

**Create:** `render.yaml`

```yaml
services:
  - type: web
    name: achieveai-api
    env: node
    region: oregon
    plan: starter
    buildCommand: cd packages/api && pnpm install && pnpm build
    startCommand: cd packages/api && node dist/index.js
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3001
```

**Or with Docker:**

```yaml
services:
  - type: web
    name: achieveai-api
    env: docker
    dockerfilePath: ./packages/api/Dockerfile
    dockerContext: ./
```

**Create Dockerfile:**

**Location:** `packages/api/Dockerfile`

```dockerfile
FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy workspace files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages ./packages

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build
RUN pnpm build --filter=@achieveai/api

# Production image
FROM node:20-alpine
WORKDIR /app

COPY --from=base /app/packages/api/dist ./dist
COPY --from=base /app/packages/api/package.json ./
COPY --from=base /app/node_modules ./node_modules

EXPOSE 3001

CMD ["node", "dist/index.js"]
```

### 3. Deploy Background Worker

```yaml
services:
  - type: worker
    name: achieveai-worker
    env: node
    buildCommand: cd apps/worker && pnpm install && pnpm build
    startCommand: cd apps/worker && node dist/index.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: REDIS_URL
        fromService:
          name: achieveai-redis
          type: redis
          property: connectionString
```

**See:** [Background Workers](https://render.com/docs/background-workers)

### 4. Deploy Database

```yaml
databases:
  - name: achieveai-db
    databaseName: achieveai
    plan: starter
    region: oregon
    postgresMajorVersion: 16
```

**Or create manually:**
1. New → PostgreSQL
2. Name: `achieveai-db`
3. Plan: `Starter` (free) or `Standard`
4. Copy connection string

**Use in services:**
```yaml
envVars:
  - key: DATABASE_URL
    fromDatabase:
      name: achieveai-db
      property: connectionString
```

### 5. Deploy Redis

```yaml
services:
  - type: redis
    name: achieveai-redis
    plan: starter
    region: oregon
    maxmemoryPolicy: allkeys-lru
```

**Use in services:**
```yaml
envVars:
  - key: REDIS_URL
    fromService:
      name: achieveai-redis
      type: redis
      property: connectionString
```

### 6. Set Up Cron Jobs

```yaml
services:
  - type: cron
    name: daily-report
    env: node
    schedule: "0 0 * * *" # Daily at midnight
    buildCommand: pnpm install
    startCommand: node scripts/daily-report.js
```

**See:** [Cron Jobs](https://render.com/docs/cronjobs)

### 7. Configure Custom Domain

**In Render Dashboard:**
1. Service → Settings → Custom Domain
2. Add domain: `yourdomain.com`
3. Configure DNS:
   - CNAME: `www` → `your-service.onrender.com`
   - Or A record: Use Render's IP
4. HTTPS automatic with Let's Encrypt

### 8. Environment Variables

**Via Dashboard:**
- Service → Environment
- Add key-value pairs
- Mark sensitive vars as "Secret"

**Via render.yaml:**
```yaml
envVars:
  - key: API_KEY
    sync: false # Won't sync from file (use dashboard for secrets)
  - key: NEXT_PUBLIC_URL
    value: https://yourdomain.com
```

### 9. Set Up Health Checks

```yaml
services:
  - type: web
    name: achieveai-api
    healthCheckPath: /health
```

**Create health endpoint:**

```typescript
// packages/api/src/routes/health.ts
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});
```

### 10. Zero-Downtime Deploys

**Automatic with Render:**
- New instances started before old ones shut down
- Health checks ensure new instance ready
- Gradual traffic shift

**Configure:**
```yaml
services:
  - type: web
    name: achieveai-api
    autoDeploy: true # Auto-deploy on git push
    healthCheckPath: /health
```

### 11. Private Services

**For internal services (not public):**

```yaml
services:
  - type: pserv # Private service
    name: internal-api
    env: node
    buildCommand: pnpm build
    startCommand: node dist/index.js
```

**Access from other services:**
```yaml
envVars:
  - key: INTERNAL_API_URL
    value: http://internal-api:10000
```

### 12. Deploy via render.yaml

**Complete example:**

**Location:** `render.yaml` (repository root)

```yaml
services:
  # Frontend
  - type: web
    name: achieveai-web
    env: node
    region: oregon
    plan: starter
    buildCommand: pnpm install && pnpm build --filter=web
    startCommand: cd apps/web && pnpm start
    healthCheckPath: /
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: achieveai-db
          property: connectionString
      - key: NEXT_PUBLIC_API_URL
        value: https://achieveai-api.onrender.com

  # API
  - type: web
    name: achieveai-api
    env: node
    region: oregon
    plan: starter
    buildCommand: pnpm install && pnpm build --filter=@achieveai/api
    startCommand: cd packages/api && node dist/index.js
    healthCheckPath: /health
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: achieveai-db
          property: connectionString
      - key: REDIS_URL
        fromService:
          name: achieveai-redis
          type: redis
          property: connectionString

  # Worker
  - type: worker
    name: achieveai-worker
    env: node
    region: oregon
    plan: starter
    buildCommand: pnpm install && pnpm build --filter=worker
    startCommand: cd apps/worker && node dist/index.js
    envVars:
      - key: REDIS_URL
        fromService:
          name: achieveai-redis
          type: redis
          property: connectionString

  # Redis
  - type: redis
    name: achieveai-redis
    plan: starter
    region: oregon
    maxmemoryPolicy: allkeys-lru

databases:
  # PostgreSQL
  - name: achieveai-db
    databaseName: achieveai
    plan: starter
    region: oregon
```

**Deploy:**
1. Commit `render.yaml` to repository
2. Connect repo in Render dashboard
3. Render auto-detects and deploys all services

**See:** [Infrastructure as Code](https://render.com/docs/infrastructure-as-code)

## Security Considerations

- [x] HTTPS automatic
- [x] Environment variables encrypted
- [ ] Use private services for internal APIs
- [ ] Enable IP whitelisting (paid plans)
- [ ] Use secrets for sensitive data
- [ ] Enable DDoS protection (paid plans)

## Testing Strategy

### Preview Environments

- Create PR
- Render creates preview environment (paid)
- Test changes on preview URL

### Manual Testing

- [ ] Deploy to production
- [ ] Check service health
- [ ] Verify database connections
- [ ] Test API endpoints
- [ ] Monitor logs

## Common Issues & Solutions

### Issue 1: Build Fails

**Symptom:** Build fails on Render

**Solution:**
- Check build logs
- Ensure build works locally
- Verify Node.js version
- Check monorepo paths

### Issue 2: Service Won't Start

**Symptom:** Service fails health checks

**Solution:**
- Check start command is correct
- Verify PORT environment variable used
- Review service logs
- Test locally with same commands

### Issue 3: Database Connection Issues

**Symptom:** Can't connect to database

**Solution:**
- Verify DATABASE_URL is correct
- Check database is running
- Ensure services in same region (faster)
- Review connection pool settings

## Monitoring & Observability

**Render provides:**
- Real-time logs
- Metrics (CPU, memory, requests)
- Deploy history
- Health check status

**Monitor:**
- Service uptime
- Response times
- Resource usage
- Deploy success rate

## Performance Considerations

- Choose closest region to users
- Use private services for internal communication
- Enable auto-scaling (paid)
- Use Redis for caching
- Monitor database performance

## Cost Considerations

**Render Pricing (January 2026):**
- Starter: Free (750 hours/month)
- Standard: $7/month per service
- PostgreSQL Starter: Free
- PostgreSQL Standard: $7/month
- Redis Starter: Free

**Watch:**
- Service count
- Database size
- Bandwidth usage

## Rollback Strategy

**In Render Dashboard:**
1. Go to service → Deploys
2. Find previous successful deploy
3. Click "Rollback to this version"

**Instant rollback** to any previous deploy

## CI/CD Integration

**Automatic:**
- Push to main → Automatic deploy
- Render builds and deploys automatically

**Manual deploy:**
```bash
# Via Render API
curl -X POST https://api.render.com/deploy/srv-xxxxx?key=your-deploy-key
```

## References

- [Render Documentation](https://render.com/docs)
- [Web Services](https://render.com/docs/web-services)
- [Background Workers](https://render.com/docs/background-workers)
- [Databases](https://render.com/docs/databases)
- [Infrastructure as Code](https://render.com/docs/infrastructure-as-code)

## Maintenance Notes

**Watch for:**
- Service resource usage
- Database size limits
- Build times
- Deploy frequency

**Update this template when:**
- Render introduces new features
- Pricing changes
- New service types added
