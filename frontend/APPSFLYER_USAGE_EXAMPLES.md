# AppsFlyer Usage Examples

This document provides code examples for integrating AppsFlyer event tracking throughout the Smokeless app.

## Import the Service

```typescript
import { appsFlyerService } from '@/services/appsflyer';
```

## Already Implemented ✅

### 1. App Initialization
**Location**: [app/_layout.tsx](app/_layout.tsx:48-53)

```typescript
useEffect(() => {
  appsFlyerService.initialize().catch((error) => {
    console.error('[App] Failed to initialize AppsFlyer:', error);
  });
}, []);
```

### 2. Authentication Events
**Location**: [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

```typescript
// Sign up
appsFlyerService.trackSignUp('email');

// Login
appsFlyerService.trackLogin('email');
appsFlyerService.trackLogin('apple');
appsFlyerService.trackLogin('google');

// Set customer user ID
appsFlyerService.setCustomerUserId(session.user.id);
```

### 3. Onboarding Events
**Location**: [contexts/OnboardingContext.tsx](contexts/OnboardingContext.tsx)

```typescript
// Onboarding completion
appsFlyerService.trackOnboardingComplete();

// Quit date set
appsFlyerService.trackQuitDateSet(data.quitDate);

// Subscription purchase
appsFlyerService.trackSubscription(99, 'USD', 'yearly');
```

## Examples to Add

### Daily Check-In
**Recommended Location**: Recovery/Home screen where users check in daily

```typescript
// app/(tabs)/recovery.tsx or wherever daily check-in happens
import { appsFlyerService } from '@/services/appsflyer';

const handleDailyCheckIn = async () => {
  // Your existing check-in logic
  const daysSmokeTree = calculateDaysSinceFree(); // Your calculation

  // Track event
  appsFlyerService.trackDailyCheckIn(daysSmokeTree);
};
```

### Panic Flow (Craving Help)
**Recommended Location**: When user needs help with cravings

```typescript
// components/PanicFlow.tsx or similar
import { appsFlyerService } from '@/services/appsflyer';

const handlePanicFlowStart = (trigger: string) => {
  // Track that user needs help
  appsFlyerService.trackPanicFlow(trigger);

  // Show panic flow UI
  showPanicFlow();
};
```

### Meditation/Breathing Session
**Recommended Location**: Meditation or breathing exercise component

```typescript
// components/MeditationSession.tsx
import { appsFlyerService } from '@/services/appsflyer';

const handleSessionComplete = (durationSeconds: number) => {
  // Track meditation completion
  appsFlyerService.trackMeditationSession(durationSeconds);

  // Show completion UI
  showCompletionMessage();
};
```

### Milestone Reached
**Recommended Location**: When user hits smoke-free milestones

```typescript
// utils/milestoneChecker.ts
import { appsFlyerService } from '@/services/appsflyer';

const checkMilestones = (daysSmokeTree: number) => {
  const milestones = [1, 3, 7, 14, 30, 60, 90, 180, 365];

  if (milestones.includes(daysSmokeTree)) {
    const milestoneName = `${daysSmokeTree}_days`;
    appsFlyerService.trackMilestone(milestoneName, daysSmokeTree);

    // Show celebration UI
    showMilestoneCelebration(daysSmokeTree);
  }
};
```

### Progress Share (Viral Loop)
**Recommended Location**: Share button/screen

```typescript
// components/ShareProgress.tsx
import { appsFlyerService } from '@/services/appsflyer';
import * as Sharing from 'react-native-share'; // or your sharing library

const handleShareProgress = async (daysSmokeTree: number) => {
  try {
    // Create shareable content
    const shareContent = {
      message: `I've been smoke-free for ${daysSmokeTree} days with Smokeless!`,
      url: 'https://yourapp.com' // Your app link
    };

    // Share
    await Sharing.open(shareContent);

    // Track share event
    appsFlyerService.trackProgressShare(daysSmokeTree, 'system_share');
  } catch (error) {
    console.error('Share failed:', error);
  }
};
```

### Chatbot/Therapist Interaction
**Recommended Location**: AI therapist chat component

```typescript
// app/therapist/chat.tsx
import { appsFlyerService } from '@/services/appsflyer';

const TherapistChat = () => {
  const [messageCount, setMessageCount] = useState(0);

  const handleSendMessage = async (message: string) => {
    // Send message to therapist
    await sendToTherapist(message);

    setMessageCount(prev => prev + 1);

    // Track after 3 messages (meaningful engagement)
    if (messageCount === 2) {
      appsFlyerService.trackChatbotUsage(messageCount + 1);
    }
  };

  return (
    // Your chat UI
  );
};
```

### Paywall View
**Recommended Location**: Subscription/paywall screen

```typescript
// components/Paywall.tsx
import { appsFlyerService } from '@/services/appsflyer';

const Paywall = ({ source }: { source: string }) => {
  useEffect(() => {
    // Track when paywall is displayed
    appsFlyerService.trackPaywallView(source);
  }, []);

  const handlePurchaseStart = (plan: string, price: number) => {
    // Track purchase initiation (for abandoned cart analysis)
    appsFlyerService.trackPurchaseInitiated(plan, price);

    // Open purchase flow
    startPurchaseFlow(plan);
  };

  return (
    // Your paywall UI
  );
};
```

### Custom Events
**Location**: Anywhere you want to track specific user behavior

```typescript
import { appsFlyerService } from '@/services/appsflyer';

// Track specific feature usage
appsFlyerService.logEvent('feature_used', {
  feature_name: 'recovery_tracker',
  screen: 'home',
  user_days_free: 7
});

// Track user preferences
appsFlyerService.logEvent('settings_changed', {
  setting_name: 'notifications',
  new_value: 'enabled'
});

// Track content engagement
appsFlyerService.logEvent('lesson_completed', {
  lesson_id: 'day_1_introduction',
  time_spent: 180 // seconds
});
```

## Event Best Practices

### 1. Track Key Conversion Events
Focus on events that indicate user commitment:
- ✅ Quit date set
- ✅ Subscription purchased
- ✅ Onboarding completed
- ✅ Daily check-in (retention)
- ✅ Milestone reached

### 2. Track Engagement Events
Events that show active usage:
- Panic flow used (user needs help)
- Meditation/breathing sessions
- Chatbot interactions
- Lesson completions

### 3. Track Viral Loop
Events that drive growth:
- Progress shared
- Referral link clicked
- App review submitted

### 4. Track Revenue Events
Critical for ROAS measurement:
- Purchase initiated (abandoned cart)
- Subscription purchased (with revenue)
- Trial started
- Trial converted

## Testing Events

### Check Console Logs
All events log to console in debug mode:
```
[AppsFlyer] Event logged: quit_date_set {result: "success"}
[AppsFlyer] Event logged: daily_check_in {result: "success"}
```

### Verify in Dashboard
1. Log in to AppsFlyer: https://hq1.appsflyer.com
2. Navigate to your app (Smokeless)
3. Go to **Raw Data** → **In-App Events**
4. Filter by event name
5. Events appear within 5-10 minutes

### Test Locally
```typescript
// In any component for testing
import { appsFlyerService } from '@/services/appsflyer';

// Test event tracking
const testEvents = () => {
  console.log('Testing AppsFlyer events...');

  appsFlyerService.logEvent('test_event', {
    test_param: 'test_value',
    timestamp: Date.now()
  });

  console.log('Event sent! Check console and dashboard.');
};
```

## Common Patterns

### Track User Journey Stage
```typescript
const trackJourneyStage = (stage: string) => {
  appsFlyerService.logEvent('journey_stage', {
    stage: stage, // 'awareness', 'commitment', 'recovery', 'maintenance'
    days_in_app: calculateDaysInApp()
  });
};
```

### Track Feature Discovery
```typescript
const trackFeatureFirstUse = (featureName: string) => {
  const key = `feature_first_use_${featureName}`;

  // Check if first time
  AsyncStorage.getItem(key).then(value => {
    if (!value) {
      appsFlyerService.logEvent('feature_discovered', {
        feature_name: featureName,
        days_since_install: calculateDaysSinceInstall()
      });

      AsyncStorage.setItem(key, 'true');
    }
  });
};
```

### Track Error/Support Events
```typescript
const trackError = (errorType: string, context: string) => {
  appsFlyerService.logEvent('error_occurred', {
    error_type: errorType,
    context: context,
    severity: 'high'
  });
};

const trackSupportNeeded = (reason: string) => {
  appsFlyerService.logEvent('support_contacted', {
    reason: reason,
    user_segment: 'struggling' // or based on user behavior
  });
};
```

## Priority Events to Add Next

Based on Smokeless's psychology-driven approach, prioritize these:

1. **Panic Flow Usage** (High Priority)
   - Critical conversion indicator
   - Shows user is actively fighting cravings
   - Track trigger type for insights

2. **Daily Check-In** (High Priority)
   - Core retention metric
   - Track days smoke-free
   - Essential for cohort analysis

3. **Milestone Celebrations** (Medium Priority)
   - Shows progress and retention
   - Creates viral sharing opportunities
   - Tracks user journey stages

4. **Progress Share** (Medium Priority)
   - Drives organic growth
   - Attribution for referred users
   - Tracks most effective milestones

5. **Chatbot/Therapist Usage** (Medium Priority)
   - Shows deep engagement
   - Correlates with success rates
   - Identifies users needing help

## Integration Checklist

- [x] SDK installed and configured
- [x] ATT permission implemented
- [x] SDK initialized on app startup
- [x] Customer user ID set on auth
- [x] Auth events tracked (signup, login)
- [x] Onboarding events tracked
- [x] Subscription/revenue events tracked
- [ ] Daily check-in tracking
- [ ] Panic flow tracking
- [ ] Milestone tracking
- [ ] Progress share tracking
- [ ] Meditation session tracking
- [ ] Chatbot usage tracking
- [ ] Paywall view tracking
- [ ] Deep linking configured
- [ ] Testing completed
- [ ] Production verification

---

**Next Steps**: Add the recommended event tracking to your core user flows based on the priority list above.
