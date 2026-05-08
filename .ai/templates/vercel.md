# Vercel Deployment

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Overview

Vercel provides zero-configuration deployment for Next.js applications with automatic HTTPS, global CDN, preview deployments, and serverless functions.

**Use this when:**
- You're using Next.js
- You want zero-config deployment
- You need preview deployments for PRs
- You want global edge network

**Skip this if:**
- You're not using Next.js as your primary app
- You need full server control
- You have complex deployment requirements

## Prerequisites

- [ ] Vercel account at https://vercel.com
- [ ] GitHub/GitLab/Bitbucket repository
- [ ] Domain name (optional)

## Architecture Decisions

### Deployment Strategy

**Apps affected:**
- `apps/web/` - Main Next.js app → Vercel
- `apps/api/` or worker services → Deploy separately (or use Vercel serverless functions)

**Key decision:** Deploy Next.js frontend to Vercel. For monorepo, either:
1. Deploy only web app to Vercel (recommended)
2. Use Vercel's monorepo support with Turborepo

## Integration Steps

### 1. Connect Repository

**Via Vercel Dashboard:**
1. Go to https://vercel.com/new
2. Import Git Repository
3. Select your repository
4. Vercel auto-detects Next.js

**Or via CLI:**
```bash
npm i -g vercel
vercel login
cd apps/web
vercel
```

### 2. Configure Build Settings

**For monorepo:**

**Root directory:** `apps/web`

**Build command:**
```bash
cd ../.. && pnpm install && pnpm build --filter=web
```

**Output directory:** `.next`

**Install command:**
```bash
pnpm install
```

**See:** [Vercel Monorepo](https://vercel.com/docs/monorepos)

### 3. Configure Environment Variables

**In Vercel Dashboard:** Settings > Environment Variables

**Add all required variables:**
```bash
# Database
DATABASE_URL=postgresql://...

# Auth
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# APIs
STRIPE_SECRET_KEY=...
SENDGRID_API_KEY=...

# etc...
```

**For multiple environments:**
- Production: production deployments
- Preview: PR deployments
- Development: local development (optional)

### 4. Configure vercel.json (Optional)

**Location:** `apps/web/vercel.json`

```json
{
  "buildCommand": "cd ../.. && pnpm build --filter=web",
  "installCommand": "cd ../.. && pnpm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_APP_URL": "https://yourdomain.com"
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

**See:** [vercel.json](https://vercel.com/docs/projects/project-configuration)

### 5. Set Up Custom Domain

**In Vercel Dashboard:** Settings > Domains

1. Add domain: `yourdomain.com`
2. Configure DNS:
   - A record: `76.76.21.21`
   - CNAME: `cname.vercel-dns.com`
3. Wait for DNS propagation
4. HTTPS automatically enabled

**See:** [Custom Domains](https://vercel.com/docs/custom-domains)

### 6. Enable Preview Deployments

**Automatic for PRs:**
- Every PR gets a unique preview URL
- Comment with preview link posted on PR
- Perfect for testing before merge

**Configure in:** Settings > Git

- Enable automatic deployments
- Choose production branch (main)
- Enable preview deployments

### 7. Set Up Redirects

**In:** `apps/web/next.config.js`

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/old-page',
        destination: '/new-page',
        permanent: true,
      },
    ];
  },
};
```

**Or in:** `vercel.json`

```json
{
  "redirects": [
    {
      "source": "/old-page",
      "destination": "/new-page",
      "permanent": true
    }
  ]
}
```

### 8. Configure Edge Functions (Optional)

**For middleware:**
```typescript
// apps/web/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Runs on Vercel Edge Network
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
```

**See:** [Edge Functions](https://vercel.com/docs/functions/edge-functions)

### 9. Set Up Cron Jobs (Optional)

**Create:** `apps/web/vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/cron/daily",
      "schedule": "0 0 * * *"
    }
  ]
}
```

**Create endpoint:** `apps/web/src/app/api/cron/daily/route.ts`

```typescript
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  // Run cron job
  console.log('Running daily cron');

  return NextResponse.json({ success: true });
}
```

**See:** [Cron Jobs](https://vercel.com/docs/cron-jobs)

### 10. Monitor Deployment

**Vercel Dashboard provides:**
- Deployment status and logs
- Analytics (Core Web Vitals)
- Function logs
- Build logs

**View logs:**
```bash
vercel logs [deployment-url]
```

## Security Considerations

- [x] HTTPS automatic
- [x] Environment variables encrypted
- [ ] Add security headers (vercel.json)
- [ ] Protect cron endpoints
- [ ] Use preview deployment protection for internal apps
- [ ] Enable Vercel Authentication (for team apps)

## Testing Strategy

### Preview Deployments

- [ ] Create PR
- [ ] Verify preview deployment
- [ ] Test changes on preview URL
- [ ] Merge after verification

### Production Verification

- [ ] Check deployment status
- [ ] Test production URL
- [ ] Verify environment variables
- [ ] Check function logs

## Common Issues & Solutions

### Issue 1: Build Fails

**Symptom:** Deployment fails during build

**Solution:**
- Check build logs in Vercel dashboard
- Ensure build works locally: `pnpm build`
- Verify all dependencies in package.json
- Check Node.js version compatibility

### Issue 2: Environment Variables Not Working

**Symptom:** App can't access env vars

**Solution:**
- Ensure variables added in Vercel dashboard
- Use `NEXT_PUBLIC_` prefix for client-side vars
- Redeploy after adding variables

### Issue 3: Monorepo Build Issues

**Symptom:** Can't find workspace dependencies

**Solution:**
- Set correct root directory
- Use custom build command
- Ensure pnpm-workspace.yaml at root

## Monitoring & Observability

**Vercel provides:**
- Analytics (page views, Core Web Vitals)
- Speed Insights
- Real-time deployment logs
- Function execution logs

**Monitor:**
- Build success rate
- Deployment duration
- Function execution time
- Bandwidth usage

## Performance Considerations

- Vercel automatically optimizes images
- Edge caching for static assets
- Global CDN distribution
- Serverless functions auto-scale
- Monitor function cold starts

## Cost Considerations

**Vercel Pricing (January 2026):**
- Hobby: Free (personal projects)
- Pro: $20/month (commercial use)
- Enterprise: Custom pricing

**Watch:**
- Bandwidth usage
- Function invocations
- Build minutes

## Rollback Strategy

**Instant rollback:**
1. Go to Deployments in Vercel dashboard
2. Find previous successful deployment
3. Click "Promote to Production"

**Or via CLI:**
```bash
vercel rollback [deployment-url]
```

## CI/CD Integration

**Automatic with Git:**
- Push to main → Production deployment
- Open PR → Preview deployment
- Commit to PR → Updated preview

**Disable auto-deploy (use GitHub Actions):**
```json
// vercel.json
{
  "github": {
    "enabled": false
  }
}
```

**Deploy via GitHub Actions:**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## References

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/nextjs)
- [Monorepo Guide](https://vercel.com/docs/monorepos)
- [Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Custom Domains](https://vercel.com/docs/custom-domains)

## Maintenance Notes

**Watch for:**
- Vercel platform updates
- Pricing changes
- Build time optimizations
- Function timeout limits

**Update this template when:**
- Vercel introduces new features
- Deployment best practices change
- Monorepo support improves
