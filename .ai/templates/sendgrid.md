# SendGrid Email Service

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- `@sendgrid/mail`: v8.1.4 (tested)

## Overview

SendGrid provides reliable email delivery with templates, analytics, and high deliverability rates. Ideal for transactional emails (notifications, receipts, password resets).

**Use this when:**
- You need reliable transactional email
- You want email templates and personalization
- You need email analytics and tracking
- You want to avoid managing SMTP servers

**Skip this if:**
- You prefer all-in-one solutions (Supabase includes email)
- You only send occasional emails (use Resend for simpler API)
- You need advanced marketing features (use dedicated marketing platform)

## Prerequisites

- [ ] SendGrid account created at https://sendgrid.com
- [ ] API key generated
- [ ] Sender identity verified (email or domain)

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/email/` - New package for email utilities
- `packages/api/src/` - Send emails from tRPC procedures
- `packages/queue/src/` - Queue email jobs for async sending

**Key decision:** Create a dedicated `@achieveai/email` package for email templates and sending logic. Queue email jobs using your queue system (pg-boss, BullMQ, or Inngest) for reliability.

## Integration Steps

### 1. Create Email Package

```bash
mkdir -p packages/email
cd packages/email
pnpm init
```

**Edit:** `packages/email/package.json`
```json
{
  "name": "@achieveai/email",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "dependencies": {
    "@sendgrid/mail": "^8.1.4"
  }
}
```

### 2. Configure Environment Variables

**Add to:** `.env.local` and `.env.example`

```bash
SENDGRID_API_KEY=SG.your-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME="Your App Name"
```

### 3. Create SendGrid Client

**Location:** `packages/email/src/client.ts`

```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export { sgMail };
```

### 4. Create Email Templates

**Location:** `packages/email/src/templates/welcome.ts`

```typescript
export function getWelcomeEmail(data: {
  userName: string;
  loginUrl: string;
}) {
  return {
    subject: 'Welcome to AchieveAI!',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button {
              display: inline-block;
              padding: 12px 24px;
              background-color: #0070f3;
              color: white;
              text-decoration: none;
              border-radius: 5px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Welcome, ${data.userName}!</h1>
            <p>Thanks for signing up. We're excited to have you on board.</p>
            <p>
              <a href="${data.loginUrl}" class="button">Get Started</a>
            </p>
            <p>If you have any questions, just reply to this email.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Welcome, ${data.userName}!

      Thanks for signing up. We're excited to have you on board.

      Get started: ${data.loginUrl}

      If you have any questions, just reply to this email.
    `,
  };
}
```

**For production:** Consider using SendGrid's Dynamic Templates instead

**See:** [SendGrid Dynamic Templates](https://docs.sendgrid.com/ui/sending-email/how-to-send-an-email-with-dynamic-templates)

### 5. Create Email Service

**Location:** `packages/email/src/index.ts`

```typescript
import { sgMail } from './client';
import { getWelcomeEmail } from './templates/welcome';

export class EmailService {
  static async sendWelcomeEmail(to: string, data: {
    userName: string;
    loginUrl: string;
  }) {
    const template = getWelcomeEmail(data);

    const msg = {
      to,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL!,
        name: process.env.SENDGRID_FROM_NAME!,
      },
      subject: template.subject,
      text: template.text,
      html: template.html,
    };

    try {
      await sgMail.send(msg);
      console.log(`Welcome email sent to ${to}`);
      return { success: true };
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }

  static async sendPasswordReset(to: string, resetUrl: string) {
    const msg = {
      to,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL!,
        name: process.env.SENDGRID_FROM_NAME!,
      },
      subject: 'Reset Your Password',
      html: `
        <h1>Password Reset</h1>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link expires in 1 hour.</p>
      `,
      text: `
        Password Reset

        Click the link below to reset your password:
        ${resetUrl}

        This link expires in 1 hour.
      `,
    };

    await sgMail.send(msg);
    return { success: true };
  }

  // Bulk send
  static async sendBulk(emails: Array<{
    to: string;
    subject: string;
    html: string;
    text: string;
  }>) {
    const messages = emails.map((email) => ({
      ...email,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL!,
        name: process.env.SENDGRID_FROM_NAME!,
      },
    }));

    await sgMail.send(messages);
    return { success: true, count: messages.length };
  }
}

export * from './templates/welcome';
```

### 6. Integrate with Queue (Recommended)

**Location:** `packages/queue/src/workers/email-worker.ts` (if using pg-boss/BullMQ)

```typescript
import { EmailService } from '@achieveai/email';

export async function sendEmailWorker(job: Job<SendEmailJob>) {
  const { to, type, data } = job.data;

  switch (type) {
    case 'welcome':
      await EmailService.sendWelcomeEmail(to, data);
      break;
    case 'password-reset':
      await EmailService.sendPasswordReset(to, data.resetUrl);
      break;
  }

  return { success: true };
}
```

### 7. Use in tRPC Procedures

**Location:** `packages/api/src/routers/auth.ts`

```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { QueueService } from '@achieveai/queue'; // Or EmailService directly

export const authRouter = router({
  signup: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // Create user in database
      const user = await createUser(input);

      // Queue welcome email (preferred for async)
      await QueueService.enqueueEmail({
        to: user.email,
        type: 'welcome',
        data: {
          userName: user.name,
          loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
        },
      });

      return user;
    }),
});
```

### 8. Verify Sender Identity

**Single Sender Verification:**
1. Go to SendGrid Dashboard > Settings > Sender Authentication
2. Click "Verify a Single Sender"
3. Fill in sender details
4. Verify email address

**Domain Authentication (Production):**
1. Go to SendGrid Dashboard > Settings > Sender Authentication
2. Click "Authenticate Your Domain"
3. Add DNS records to your domain
4. Verify DNS records

**See:** [SendGrid Sender Authentication](https://docs.sendgrid.com/ui/account-and-settings/how-to-set-up-domain-authentication)

### 9. Track Email Analytics (Optional)

```typescript
const msg = {
  to,
  from: { email: process.env.SENDGRID_FROM_EMAIL! },
  subject: 'Test',
  html: '<p>Test</p>',
  trackingSettings: {
    clickTracking: { enable: true },
    openTracking: { enable: true },
  },
  customArgs: {
    userId: '123',
    emailType: 'welcome',
  },
};
```

**View analytics:** SendGrid Dashboard > Email Activity

### 10. Handle Unsubscribes

```typescript
const msg = {
  to,
  from: { email: process.env.SENDGRID_FROM_EMAIL! },
  subject: 'Newsletter',
  html: '<p>Content</p>',
  asm: {
    groupId: 12345, // Create group in SendGrid dashboard
  },
};
```

**See:** [Unsubscribe Groups](https://docs.sendgrid.com/ui/sending-email/unsubscribe-groups)

## Security Considerations

- [x] API key in environment variables
- [x] Never expose API key to client
- [ ] Validate email addresses before sending
- [ ] Implement rate limiting
- [ ] Monitor sending reputation
- [ ] Use domain authentication (SPF, DKIM)

**See:** [SendGrid Security](https://docs.sendgrid.com/ui/account-and-settings/api-keys)

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect, vi } from 'vitest';
import { EmailService } from '@achieveai/email';

vi.mock('@sendgrid/mail', () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn().mockResolvedValue([{ statusCode: 202 }]),
  },
}));

describe('EmailService', () => {
  it('should send welcome email', async () => {
    const result = await EmailService.sendWelcomeEmail('test@example.com', {
      userName: 'Test User',
      loginUrl: 'https://example.com/login',
    });

    expect(result.success).toBe(true);
  });
});
```

### Manual Testing

- [ ] Send test email to yourself
- [ ] Check spam folder
- [ ] Verify email formatting
- [ ] Test unsubscribe link
- [ ] Check deliverability

## Common Issues & Solutions

### Issue 1: Emails Going to Spam

**Symptom:** Emails delivered to spam folder

**Solution:**
- Set up domain authentication (SPF, DKIM, DMARC)
- Avoid spam trigger words
- Maintain good sender reputation
- Warm up new sending domain gradually

### Issue 2: "Forbidden" Error

**Symptom:** API returns 403 error

**Solution:**
- Verify API key is correct and has send permissions
- Check sender email is verified

### Issue 3: Rate Limiting

**Symptom:** Emails failing due to rate limits

**Solution:**
- Queue emails for async sending
- Upgrade SendGrid plan for higher limits
- Implement backoff retry logic

## Monitoring & Observability

**SendGrid Dashboard provides:**
- Email delivery rates
- Bounce and spam report rates
- Click and open rates
- Email activity feed

**Monitor:**
- Delivery success rate
- Bounce rate (should be <5%)
- Spam complaint rate (should be <0.1%)
- Queue depth (if using async sending)

**Set up alerts:**
- Failed deliveries
- High bounce rates
- API errors

## Performance Considerations

- Queue emails for async sending (don't block user requests)
- Use bulk send for multiple recipients
- Cache templates
- Implement retry logic with exponential backoff
- Monitor API rate limits

## Rollback Strategy

1. Stop queuing new emails
2. Drain email queue
3. Switch to backup email provider
4. Remove SendGrid package
5. Update environment variables

## References

- [SendGrid Documentation](https://docs.sendgrid.com)
- [Node.js Library](https://github.com/sendgrid/sendgrid-nodejs)
- [Email API Reference](https://docs.sendgrid.com/api-reference/mail-send/mail-send)
- [Dynamic Templates](https://docs.sendgrid.com/ui/sending-email/how-to-send-an-email-with-dynamic-templates)
- [Best Practices](https://docs.sendgrid.com/ui/sending-email/deliverability)

## Maintenance Notes

**Watch for:**
- SendGrid API changes
- Deliverability best practices
- Pricing tier limits
- Template updates

**Update this template when:**
- @sendgrid/mail package updates
- Email templates change
- Domain authentication requirements evolve
