# AppsFlyer Quick Reference

## Import
```typescript
import { appsFlyerService } from '@/services/appsflyer';
```

## Common Methods

### Track Events
```typescript
// Pre-defined events
appsFlyerService.trackSignUp('email' | 'apple' | 'google');
appsFlyerService.trackLogin('email' | 'apple' | 'google');
appsFlyerService.trackOnboardingComplete();
appsFlyerService.trackQuitDateSet('2025-01-15');
appsFlyerService.trackDailyCheckIn(7); // days smoke-free
appsFlyerService.trackSubscription(99, 'USD', 'yearly');
appsFlyerService.trackPanicFlow('stress');
appsFlyerService.trackMeditationSession(180); // seconds
appsFlyerService.trackMilestone('7_days', 7);
appsFlyerService.trackProgressShare(7, 'instagram');
appsFlyerService.trackChatbotUsage(5); // message count
appsFlyerService.trackPaywallView('onboarding');
appsFlyerService.trackPurchaseInitiated('yearly', 99);

// Custom event
appsFlyerService.logEvent('custom_event', {
  param1: 'value',
  param2: 123
});
```

### User Management
```typescript
// Set customer user ID (auto-set on auth)
appsFlyerService.setCustomerUserId('user-uuid-123');

// Get AppsFlyer ID
const id = await appsFlyerService.getAppsFlyerId();
```

### Status Check
```typescript
// Check if initialized
const isReady = appsFlyerService.getIsInitialized();

// Get ATT status
const attStatus = appsFlyerService.getCurrentATTStatus();
```

## Credentials
```
Dev Key: MmSgxFR39yoemVGHD5groW
App ID: id6753584138
Dashboard: https://hq1.appsflyer.com
```

## Build Commands
```bash
cd frontend
npx expo prebuild --clean
npx expo run:ios
```

## Testing
```bash
# Check console for:
[AppsFlyer] ATT Status: granted
[AppsFlyer] Init success
[AppsFlyer] Event logged: event_name

# Dashboard: Wait 5-10 min, check Raw Data → In-App Events
```

## Standard Event Names
```
af_complete_registration - Sign up
af_login - Login
af_subscribe - Subscription purchase
af_tutorial_completion - Onboarding done
af_initiated_checkout - Purchase started
quit_date_set - Quit day selected
daily_check_in - Daily engagement
panic_flow_used - Craving help
meditation_session - Relaxation
milestone_reached - Achievement
progress_shared - Share action
chatbot_used - AI interaction
paywall_viewed - Paywall shown
```

## Quick Debug
```typescript
// Test event
appsFlyerService.logEvent('test_event', { test: 'value' });

// Check initialization
console.log('AF Ready:', appsFlyerService.getIsInitialized());

// Get AppsFlyer ID
appsFlyerService.getAppsFlyerId().then(console.log);
```

## Documentation
- **Full Guide**: [APPSFLYER_INTEGRATION.md](APPSFLYER_INTEGRATION.md)
- **Examples**: [APPSFLYER_USAGE_EXAMPLES.md](APPSFLYER_USAGE_EXAMPLES.md)
- **Summary**: [APPSFLYER_SUMMARY.md](APPSFLYER_SUMMARY.md)
