# Netlify Deployment

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Overview

Netlify provides static site hosting, serverless functions, and edge functions with built-in CI/CD, preview deployments, and global CDN.

**Use this when:**
- You have a static site or JAMstack app
- You want built-in forms and identity
- You need edge functions
- You want deploy previews

**Skip this if:**
- You need complex server-side logic (use Vercel or Render)
- You have a pure Node.js backend

## Prerequisites

- [ ] Netlify account at https://netlify.com
- [ ] GitHub/GitLab/Bitbucket repository
- [ ] Domain name (optional)

## Architecture Decisions

### Deployment Strategy

**Apps affected:**
- `apps/web/` - Next.js or static site → Netlify
- Static builds work best

**Key decision:** Netlify works best with static exports or frameworks with Netlify-specific build plugins. For Next.js, consider Vercel unless using static export.

## Integration Steps

### 1. Connect Repository

**Via Netlify Dashboard:**
1. Go to https://app.netlify.com/start
2. Connect Git provider
3. Select repository
4. Configure build settings

**Or via CLI:**
```bash
npm i -g netlify-cli
netlify login
netlify init
```

### 2. Configure Build Settings

**For Next.js static export:**

**Build command:**
```bash
cd ../.. && pnpm install && pnpm build --filter=web
```

**Publish directory:**
```bash
apps/web/out
```

**Update Next.js config for static export:**
```javascript
// apps/web/next.config.js
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true, // Required for static export
  },
};
```

**For regular frameworks (React, Vue, etc.):**

**Build command:**
```bash
pnpm build
```

**Publish directory:**
```bash
dist
```

**See:** [Build Configuration](https://docs.netlify.com/configure-builds/overview/)

### 3. Create netlify.toml

**Location:** `apps/web/netlify.toml` or root

```toml
[build]
  base = "apps/web"
  command = "cd ../.. && pnpm install && pnpm build --filter=web"
  publish = "out"

[build.environment]
  NODE_VERSION = "20"
  NPM_FLAGS = "--prefix=/dev/null"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

**See:** [netlify.toml](https://docs.netlify.com/configure-builds/file-based-configuration/)

### 4. Configure Environment Variables

**In Netlify Dashboard:** Site settings > Environment variables

**Add variables:**
```bash
# API URLs
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Third-party services
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_STRIPE_KEY=...
```

**For build-time variables:**
```bash
DATABASE_URL=... # Available during build
```

### 5. Set Up Custom Domain

**In Netlify Dashboard:** Site settings > Domain management

1. Click "Add custom domain"
2. Enter domain: `yourdomain.com`
3. Configure DNS:
   - Add CNAME: `www` → `your-site.netlify.app`
   - Or use Netlify DNS for easier setup
4. Enable HTTPS (automatic with Let's Encrypt)

**See:** [Custom Domains](https://docs.netlify.com/domains-https/custom-domains/)

### 6. Serverless Functions

**Create function:**

**Location:** `apps/web/netlify/functions/hello.ts`

```typescript
import { Handler } from '@netlify/functions';

export const handler: Handler = async (event, context) => {
  return {
    statusCode: 200,
    body: JSON.stringify({
      message: 'Hello from Netlify Function',
      path: event.path,
    }),
  };
};
```

**Access at:** `https://yoursite.com/.netlify/functions/hello`

**See:** [Netlify Functions](https://docs.netlify.com/functions/overview/)

### 7. Edge Functions

**Create edge function:**

**Location:** `apps/web/netlify/edge-functions/geolocation.ts`

```typescript
import type { Context } from '@netlify/edge-functions';

export default async (request: Request, context: Context) => {
  const { geo } = context;

  return new Response(
    JSON.stringify({
      country: geo?.country?.code,
      city: geo?.city,
    }),
    {
      headers: { 'content-type': 'application/json' },
    }
  );
};
```

**Configure in netlify.toml:**
```toml
[[edge_functions]]
  function = "geolocation"
  path = "/api/geo"
```

**See:** [Edge Functions](https://docs.netlify.com/edge-functions/overview/)

### 8. Forms (Optional)

**HTML form with Netlify handling:**

```html
<form name="contact" method="POST" data-netlify="true">
  <input type="hidden" name="form-name" value="contact" />
  <input type="text" name="name" />
  <input type="email" name="email" />
  <button type="submit">Submit</button>
</form>
```

**Netlify automatically:**
- Handles form submissions
- Stores submissions in dashboard
- Sends email notifications
- Provides spam protection

**See:** [Netlify Forms](https://docs.netlify.com/forms/setup/)

### 9. Redirects and Rewrites

**In netlify.toml:**

```toml
# Redirect old URLs
[[redirects]]
  from = "/old-page"
  to = "/new-page"
  status = 301

# Proxy API requests
[[redirects]]
  from = "/api/*"
  to = "https://api.yourdomain.com/:splat"
  status = 200

# SPA fallback
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### 10. Deploy Previews

**Automatic for PRs:**
- Every PR gets a deploy preview
- Preview URL posted as comment
- Perfect for testing changes

**Configure in:** Site settings > Build & deploy > Deploy contexts

- **Production:** Main branch
- **Deploy previews:** All PRs
- **Branch deploys:** Specific branches

### 11. Split Testing (A/B Testing)

**In netlify.toml:**

```toml
[[redirects]]
  from = "/*"
  to = "/version-a/:splat"
  status = 200
  conditions = {Cookie = ["version=a"]}

[[redirects]]
  from = "/*"
  to = "/version-b/:splat"
  status = 200
  conditions = {Cookie = ["version=b"]}
```

**See:** [Split Testing](https://docs.netlify.com/site-deploys/split-testing/)

## Security Considerations

- [x] HTTPS automatic with Let's Encrypt
- [x] Environment variables encrypted
- [ ] Add security headers (netlify.toml)
- [ ] Use Netlify Identity for authentication
- [ ] Protect deploy previews with password

**Password protect site:**
```toml
[context.deploy-preview]
  [context.deploy-preview.build]
    command = "npm run build"
  [context.deploy-preview.environment]
    REVIEW_ID = "password123"
```

## Testing Strategy

### Deploy Previews

- [ ] Create PR
- [ ] Check deploy preview URL
- [ ] Test changes on preview
- [ ] Merge after verification

### Production Testing

- [ ] Verify deployment succeeded
- [ ] Check production URL
- [ ] Test forms and functions
- [ ] Verify redirects

## Common Issues & Solutions

### Issue 1: Build Fails

**Symptom:** Build fails on Netlify but works locally

**Solution:**
- Check Node.js version matches local
- Ensure all dependencies in package.json
- Review build logs in Netlify
- Test build with `netlify build` locally

### Issue 2: Functions Not Working

**Symptom:** Functions return 404

**Solution:**
- Ensure functions in `netlify/functions/` directory
- Check netlify.toml configuration
- Verify function syntax
- Check function logs in Netlify dashboard

### Issue 3: Redirects Not Working

**Symptom:** Redirects not triggering

**Solution:**
- Check redirect order (first match wins)
- Verify netlify.toml syntax
- Use `netlify deploy --prod` to test

## Monitoring & Observability

**Netlify provides:**
- Build logs
- Function logs
- Analytics (paid)
- Form submissions
- Deploy history

**Monitor:**
- Build success rate
- Function execution
- Bandwidth usage
- Form submissions

## Performance Considerations

- Global CDN distribution
- Automatic image optimization (paid)
- Prerendering for better SEO
- Edge functions for dynamic content
- Asset optimization

## Cost Considerations

**Netlify Pricing (January 2026):**
- Starter: Free (100GB bandwidth)
- Pro: $19/month
- Business: $99/month

**Watch:**
- Bandwidth usage
- Build minutes
- Function invocations

## Rollback Strategy

**Instant rollback:**
1. Go to Deploys in Netlify dashboard
2. Find previous successful deploy
3. Click "Publish deploy"

**Or via CLI:**
```bash
netlify rollback
```

## CI/CD Integration

**Automatic with Git:**
- Push to main → Production deploy
- Open PR → Deploy preview
- Commit to PR → Updated preview

**Manual deploy:**
```bash
netlify deploy --prod
```

**GitHub Actions (optional):**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Netlify
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run build
      - uses: netlify/actions/cli@master
        with:
          args: deploy --prod
        env:
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

## References

- [Netlify Documentation](https://docs.netlify.com/)
- [Build Configuration](https://docs.netlify.com/configure-builds/overview/)
- [Netlify Functions](https://docs.netlify.com/functions/overview/)
- [Edge Functions](https://docs.netlify.com/edge-functions/overview/)
- [Custom Domains](https://docs.netlify.com/domains-https/custom-domains/)

## Maintenance Notes

**Watch for:**
- Build minute usage
- Bandwidth limits
- Function execution limits
- Platform updates

**Update this template when:**
- Netlify introduces new features
- Build configuration changes
- Edge function capabilities expand
