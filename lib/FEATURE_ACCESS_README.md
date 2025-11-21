# Feature Access Control System

This system allows you to define which features require user login and automatically protect them.

## Configuration

Edit `lib/feature-access.ts` to configure which features require login:

```typescript
export const FEATURE_LOGIN_REQUIRED: Record<Feature, boolean> = {
  [Feature.VIEW_BALANCE]: true,        // Requires login
  [Feature.VIEW_TRANSACTIONS]: true,   // Requires login
  [Feature.STAKING]: true,             // Requires login
  [Feature.VOTING]: true,              // Requires login
  [Feature.HOME]: false,                // Public - no login required
  // ... etc
};
```

## Usage

### 1. Protect a Component

Wrap any component that requires login with `ProtectedFeature`:

```tsx
import ProtectedFeature from '@/components/ProtectedFeature';
import { Feature } from '@/lib/feature-access';

<ProtectedFeature feature={Feature.VIEW_BALANCE}>
  <BalanceDisplay balance={balance} />
</ProtectedFeature>
```

### 2. Check Access Programmatically

Use the `useFeatureAccess` hook:

```tsx
import { useFeatureAccess } from '@/hooks/useFeatureAccess';
import { Feature } from '@/lib/feature-access';

const { canAccess, requestAccess } = useFeatureAccess();

// Check if user can access
if (canAccess(Feature.VIEW_BALANCE)) {
  // User has access
}

// Request access (shows login modal if needed)
if (requestAccess(Feature.VIEW_BALANCE)) {
  // Access granted, proceed
}
```

### 3. Protect Entire Pages

For page-level protection, check access in `useEffect`:

```tsx
import { useFeatureAccess } from '@/hooks/useFeatureAccess';
import { Feature } from '@/lib/feature-access';
import { useRouter } from 'next/navigation';

export default function StakingPage() {
  const { canAccess, requestAccess } = useFeatureAccess();
  const router = useRouter();

  useEffect(() => {
    if (!canAccess(Feature.STAKING)) {
      requestAccess(Feature.STAKING);
      // Optionally redirect or show message
    }
  }, [canAccess, requestAccess]);

  // Page content...
}
```

## How It Works

1. **Login Modal**: When a user tries to access a protected feature without being logged in, a login modal appears automatically.

2. **Session Storage**: Login sessions are stored in localStorage for 24 hours.

3. **Automatic Protection**: The `ProtectedFeature` component automatically shows a "Sign In Required" message if the user is not logged in.

4. **Feature-Specific Messages**: The login modal shows which feature the user is trying to access.

## Adding New Features

1. Add the feature to the `Feature` enum in `lib/feature-access.ts`
2. Add it to `FEATURE_LOGIN_REQUIRED` with `true` or `false`
3. Add a user-friendly name to `FEATURE_NAMES`
4. Use `ProtectedFeature` or `useFeatureAccess` to protect it

