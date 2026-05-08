# GitHub OAuth Integration

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

This template works with:
- `@supabase/supabase-js`: v2.45.0 (if using Supabase Auth)
- `next-auth`: v5.0.0-beta.25 (if using Auth.js)
- Or manual implementation with `@octokit/oauth-app`: v7.1.0

## Overview

GitHub OAuth allows users to sign in with their GitHub account, popular for developer-focused applications.

**Use this when:**
- Your application targets developers
- You need access to GitHub user data or repositories
- You want social proof (show GitHub profile)

**Skip this if:**
- Your users aren't developers
- You don't need GitHub integration

## Prerequisites

- [ ] GitHub account
- [ ] OAuth App registered on GitHub
- [ ] Client ID and Client Secret obtained

## Architecture Decisions

### Where This Lives

**Packages affected:**
- Depends on your auth provider (Supabase or Auth.js)
- See respective templates for full integration

**Key decision:** GitHub OAuth is a provider configuration within your chosen auth framework.

## Integration Steps

### 1. Create GitHub OAuth App

**Navigate to:** [GitHub Developer Settings](https://github.com/settings/developers)

1. Click "New OAuth App"
2. Fill in application details:
   - Application name: Your app name
   - Homepage URL: `https://yourdomain.com` (or `http://localhost:3000` for dev)
   - Authorization callback URL:
     - Supabase: `https://your-project.supabase.co/auth/v1/callback`
     - Auth.js: `https://yourdomain.com/api/auth/callback/github`
     - Development: Use localhost URLs
3. Click "Register application"
4. Generate a new client secret

**See:** [GitHub OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### 2. Get Credentials

Copy your:
- Client ID
- Client Secret

**Important:** Store client secret securely, never commit to version control

### 3a. Integration with Supabase Auth

**Add environment variables:**
```bash
# Already configured if using Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**In Supabase Dashboard:**
1. Go to Authentication > Providers
2. Enable "GitHub"
3. Enter Client ID and Client Secret
4. Save configuration

**Frontend implementation:**
```typescript
'use client';

import { createClient } from '@/lib/supabase/client';
import { Button } from '@achieveai/ui';

export function GitHubLoginButton() {
  const supabase = createClient();

  const handleGitHubLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  return <Button onClick={handleGitHubLogin}>Sign in with GitHub</Button>;
}
```

**See:** [Supabase GitHub OAuth](https://supabase.com/docs/guides/auth/social-login/auth-github)

### 3b. Integration with Auth.js

**Add environment variables:**
```bash
AUTH_GITHUB_ID=your-github-client-id
AUTH_GITHUB_SECRET=your-github-client-secret
```

**Update:** `apps/web/src/lib/auth.ts`
```typescript
import GitHub from 'next-auth/providers/github';

export const authConfig = {
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  // ... rest of config
};
```

**Frontend implementation:**
```typescript
import { signIn } from '@/lib/auth';
import { Button } from '@achieveai/ui';

export function GitHubLoginButton() {
  return (
    <form
      action={async () => {
        'use server';
        await signIn('github', { redirectTo: '/dashboard' });
      }}
    >
      <Button type="submit">Sign in with GitHub</Button>
    </form>
  );
}
```

**See:** [Auth.js GitHub Provider](https://authjs.dev/getting-started/providers/github)

### 4. Request Additional Scopes (Optional)

**For accessing GitHub data:**

Supabase:
```typescript
await supabase.auth.signInWithOAuth({
  provider: 'github',
  options: {
    scopes: 'read:user user:email repo',
  },
});
```

Auth.js:
```typescript
GitHub({
  authorization: {
    params: {
      scope: 'read:user user:email repo',
    },
  },
})
```

**Common scopes:**
- `read:user` - Read user profile data
- `user:email` - Access user email addresses
- `repo` - Access repositories
- `read:org` - Read organization membership
- `gist` - Access gists

**See:** [GitHub OAuth Scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps)

### 5. Access GitHub API (Optional)

**If you need to call GitHub API after authentication:**

```typescript
// Example: Get user repositories
async function getUserRepos(accessToken: string) {
  const response = await fetch('https://api.github.com/user/repos', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
    },
  });
  return response.json();
}
```

**See:** [GitHub REST API](https://docs.github.com/en/rest)

## Security Considerations

- [x] Client secret in environment variables
- [x] Callback URL whitelist configured
- [ ] Validate state parameter (handled by auth library)
- [ ] Request minimum required scopes
- [ ] Store access tokens securely

**See:** [GitHub OAuth Security](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)

## Testing Strategy

### Manual Testing

- [ ] Click "Sign in with GitHub"
- [ ] Verify GitHub authorization page appears
- [ ] Grant permissions
- [ ] Verify successful redirect and login
- [ ] Check user profile data (username, avatar, email)
- [ ] Test logout and re-login
- [ ] Test with different GitHub accounts
- [ ] Test with organization accounts

### Edge Cases

- [ ] User denies authorization
- [ ] User with no public email
- [ ] User revokes access
- [ ] Account linking (existing email)

## Common Issues & Solutions

### Issue 1: "The redirect_uri MUST match the registered callback URL"

**Symptom:** OAuth fails with callback URL error

**Solution:** Ensure callback URL in GitHub app settings exactly matches your auth callback (check protocol, domain, path)

### Issue 2: Email Not Returned

**Symptom:** User authenticates but email is null

**Solution:**
- Request `user:email` scope
- User may have private email - prompt to make primary email public or manually collect

### Issue 3: Organization Access Required

**Symptom:** Can't access user's organization data

**Solution:** User must grant organization access during OAuth flow or in GitHub settings

## Monitoring & Observability

**Monitor:**
- GitHub OAuth success/failure rates
- Scope authorization patterns
- API rate limit usage
- Token refresh patterns

**GitHub provides:**
- OAuth app analytics
- API rate limit headers
- Webhook events for app installations

## Performance Considerations

- OAuth flow adds one redirect (minimal impact)
- GitHub API has rate limits (5,000/hour authenticated)
- Cache user data to reduce API calls
- Use conditional requests with ETags

**See:** [GitHub Rate Limiting](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

## Rollback Strategy

**Supabase:**
1. Disable GitHub provider in Supabase dashboard
2. Remove GitHub login button

**Auth.js:**
1. Remove GitHub provider from `auth.ts`
2. Remove environment variables
3. Remove GitHub login button

**GitHub:**
- Revoke OAuth app in GitHub settings
- Or remove callback URL

## References

- [GitHub OAuth Apps Documentation](https://docs.github.com/en/apps/oauth-apps)
- [Building OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps)
- [Supabase GitHub OAuth](https://supabase.com/docs/guides/auth/social-login/auth-github)
- [Auth.js GitHub Provider](https://authjs.dev/getting-started/providers/github)

## Maintenance Notes

**Watch for:**
- GitHub OAuth API changes
- New security requirements
- Scope deprecations
- Rate limit changes

**Update this template when:**
- GitHub changes OAuth flow
- New scopes added
- Best practices updated
