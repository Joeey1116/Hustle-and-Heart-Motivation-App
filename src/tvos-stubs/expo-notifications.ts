/**
 * expo-notifications stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS/web resolve the real package).
 *
 * expo-notifications has no tvOS native module: its JS barrel eagerly
 * evaluates PushTokenManager.native.js, whose top level calls
 * requireNativeModule('ExpoPushTokenManager') and throws as an
 * unhandled fatal at bundle evaluation on Apple TV — before any
 * screen renders (proven fleet-wide Dec 3, 2026: Rewards + Main tvOS
 * rejections; Motivation's lib/notifications.ts statically imports
 * the barrel from the root layout, so the same fatal was in this
 * app's tvOS build).
 *
 * Motivation's notifications are LOCAL quote reminders — there is no
 * notification UI on the TV app, so every entry point here is an
 * inert no-op with the same shapes lib/notifications.ts already
 * handles (permissions report denied/undetermined, scheduling
 * resolves quietly, listeners return a removable subscription).
 */
export const SchedulableTriggerInputTypes = {
  CALENDAR: 'calendar',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  DATE: 'date',
  TIME_INTERVAL: 'timeInterval',
} as const;

export const AndroidImportance = {
  UNKNOWN: 0,
  UNSPECIFIED: -1000,
  NONE: 1,
  MIN: 2,
  LOW: 3,
  DEFAULT: 4,
  HIGH: 5,
  MAX: 6,
} as const;

const deniedPermissions = {
  status: 'denied',
  granted: false,
  canAskAgain: false,
  expires: 'never',
} as const;

export function setNotificationHandler(_handler: unknown): void {}

export function addNotificationResponseReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function addNotificationReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function addPushTokenListener(_listener: unknown) {
  return { remove: () => {} };
}

export async function getLastNotificationResponseAsync() {
  return null;
}

export async function getPermissionsAsync() {
  return deniedPermissions;
}

export async function requestPermissionsAsync() {
  return deniedPermissions;
}

export async function getDevicePushTokenAsync() {
  return { type: 'unknown', data: '' };
}

export async function getExpoPushTokenAsync() {
  return { type: 'expo', data: '' };
}

export async function setNotificationChannelAsync(
  _channelId: string,
  _channel: unknown,
) {
  return null;
}

export async function scheduleNotificationAsync(
  _request: unknown,
): Promise<string> {
  return '';
}

export async function cancelAllScheduledNotificationsAsync(): Promise<void> {}

export async function cancelScheduledNotificationAsync(
  _identifier: string,
): Promise<void> {}

export async function getAllScheduledNotificationsAsync() {
  return [];
}

export default {};
