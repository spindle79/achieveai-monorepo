# Google Analytics 4

**Last Updated**: January 2026
**Status**: ✅ Tested
**Complexity**: Low

## Package Versions

- Built-in with Next.js Script component (no package needed)
- Or use `react-ga4`: v2.1.0 (optional)

## Overview

Google Analytics 4 (GA4) provides website and app analytics including user behavior, traffic sources, conversions, and custom events.

**Use this when:**
- You need web analytics
- You want to understand user behavior
- You need conversion tracking
- You want free, comprehensive analytics

**Skip this if:**
- You prefer privacy-focused alternatives (Plausible, Fathom)
- You need real-time user analytics (use PostHog)

## Prerequisites

- [ ] Google Analytics account
- [ ] GA4 property created
- [ ] Measurement ID (G-XXXXXXXXXX)

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `apps/web/src/components/Analytics.tsx` - Analytics component
- `apps/web/src/app/layout.tsx` - Root layout
- `apps/web/src/lib/analytics.ts` - Optional: Event tracking utilities

**Key decision:** Use Next.js Script component for optimal loading. Track page views automatically in App Router, manually track custom events.

## Integration Steps

### 1. Get Measurement ID

**In Google Analytics:**
1. Go to Admin > Property > Data Streams
2. Select your web stream (or create one)
3. Copy Measurement ID (format: G-XXXXXXXXXX)

### 2. Configure Environment Variables

**Add to:** `apps/web/.env.local` and `.env.example`

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 3. Create Analytics Component

**Location:** `apps/web/src/components/Analytics.tsx`

```typescript
import Script from 'next/script';

export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  if (!measurementId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', '${measurementId}', {
            page_path: window.location.pathname,
          });
        `}
      </Script>
    </>
  );
}
```

### 4. Add to Root Layout

**Location:** `apps/web/src/app/layout.tsx`

```typescript
import { Analytics } from '@/components/Analytics';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 5. Track Custom Events

**Location:** `apps/web/src/lib/analytics.ts`

```typescript
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

// Track page views
export function trackPageView(url: string) {
  if (typeof window.gtag !== 'undefined') {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    });
  }
}

// Track custom events
export function trackEvent(
  action: string,
  category: string,
  label?: string,
  value?: number
) {
  if (typeof window.gtag !== 'undefined') {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
}

// Track conversions
export function trackConversion(conversionId: string, value?: number) {
  if (typeof window.gtag !== 'undefined') {
    window.gtag('event', 'conversion', {
      send_to: conversionId,
      value: value,
    });
  }
}
```

### 6. Use Event Tracking

**In components:**
```typescript
'use client';

import { trackEvent } from '@/lib/analytics';
import { Button } from '@achieveai/ui';

export function SignUpButton() {
  const handleClick = () => {
    trackEvent('click', 'signup', 'header_button');
    // Handle signup...
  };

  return <Button onClick={handleClick}>Sign Up</Button>;
}
```

### 7. Track E-commerce Events (Optional)

```typescript
export function trackPurchase(transaction: {
  transactionId: string;
  value: number;
  currency: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
}) {
  if (typeof window.gtag !== 'undefined') {
    window.gtag('event', 'purchase', {
      transaction_id: transaction.transactionId,
      value: transaction.value,
      currency: transaction.currency,
      items: transaction.items,
    });
  }
}
```

**See:** [GA4 E-commerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)

### 8. Respect User Privacy (Cookie Consent)

```typescript
// Update Analytics component
export function Analytics() {
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    // Check if user has given consent
    const hasConsent = localStorage.getItem('ga-consent') === 'true';
    setConsent(hasConsent);
  }, []);

  if (!consent) {
    return null; // Or show cookie banner
  }

  return (
    <>
      {/* GA scripts */}
    </>
  );
}
```

### 9. Disable in Development

```typescript
export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  // Don't load in development
  if (process.env.NODE_ENV === 'development' || !measurementId) {
    return null;
  }

  return (
    <>
      {/* GA scripts */}
    </>
  );
}
```

## Security Considerations

- [x] Measurement ID is public (safe to expose)
- [ ] Respect user privacy (GDPR, CCPA)
- [ ] Implement cookie consent
- [ ] Anonymize IP addresses (enabled by default in GA4)
- [ ] Don't send PII (personally identifiable information)

## Testing Strategy

### Manual Testing

- [ ] Check GA4 Real-time reports
- [ ] Verify page views being tracked
- [ ] Test custom event tracking
- [ ] Use Google Tag Assistant Chrome extension
- [ ] Check browser console for gtag errors

### Debug Mode

**Enable debug mode:**
```typescript
gtag('config', measurementId, {
  debug_mode: true,
});
```

**See:** [GA4 Debug Mode](https://support.google.com/analytics/answer/7201382)

## Common Issues & Solutions

### Issue 1: Events Not Showing

**Symptom:** Events not appearing in GA4

**Solution:**
- Wait 24-48 hours for data processing
- Check Real-time reports for immediate validation
- Verify Measurement ID is correct
- Check browser console for errors

### Issue 2: Double Counting

**Symptom:** Page views counted twice

**Solution:**
- Ensure Analytics component only rendered once
- Check for duplicate gtag calls

### Issue 3: Ad Blockers

**Symptom:** Analytics not working for some users

**Solution:**
- Accept that ~20-30% of users block analytics
- Consider server-side analytics alternative

## Monitoring & Observability

**GA4 Dashboard provides:**
- Real-time active users
- Traffic sources
- User demographics
- Conversion funnels
- Custom event tracking

**Monitor:**
- Bounce rate
- Session duration
- Conversion rates
- Popular pages

## Performance Considerations

- Use `strategy="afterInteractive"` to not block page load
- Analytics scripts are async by default
- Minimal performance impact (<50kb)
- Consider Partytown for web worker isolation (advanced)

## Rollback Strategy

1. Remove Analytics component from layout
2. Remove analytics utility file
3. Remove environment variable
4. Keep GA4 property (data remains)

## References

- [GA4 Documentation](https://developers.google.com/analytics/devguides/collection/ga4)
- [Next.js Analytics](https://nextjs.org/docs/app/building-your-application/optimizing/analytics)
- [Google Tag Manager](https://developers.google.com/tag-platform/gtagjs)
- [Events Reference](https://developers.google.com/analytics/devguides/collection/ga4/events)

## Maintenance Notes

**Watch for:**
- GA4 property limits
- Event naming conventions
- Privacy law changes
- GA4 feature updates

**Update this template when:**
- Next.js Script API changes
- GA4 recommended events change
- Privacy regulations updated
