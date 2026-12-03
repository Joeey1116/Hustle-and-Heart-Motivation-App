/**
 * expo-apple-authentication stub for tvOS bundles ONLY (wired up in
 * metro.config.js; iOS/Android/macOS/web resolve the real package).
 *
 * Sign in with Apple via expo-apple-authentication has no tvOS
 * native module, so the real JS cannot evaluate in the TV bundle.
 * components/SignIn.tsx imports the namespace (signInAsync, the
 * scope enums, and the AppleAuthenticationButton component) — on
 * Apple TV the button renders nothing and a sign-in attempt rejects
 * cleanly, which SignIn's existing error handling already covers.
 * The account itself still works on TV; only Apple sign-in is
 * absent there.
 */
import React from 'react';

export enum AppleAuthenticationScope {
  FULL_NAME = 0,
  EMAIL = 1,
}

export enum AppleAuthenticationButtonType {
  SIGN_IN = 0,
  CONTINUE = 1,
  SIGN_UP = 2,
  DEFAULT = 3,
}

export enum AppleAuthenticationButtonStyle {
  WHITE = 0,
  WHITE_OUTLINE = 1,
  BLACK = 2,
}

export function AppleAuthenticationButton(_props: unknown) {
  return null;
}

export async function isAvailableAsync(): Promise<boolean> {
  return false;
}

export async function signInAsync(_options?: unknown): Promise<never> {
  throw { code: 'ERR_REQUEST_NOT_AVAILABLE' };
}

export async function refreshAsync(): Promise<never> {
  throw { code: 'ERR_REQUEST_NOT_AVAILABLE' };
}

export async function signOutAsync(): Promise<never> {
  throw { code: 'ERR_REQUEST_NOT_AVAILABLE' };
}

export function getCredentialStateAsync(): Promise<number> {
  return Promise.resolve(0);
}

export default {};
