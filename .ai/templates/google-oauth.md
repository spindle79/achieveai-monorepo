# Google OAuth Integration

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

This template works with:
- `@supabase/supabase-js`: v2.45.0 (if using Supabase Auth)
- `next-auth`: v5.0.0-beta.25 (if using Auth.js)
- Or manual implementation with `googleapis`: v144.0.0

## Overview

Google OAuth allows users to sign in with their Google account. This template covers integration using either Supabase Auth or Auth.js.

**Use this when:**
- Users prefer signing in with Google
- You want to reduce password management
- You need access to Google user profile data

**Skip this if:**
- Your target users don't use Google
- You need other OAuth providers only

## Prerequisites

- [ ] Google Cloud Console project created
- [ ] OAuth 2.0 credentials configured
- [ ] Authorized redirect URIs set up
- [ ] Consent screen configured

## Architecture Decisions

### Where This Lives

**Packages affected:**
- Depends on your auth provider (Supabase or Auth.js)
- See respective templates for full integration

**Key decision:** Google OAuth is a provider configuration, not a standalone integration. Choose your auth framework first (Supabase or Auth.js), then enable Google as a provider.

## Integration Steps

### 1. Set Up Google Cloud Console

**Navigate to:** [Google Cloud Console](https://console.cloud.google.com)

1. Create a new project or select existing
2. Go to "APIs & Services" > "Credentials"
3. Click "Create Credentials" > "OAuth client ID"
4. Select "Web application"
5. Add authorized JavaScript origins:
   - Development: `http://localhost:3000`
   - Production: `https://yourdomain.com`
6. Add authorized redirect URIs:
   - Supabase: `https://your-project.supabase.co/auth/v1/callback`
   - Auth.js: `https://yourdomain.com/api/auth/callback/google`
   - Development: Replace with localhost URLs

**See:** [Google OAuth Setup](https://support.google.com/cloud/answer/6158849)

### 2. Configure Consent Screen

**Navigate to:** "APIs & Services" > "OAuth consent screen"

1. Choose "External" user type
2. Fill in application name, user support email, developer contact
3. Add scopes (at minimum):
   - `openid`
   - `email`
   - `profile`
4. Add test users for development
5. Review and save

### 3. Get OAuth Credentials

Copy your:
- Client ID
- Client Secret

**Important:** Never commit these to version control

### 4a. Integration with Supabase Auth

**Add environment variables:**
```bash
# Already configured if using Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**In Supabase Dashboard:**
1. Go to Authentication > Providers
2. Enable "Google"
3. Enter Client ID and Client Secret
4. Save configuration

**Frontend implementation:**
```typescript
'use client';

import { createClient } from '@/lib/supabase/client';
import { Button } from '@achieveai/ui';

export function GoogleLoginButton() {
  const supabase = createClient();

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  return <Button onClick={handleGoogleLogin}>Sign in with Google</Button>;
}
```

**See:** [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google)

### 4b. Integration with Auth.js

**Add environment variables:**
```bash
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
```

**Update:** `apps/web/src/lib/auth.ts`
```typescript
import Google from 'next-auth/providers/google';

export const authConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
  ],
  // ... rest of config
};
```

**Frontend implementation:**
```typescript
import { signIn } from '@/lib/auth';
import { Button } from '@achieveai/ui';

export function GoogleLoginButton() {
  return (
    <form
      action={async () => {
        'use server';
        await signIn('google', { redirectTo: '/dashboard' });
      }}
    >
      <Button type="submit">Sign in with Google</Button>
    </form>
  );
}
```

**See:** [Auth.js Google Provider](https://authjs.dev/getting-started/providers/google)

### 5. Request Additional Scopes (Optional)

**For accessing Google APIs:**

Supabase:
```typescript
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    scopes: 'https://www.googleapis.com/auth/calendar.readonly',
  },
});
```

Auth.js:
```typescript
Google({
  authorization: {
    params: {
      scope: 'openid email profile https://www.googleapis.com/auth/calendar.readonly',
    },
  },
})
```

**Common scopes:**
- Calendar: `https://www.googleapis.com/auth/calendar.readonly`
- Gmail: `https://www.googleapis.com/auth/gmail.readonly`
- Drive: `https://www.googleapis.com/auth/drive.readonly`

**See:** [Google OAuth Scopes](https://developers.google.com/identity/protocols/oauth2/scopes)

## Security Considerations

- [x] Client secret stored in environment variables
- [x] Redirect URIs whitelist configured
- [ ] Verify state parameter (handled by auth library)
- [ ] Implement CSRF protection (handled by auth library)
- [ ] Review requested scopes (request minimum needed)

**See:** [Google OAuth Security](https://developers.google.com/identity/protocols/oauth2/web-server#security-considerations)

## Testing Strategy

### Manual Testing

- [ ] Click "Sign in with Google" button
- [ ] Verify Google consent screen appears
- [ ] Grant permissions
- [ ] Verify successful redirect and login
- [ ] Check user profile data received
- [ ] Test logout and re-login
- [ ] Test with different Google accounts

### Edge Cases

- [ ] Test when user denies consent
- [ ] Test with revoked access
- [ ] Test account linking (existing user)
- [ ] Test with organizational Google accounts

## Common Issues & Solutions

### Issue 1: "redirect_uri_mismatch"

**Symptom:** OAuth fails with redirect URI error

**Solution:** Ensure redirect URI in Google Console exactly matches your callback URL (including protocol and trailing slashes)

### Issue 2: "Access Denied" on Consent Screen

**Symptom:** Users can't sign in, see access denied error

**Solution:**
- Ensure app is published (or user is added as test user)
- Check consent screen configuration is complete

### Issue 3: User Info Not Received

**Symptom:** Login works but user data is missing

**Solution:** Ensure `email` and `profile` scopes are requested

## Monitoring & Observability

**Monitor:**
- Google OAuth success/failure rates
- Token expiration and refresh patterns
- API quota usage (if accessing Google APIs)

**Google Cloud Console provides:**
- OAuth request metrics
- Error logs
- API usage quotas

## Performance Considerations

- OAuth flow adds one redirect (minimal impact)
- Access tokens cached by auth provider
- Refresh tokens enable seamless re-authentication

## Rollback Strategy

**Supabase:**
1. Disable Google provider in Supabase dashboard
2. Remove Google login button from UI

**Auth.js:**
1. Remove Google provider from `auth.ts`
2. Remove environment variables
3. Remove Google login button from UI

**Google Cloud:**
- Revoke credentials in Google Cloud Console
- Or simply remove redirect URIs

## References

- [Google Identity Documentation](https://developers.google.com/identity)
- [OAuth 2.0 for Web Apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Auth.js Google Provider](https://authjs.dev/getting-started/providers/google)

## Maintenance Notes

**Watch for:**
- Google OAuth API changes
- New security requirements
- Consent screen policy updates
- Quota limit changes

**Update this template when:**
- Google changes OAuth flow
- New security best practices emerge
- Scopes are added/deprecated
