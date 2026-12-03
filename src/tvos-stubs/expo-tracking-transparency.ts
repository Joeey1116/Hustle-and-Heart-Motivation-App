/**
 * expo-tracking-transparency stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS/web resolve the real package).
 *
 * App Tracking Transparency is an iOS-only framework — there is no
 * ATT prompt and no IDFA on Apple TV, and the package's native module
 * does not exist in a tvOS build, so evaluating the real JS at launch
 * risks the same missing-native-module fatal as expo-notifications.
 * lib/tracking.ts only reads the returned status, so both entry
 * points report 'unavailable', which the caller already treats as
 * "not granted" and moves on.
 */
const unavailableStatus = {
  status: 'unavailable',
  granted: false,
  canAskAgain: false,
  expires: 'never',
} as const;

export async function getTrackingPermissionsAsync() {
  return unavailableStatus;
}

export async function requestTrackingPermissionsAsync() {
  return unavailableStatus;
}

export function isAvailable(): boolean {
  return false;
}

export default {};
