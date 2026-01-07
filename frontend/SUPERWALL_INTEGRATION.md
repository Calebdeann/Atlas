# Superwall Integration Guide

## Overview
Superwall is now integrated into the Smokeless app for paywall management and subscription handling. The paywall is displayed during onboarding at phase F5.

## Configuration

### Superwall Credentials
- **API Key**: `pk_m--Ad-nla41y3ysyjEmNJ` (stored in `.env`)
- **Dashboard**: https://superwall.com/dashboard

### Files Modified/Created

#### Created:
1. [components/SuperwallIntegration.tsx](components/SuperwallIntegration.tsx) - Syncs auth with Superwall
2. [SUPERWALL_INTEGRATION.md](SUPERWALL_INTEGRATION.md) - This documentation

#### Modified:
1. [.env](.env) - Added `EXPO_PUBLIC_SUPERWALL_API_KEY`
2. [app.json](app.json) - Added expo-build-properties plugin with iOS 15.1+ requirement
3. [app/_layout.tsx](app/_layout.tsx) - Wrapped app with SuperwallProvider
4. [components/onboarding/phases/F5-Paywall.tsx](components/onboarding/phases/F5-Paywall.tsx) - Replaced placeholder with Superwall paywall

## How It Works

### 1. SDK Initialization
The Superwall SDK is initialized at app startup in [app/_layout.tsx](app/_layout.tsx):

```typescript
<SuperwallProvider
  apiKeys={{ ios: process.env.EXPO_PUBLIC_SUPERWALL_API_KEY! }}
  onConfigurationError={(error) => {
    console.error('[Superwall] Configuration error:', error);
  }}
>
  <SuperwallLoading>
    {/* Loading indicator */}
  </SuperwallLoading>
  <SuperwallLoaded>
    {/* Your app */}
  </SuperwallLoaded>
</SuperwallProvider>
```

### 2. User Identification
User identification happens automatically via [components/SuperwallIntegration.tsx](components/SuperwallIntegration.tsx):
- When user signs in → `identify(userId)` called with Supabase user ID
- When user signs out → `signOut()` called
- Restores paywall assignments for returning users

### 3. Paywall Display
The paywall is triggered in phase F5 of onboarding:

**Location**: [components/onboarding/phases/F5-Paywall.tsx](components/onboarding/phases/F5-Paywall.tsx)

```typescript
const { registerPlacement } = usePlacement({
  onPresent: (info) => {
    // Track paywall view in AppsFlyer
    appsFlyerService.trackPaywallView('onboarding');
  },
  onDismiss: (info, result) => {
    if (result.state === 'purchased') {
      // Update subscription status and proceed
      updateData({ subscriptionPurchased: true });
      nextPhase();
    }
  },
});

// Trigger paywall
await registerPlacement({
  placement: 'onboarding_paywall',
  feature() {
    // User already has access
    nextPhase();
  },
});
```

### 4. Purchase Flow Integration

#### AppsFlyer Tracking
All paywall interactions are automatically tracked:
- `trackPaywallView('onboarding')` - When paywall is shown
- `trackSubscription(revenue, 'USD', plan)` - When purchase completes (via OnboardingContext)
- `trackPurchaseInitiated(plan, price)` - Can be added for abandoned cart tracking

#### Subscription Status
Purchase status flows to:
1. **OnboardingContext** → Updates `subscriptionPurchased` and `subscriptionType`
2. **OnboardingContext.updateData()** → Automatically triggers AppsFlyer revenue event
3. **Next Phase** → User proceeds to G0 (Welcome Day One)

## Placement Configuration

### Required Placement ID
You need to create a placement in your Superwall dashboard:
- **Placement ID**: `onboarding_paywall`
- **Trigger**: Manual (triggered by `registerPlacement`)
- **Location**: Onboarding flow (phase F5)

### Creating the Placement
1. Log in to Superwall dashboard
2. Navigate to **Placements**
3. Create new placement with ID: `onboarding_paywall`
4. Configure your paywall design
5. Set up products (monthly/yearly subscriptions)
6. Publish the placement

## Product Configuration

### Product Identifiers
Your products should be configured in:
1. **App Store Connect** (for iOS)
2. **Superwall Dashboard** → Products

Recommended naming:
- `com.fastlanelabs.smokeless.monthly` - $29/month
- `com.fastlanelabs.smokeless.yearly` - $99/year

The code automatically detects plan type:
```typescript
subscriptionType: result.product?.productIdentifier?.includes('yearly') ? 'yearly' : 'monthly'
```

## Testing

### Development Testing
1. Build the app with dev client:
   ```bash
   cd frontend
   npx expo prebuild --clean
   npx expo run:ios
   ```

2. Navigate to onboarding phase F5
3. Paywall should display automatically
4. Check console for Superwall logs:
   ```
   [Superwall] Paywall presented: {...}
   [Superwall] Paywall dismissed: {...} Result: {...}
   ```

### Sandbox Testing (iOS)
1. Create sandbox test account in App Store Connect
2. Sign out of App Store on device
3. Launch app and proceed to paywall
4. Use sandbox account to test purchase
5. Verify subscription status updates

### Testing Scenarios

#### Scenario 1: New User Purchase
1. Fresh app install
2. Complete onboarding to F5
3. Paywall appears
4. Complete purchase
5. Verify: Proceeds to G0, subscription tracked in AppsFlyer

#### Scenario 2: Existing Subscriber
1. User with active subscription
2. Reaches F5 paywall
3. `feature()` callback executes
4. User skips paywall, proceeds to G0

#### Scenario 3: Dismissed Paywall
1. User dismisses without purchase
2. Stays on F5 phase
3. Can trigger paywall again

## Event Tracking

### AppsFlyer Events
The following events are automatically tracked:

1. **Paywall View**
   - Event: `paywall_viewed`
   - When: Paywall is presented
   - Parameters: `{ source: 'onboarding' }`

2. **Subscription Purchase**
   - Event: `af_subscribe`
   - When: Purchase completes
   - Parameters: `{ af_revenue: 99, af_currency: 'USD', af_subscription_plan: 'yearly' }`

### Adding More Tracking
Add to [F5-Paywall.tsx](components/onboarding/phases/F5-Paywall.tsx):

```typescript
usePlacement({
  onPresent: (info) => {
    // Existing tracking
    appsFlyerService.trackPaywallView('onboarding');
  },
  onDismiss: (info, result) => {
    // Track purchase initiated (for abandoned cart)
    if (result.state === 'declined') {
      appsFlyerService.logEvent('paywall_dismissed', {
        reason: 'declined',
        placement: 'onboarding_paywall'
      });
    }

    if (result.state === 'purchased') {
      // Existing subscription tracking happens automatically
    }
  },
});
```

## Troubleshooting

### Paywall Not Showing
1. Check Superwall dashboard configuration
2. Verify placement ID: `onboarding_paywall`
3. Check console for errors
4. Ensure SDK is loaded: Look for `[Superwall] Paywall presented`

### Purchase Not Completing
1. Verify products in App Store Connect
2. Check product IDs match in Superwall
3. Test with sandbox account
4. Check StoreKit logs in console

### User Not Identified
1. Check authentication is working
2. Verify SuperwallIntegration component is mounted
3. Look for identification logs
4. Ensure user ID is passed correctly

### Configuration Errors
```
[Superwall] Configuration error: ...
```
- Check API key is correct
- Verify network connection
- Check Superwall dashboard status

## Advanced Usage

### Manual Paywall Trigger
Trigger paywall anywhere in the app:

```typescript
import { usePlacement } from 'expo-superwall';

function MyComponent() {
  const { registerPlacement } = usePlacement();

  const showPaywall = async () => {
    await registerPlacement({
      placement: 'feature_paywall',
      feature() {
        // Unlock feature
      },
    });
  };

  return <Button title="Unlock Feature" onPress={showPaywall} />;
}
```

### Check Subscription Status
```typescript
import { useUser } from 'expo-superwall';

function MyComponent() {
  const { subscriptionStatus } = useUser();

  if (subscriptionStatus?.status === 'ACTIVE') {
    // User is subscribed
    return <PremiumContent />;
  }

  return <FreeContent />;
}
```

### Update User Attributes
```typescript
import { useUser } from 'expo-superwall';

function MyComponent() {
  const { update } = useUser();

  const trackUserAction = async () => {
    await update((oldAttrs) => ({
      ...oldAttrs,
      days_smoke_free: 7,
      completed_onboarding: true,
    }));
  };
}
```

## Best Practices

### 1. Handle All Paywall Results
Always handle all possible states:
- `purchased` - User completed purchase
- `declined` - User dismissed without purchase
- `restored` - User restored previous purchase
- `skipped` - Paywall not shown (user has access)

### 2. Track Paywall Performance
Monitor key metrics:
- Paywall impressions
- Conversion rate
- Dismissal reasons
- Revenue per user

### 3. Graceful Degradation
Handle errors gracefully:
```typescript
const { registerPlacement } = usePlacement({
  onError: (error) => {
    console.error('Paywall error:', error);
    // Show fallback UI or retry
  },
});
```

### 4. Test Regularly
- Test with sandbox accounts
- Test network failures
- Test with existing subscribers
- Test restoration flows

## Resources

### Documentation
- [Superwall Expo SDK](https://docs.superwall.com/docs/expo-sdk)
- [Superwall Dashboard](https://superwall.com/dashboard)
- [Hooks API Reference](https://docs.superwall.com/docs/expo-hooks-api)

### Support
- Superwall Support: support@superwall.com
- Documentation: https://docs.superwall.com

---

**Status**: ✅ Integration Complete
**Last Updated**: January 2025
**SDK Version**: expo-superwall (latest)
**Required Expo SDK**: 53+
