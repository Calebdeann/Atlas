# AppsFlyer Integration Guide

## Overview
AppsFlyer is now integrated into the Smokeless app for mobile attribution tracking, ad performance measurement, and deep linking.

## Configuration

### AppsFlyer Credentials
- **Dev Key**: `MmSgxFR39yoemVGHD5groW`
- **App ID (iOS)**: `id6753584138`
- **Bundle ID**: `smokeless.bundle`

### Files Modified
1. [app.json](app.json) - Added AppsFlyer plugin configuration and ATT permission
2. [app/_layout.tsx](app/_layout.tsx) - Initialize AppsFlyer on app startup
3. [contexts/AuthContext.tsx](contexts/AuthContext.tsx) - Track auth events and set customer user ID
4. [services/appsflyer.ts](services/appsflyer.ts) - AppsFlyer service with event tracking methods

## Features Implemented

### 1. App Tracking Transparency (ATT)
The app now requests iOS App Tracking Transparency permission before initializing AppsFlyer. This is required for iOS 14.5+ to track users across apps and websites.

**Permission message**: "We use tracking data to measure ad performance and improve your experience. Your data is never sold to third parties."

### 2. SDK Initialization
AppsFlyer initializes automatically when the app starts:
- Requests ATT permission on iOS
- Initializes SDK with dev key and app ID
- Sets up conversion data and deep link listeners
- Starts manual SDK initialization for iOS

### 3. User Attribution
- **Customer User ID**: Set automatically when users authenticate (Supabase user ID)
- **Conversion Data**: Tracks organic vs non-organic installs
- **Attribution**: Links installs to specific ad campaigns and media sources

### 4. Event Tracking
Pre-defined events are tracked throughout the app:

#### Authentication Events
- `af_complete_registration` - User signs up
- `af_login` - User logs in
- Methods tracked: `email`, `apple`, `google`

#### Core Conversion Events
- `quit_date_set` - User sets their quit date (key conversion)
- `af_tutorial_completion` - Onboarding completed
- `daily_check_in` - Daily engagement tracking

#### Engagement Events
- `panic_flow_used` - User needs craving help
- `meditation_session` - Relaxation session completed
- `chatbot_used` - Therapist chatbot interaction
- `milestone_reached` - Achievement unlocked

#### Monetization Events
- `af_subscribe` - Subscription purchase (with revenue tracking)
- `af_initiated_checkout` - Purchase flow started
- `paywall_viewed` - Paywall displayed

#### Viral Loop
- `progress_shared` - User shares progress (for attribution tracking)

## Usage Examples

### Track Custom Event
```typescript
import { appsFlyerService } from '@/services/appsflyer';

// Simple event
appsFlyerService.logEvent('button_clicked', {
  button_name: 'start_journey',
  screen: 'home'
});

// Using pre-defined methods
appsFlyerService.trackQuitDateSet('2025-01-15');
appsFlyerService.trackDailyCheckIn(7); // 7 days smoke free
appsFlyerService.trackSubscription(99, 'USD', 'yearly');
```

### Set Customer User ID
```typescript
// Automatically set on authentication in AuthContext
// Manual usage:
appsFlyerService.setCustomerUserId('user-uuid-123');
```

### Get AppsFlyer ID
```typescript
const appsFlyerId = await appsFlyerService.getAppsFlyerId();
console.log('AppsFlyer ID:', appsFlyerId);
```

## Testing the Integration

### Prerequisites
1. Install dependencies: `npm install` (already done)
2. Build the app with dev client:
   ```bash
   cd frontend
   npx expo prebuild --clean
   npx expo run:ios
   ```

### Testing Steps

#### 1. Test ATT Permission
1. Launch the app on iOS device/simulator
2. On first launch, you should see ATT permission dialog
3. Check console for: `[AppsFlyer] ATT Status: granted` or `denied`

#### 2. Test SDK Initialization
1. Check console logs on app startup:
   ```
   [AppsFlyer] ATT Status: granted
   [AppsFlyer] Init success: {...}
   [AppsFlyer] iOS SDK started
   [AppsFlyer] Initialization complete
   ```

#### 3. Test Attribution (First Install)
1. Uninstall the app completely
2. Click on a tracked attribution link (if available)
3. Install and open the app
4. Check console for conversion data:
   ```
   [AppsFlyer] Conversion data: {...}
   [AppsFlyer] Non-organic install from: facebook, summer_campaign
   ```

#### 4. Test Event Tracking
1. Sign up for a new account
   - Check console: `[AppsFlyer] Event logged: af_complete_registration`
2. Complete onboarding
   - Should trigger: `af_tutorial_completion`
3. Set quit date
   - Should trigger: `quit_date_set`

#### 5. Verify in AppsFlyer Dashboard
1. Log in to AppsFlyer dashboard: https://hq1.appsflyer.com
2. Navigate to your app (Smokeless)
3. Check:
   - **Overview**: Recent installs and events
   - **Raw Data**: Individual event details
   - **Cohorts**: User retention by install date
   - **Analytics**: Funnel analysis

### Debug Mode
Debug mode is enabled automatically in development (`__DEV__` flag). This provides verbose logging in console.

To disable debug in production, the service already sets `isDebug: __DEV__`.

### Testing Attribution Links

#### Create Test Link
1. Go to AppsFlyer dashboard
2. Navigate to **Engage** → **Links**
3. Create a OneLink with:
   - Campaign: `test_campaign`
   - Media Source: `test_source`
   - Deep Link Value: Optional (e.g., `onboarding` or `home`)

#### Test Flow
1. Send link to test device via email/SMS
2. Uninstall app if previously installed
3. Click link on device
4. Install app from App Store
5. Open app
6. Check logs for attribution data

### Common Issues

#### ATT Permission Not Showing
- Ensure Info.plist contains `NSUserTrackingUsageDescription`
- Check that iOS version is 14.5+
- Reset advertising identifier: Settings → Privacy → Tracking → Reset

#### Events Not Appearing in Dashboard
- Wait 5-10 minutes for data processing
- Check debug logs to confirm events are being sent
- Verify dev key matches dashboard
- Ensure device has internet connection

#### Attribution Not Working
- Attribution only works on first install (uninstall app first)
- Check that attribution link is correctly formatted
- Verify App ID matches in both SDK and dashboard
- Test on real device (simulators have limitations)

## Deep Linking (Future Enhancement)

Deep linking is configured but not yet implemented in the app. To add:

1. Define deep link structure (e.g., `smokeless://onboarding`, `smokeless://milestone`)
2. Handle deep links in the service's `setupDeepLinkListener` method
3. Navigate users to specific screens based on `deep_link_value`

Example:
```typescript
private setupDeepLinkListener(): void {
  appsFlyer.onDeepLink((deepLinkResult) => {
    if (deepLinkResult.status === 'found') {
      const screen = deepLinkResult.data?.deep_link_value;

      // Navigate using expo-router
      if (screen === 'onboarding') {
        router.push('/onboarding');
      } else if (screen === 'milestone') {
        router.push('/milestones');
      }
    }
  });
}
```

## Event Naming Best Practices

### Use Standard AppsFlyer Events
When possible, use standard event names (prefixed with `af_`):
- `af_purchase`
- `af_subscribe`
- `af_complete_registration`
- `af_login`
- `af_tutorial_completion`
- `af_initiated_checkout`

### Custom Event Guidelines
For custom events:
- Use lowercase with underscores: `quit_date_set`, `panic_flow_used`
- Keep names descriptive and concise
- Include relevant parameters for context
- Avoid PII (personally identifiable information)

### Event Parameters
Standard parameters:
- `af_revenue` - Revenue amount
- `af_currency` - Currency code (USD, EUR, etc.)
- `af_content_id` - Product/content identifier
- `af_success` - Boolean for completion

Custom parameters:
- Use lowercase with underscores
- Keep values simple (strings, numbers, booleans)
- Avoid nested objects

## Privacy & Compliance

### Data Collection
AppsFlyer collects:
- Device identifiers (IDFA on iOS, if permitted)
- App events and usage patterns
- Attribution data (install source, campaign)
- In-app purchase revenue

### User Consent
- ATT permission is required on iOS 14.5+
- Users can opt out via device settings
- Tracking is limited if permission is denied

### Data Retention
- Attribution data: 24 months (AppsFlyer default)
- Event data: 24 months
- User-level data: Can be deleted on request

## Support & Resources

### Documentation
- [AppsFlyer React Native Plugin](https://dev.appsflyer.com/hc/docs/react-native-plugin)
- [Expo Installation Guide](https://dev.appsflyer.com/hc/docs/rn_expoinstallation)
- [Integration Testing](https://support.appsflyer.com/hc/en-us/articles/360001559405-Testing-the-SDK-integration-for-marketers)
- [ATT Implementation](https://docs.expo.dev/versions/latest/sdk/tracking-transparency/)

### AppsFlyer Dashboard
- URL: https://hq1.appsflyer.com
- Account: Your marketing team should have access

### Troubleshooting
For integration issues:
1. Check console logs for error messages
2. Verify credentials match dashboard
3. Test on real device (not simulator)
4. Allow 5-10 minutes for events to appear in dashboard
5. Contact AppsFlyer support if issues persist

## Next Steps

### Recommended Additions
1. **Track Subscription Events**: Integrate with in-app purchase system
2. **Deep Link Navigation**: Implement screen routing from attribution links
3. **A/B Testing**: Use AppsFlyer's testing features for onboarding flows
4. **Push Notifications**: Track push notification attribution
5. **Referral Program**: Track user-to-user referrals with OneLinks

### Additional Events to Consider
- `trial_started` - Free trial activation
- `trial_converted` - Trial to paid conversion
- `feature_used` - Track individual feature usage
- `support_contacted` - User needs help
- `review_requested` - App store review prompt shown
- `review_submitted` - User left review

---

**Last Updated**: January 2025
**Integration Version**: AppsFlyer SDK 6.15.1+
**React Native**: 0.81.5
**Expo**: ~54.0.23
