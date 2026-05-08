# Stripe Payment Integration

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Medium

## Package Versions

- `stripe`: v17.5.0 (tested)
- `@stripe/stripe-js`: v4.10.0 (tested, client-side)

## Overview

Stripe provides a complete payment infrastructure including card processing, subscriptions, invoicing, and more. This template covers basic payment and subscription integration.

**Use this when:**
- You need to accept payments online
- You want subscription/recurring billing
- You need a complete payment solution
- You want strong fraud protection

**Skip this if:**
- You only need simple checkout (consider LemonSqueezy for simplicity)
- You're in a region Stripe doesn't support well

## Prerequisites

- [ ] Stripe account created at https://stripe.com
- [ ] Publishable and secret keys available
- [ ] Webhook endpoint configured

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/payments/` - New package for Stripe client and utilities
- `packages/api/src/routers/` - Payment and subscription endpoints
- `apps/web/src/app/` - Checkout and billing pages
- `apps/web/src/app/api/webhooks/stripe/` - Webhook handler

**Key decision:** Create a dedicated `@achieveai/payments` package to encapsulate Stripe logic. Expose type-safe operations through tRPC to the frontend.

## Integration Steps

### 1. Create Payments Package

```bash
mkdir -p packages/payments
cd packages/payments
pnpm init
```

**Edit:** `packages/payments/package.json`
```json
{
  "name": "@achieveai/payments",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "dependencies": {
    "stripe": "^17.5.0"
  }
}
```

### 2. Configure Environment Variables

**Add to:** `.env.local` and `.env.example`

```bash
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**For production:** Use live keys (sk_live_, pk_live_)

### 3. Create Stripe Client

**Location:** `packages/payments/src/stripe.ts`

```typescript
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});
```

### 4. Create Payment Utilities

**Location:** `packages/payments/src/checkout.ts`

```typescript
import { stripe } from './stripe';

export async function createCheckoutSession({
  userId,
  priceId,
  successUrl,
  cancelUrl,
}: {
  userId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription', // or 'payment' for one-time
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId,
    },
  });

  return session;
}

export async function createCustomerPortalSession(customerId: string, returnUrl: string) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}
```

**See:** [Stripe Checkout](https://docs.stripe.com/payments/checkout)

### 5. Create tRPC Router

**Location:** `packages/api/src/routers/payments.ts`

```typescript
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { createCheckoutSession, createCustomerPortalSession } from '@achieveai/payments';

export const paymentsRouter = router({
  createCheckout: protectedProcedure
    .input(
      z.object({
        priceId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const session = await createCheckoutSession({
        userId: ctx.user.id,
        priceId: input.priceId,
        successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/billing/success`,
        cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
      });

      return { url: session.url };
    }),

  createPortalSession: protectedProcedure
    .mutation(async ({ ctx }) => {
      // Get customer ID from database
      const customerId = ctx.user.stripeCustomerId;

      if (!customerId) {
        throw new Error('No Stripe customer found');
      }

      const session = await createCustomerPortalSession(
        customerId,
        `${process.env.NEXT_PUBLIC_APP_URL}/billing`
      );

      return { url: session.url };
    }),
});
```

### 6. Create Pricing Page

**Location:** `apps/web/src/app/pricing/page.tsx`

```typescript
'use client';

import { trpc } from '@/lib/trpc';
import { Button } from '@achieveai/ui';

export default function PricingPage() {
  const createCheckout = trpc.payments.createCheckout.useMutation();

  const handleSubscribe = async (priceId: string) => {
    const { url } = await createCheckout.mutateAsync({ priceId });
    if (url) window.location.href = url;
  };

  return (
    <div>
      <h1>Pricing</h1>
      <div>
        <h2>Pro Plan - $29/month</h2>
        <Button
          onClick={() => handleSubscribe('price_1234')}
          disabled={createCheckout.isPending}
        >
          Subscribe
        </Button>
      </div>
    </div>
  );
}
```

### 7. Set Up Webhooks

**Location:** `apps/web/src/app/api/webhooks/stripe/route.ts`

```typescript
import { headers } from 'next/headers';
import { stripe } from '@achieveai/payments';
import { prisma } from '@achieveai/database';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get('stripe-signature')!;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      // Save subscription to database
      await prisma.subscription.create({
        data: {
          userId: session.metadata.userId,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          status: 'active',
        },
      });
      break;

    case 'customer.subscription.updated':
      const subscription = event.data.object;
      // Update subscription status
      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: { status: subscription.status },
      });
      break;

    case 'customer.subscription.deleted':
      const deletedSub = event.data.object;
      // Mark subscription as canceled
      await prisma.subscription.update({
        where: { stripeSubscriptionId: deletedSub.id },
        data: { status: 'canceled' },
      });
      break;
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
}
```

**Configure webhook in Stripe Dashboard:**
1. Go to Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
4. Copy webhook signing secret to `.env`

**See:** [Stripe Webhooks](https://docs.stripe.com/webhooks)

### 8. Customer Portal (Manage Subscription)

**Location:** `apps/web/src/app/billing/page.tsx`

```typescript
'use client';

import { trpc } from '@/lib/trpc';
import { Button } from '@achieveai/ui';

export default function BillingPage() {
  const createPortal = trpc.payments.createPortalSession.useMutation();

  const handleManageSubscription = async () => {
    const { url } = await createPortal.mutateAsync();
    if (url) window.location.href = url;
  };

  return (
    <div>
      <h1>Billing</h1>
      <Button onClick={handleManageSubscription}>
        Manage Subscription
      </Button>
    </div>
  );
}
```

### 9. Test Payments

**Use Stripe test cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

**See:** [Test Cards](https://docs.stripe.com/testing)

## Security Considerations

- [x] Secret key only on server-side
- [x] Webhook signature verification
- [x] HTTPS in production
- [ ] Validate amounts before charging
- [ ] Implement idempotency keys
- [ ] Log all payment events

**See:** [Stripe Security](https://docs.stripe.com/security)

## Testing Strategy

### Unit Tests

```typescript
import { describe, it, expect, vi } from 'vitest';
import { createCheckoutSession } from '@achieveai/payments';

vi.mock('@achieveai/payments', () => ({
  stripe: {
    checkout: {
      sessions: {
        create: vi.fn().mockResolvedValue({ url: 'https://checkout.stripe.com/...' }),
      },
    },
  },
}));

describe('Payments', () => {
  it('should create checkout session', async () => {
    const session = await createCheckoutSession({
      userId: '123',
      priceId: 'price_123',
      successUrl: '/success',
      cancelUrl: '/cancel',
    });

    expect(session.url).toBeTruthy();
  });
});
```

### Manual Testing

- [ ] Complete checkout flow
- [ ] Test webhook delivery
- [ ] Manage subscription in customer portal
- [ ] Test payment failure scenarios
- [ ] Verify database updates

## Common Issues & Solutions

### Issue 1: Webhook Not Receiving Events

**Symptom:** Webhooks not triggering

**Solution:**
- Use Stripe CLI for local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Verify webhook secret matches
- Check endpoint is publicly accessible

### Issue 2: "No such price"

**Symptom:** Checkout fails with price error

**Solution:** Ensure price ID exists in your Stripe account and matches environment (test vs live)

### Issue 3: Session Expired

**Symptom:** Checkout session expired before completion

**Solution:** Sessions expire after 24 hours - create new session for each checkout attempt

## Monitoring & Observability

**Stripe Dashboard provides:**
- Payment success/failure rates
- Subscription metrics
- Webhook delivery status
- Revenue analytics

**Monitor:**
- Failed payments
- Subscription churn
- Webhook failures
- Dispute rates

## Performance Considerations

- Cache price data (changes infrequently)
- Use webhooks instead of polling
- Implement idempotency for retries
- Consider Stripe-hosted solutions (Checkout, Customer Portal) for reduced maintenance

## Rollback Strategy

1. Pause new subscriptions
2. Export customer data from Stripe
3. Remove Stripe API calls
4. Uninstall packages
5. Cancel Stripe account (after ensuring all subscriptions handled)

## References

- [Stripe Documentation](https://docs.stripe.com)
- [Stripe API Reference](https://docs.stripe.com/api)
- [Checkout](https://docs.stripe.com/payments/checkout)
- [Subscriptions](https://docs.stripe.com/billing/subscriptions/overview)
- [Webhooks](https://docs.stripe.com/webhooks)
- [Customer Portal](https://docs.stripe.com/customer-management/integrate-customer-portal)

## Maintenance Notes

**Watch for:**
- Stripe API version updates
- Webhook event changes
- Pricing changes
- PCI compliance requirements

**Update this template when:**
- Stripe introduces breaking changes
- New payment methods added
- Subscription features evolve
