// Metro config — Expo defaults, plus a macOS-only resolver shim for the
// react-native-macos target (see macos/ and .github/workflows/macos-build.yml).
//
// WHY THIS FILE EXISTS: until now the project had no metro.config.js and
// Expo used its built-in defaults. This file calls getDefaultConfig(),
// which IS those defaults (SDK 57's default resolver platforms already
// include 'macos', so .macos.ts/.macos.tsx variants resolve with no
// further config). The only addition is a resolveRequest wrapper that
// activates EXCLUSIVELY for platform === 'macos' bundles:
//
//   - 'react-native' (and its subpaths) resolve to 'react-native-macos',
//     the standard react-native-macos metro mapping. react-native-macos
//     is a fork of RN 0.83 while the app runs RN 0.86 on ios/android —
//     see the version-mismatch note in the macOS workflow header.
//   - 'react-native-iap' resolves to a local inert stub: StoreKit IAP
//     has no react-native-macos build, and lib/purchases.macos.ts
//     already keeps the paywall store-disconnected on Mac. The stub
//     exists so any shared file that still names the module can
//     resolve on macOS instead of failing the whole bundle.
//
//   - For tvOS bundles, the modules in TVOS_MODULE_STUBS resolve to
//     the inert stubs under src/tvos-stubs/. CRITICAL (Dec 3, 2026):
//     the tvOS branch keys on the EXPO_TV=1 env var, NOT on Metro's
//     platform string — react-native-tvos's react-native-xcode.sh
//     maps every non-macOS PLATFORM_NAME (appletvos included) to
//     BUNDLE_PLATFORM="ios", so Xcode-driven tvOS builds bundle with
//     platform 'ios' and a platform==='tvos' check never fires (this
//     exact trap shipped Main's tvOS stubs as dead code and caused
//     its launch-crash rejection). The tvOS workflows export EXPO_TV=1
//     on their prebuild/pod/archive steps and the env propagates into
//     the bundle phase. platform==='tvos' is still honored for direct
//     CLI bundles.
//
// iOS / Android / web bundles pass through to Expo's resolver untouched.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const MACOS_MODULE_STUBS = {
  'react-native-iap': path.resolve(__dirname, 'src/macos-stubs/react-native-iap.ts'),
};

// tvOS bundles (Dec 3, 2026): these packages have no tvOS native
// module, and their JS evaluates the missing module eagerly enough to
// kill the app at launch on Apple TV. expo-notifications is the
// proven fleet-wide killer (its barrel evaluates
// PushTokenManager.native.js, which requireNativeModule()s
// 'ExpoPushTokenManager' at module top level — Rewards and Main tvOS
// both died on it, and this app's lib/notifications.ts statically
// imports the barrel from the root layout). ATT does not exist on
// tvOS at all, and expo-apple-authentication ships no tvOS build.
// The stubs keep the TV app fully usable; only phone-only features
// (quote reminder scheduling, the ATT prompt, Apple sign-in) are
// inert there. react-native-iap is NOT stubbed: its podspec declares
// tvOS support (StoreKit works on Apple TV).
const TVOS_MODULE_STUBS = {
  'expo-notifications': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-notifications.ts',
  ),
  'expo-tracking-transparency': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-tracking-transparency.ts',
  ),
  'expo-apple-authentication': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-apple-authentication.ts',
  ),
};

// EXPO_TV=1 is set ONLY by the tvOS workflows; iOS, Android and macOS
// builds never see it. See the header comment for why this — not the
// Metro platform string — is the reliable tvOS signal inside
// Xcode-driven builds.
const IS_TVOS_BUILD = process.env.EXPO_TV === '1';

const upstreamResolveRequest =
  typeof config.resolver.resolveRequest === 'function'
    ? config.resolver.resolveRequest
    : null;

const resolveDefault = (context, moduleName, platform) =>
  upstreamResolveRequest
    ? upstreamResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);

const RNSCREENS_MACOS_STUB = path.resolve(
  __dirname,
  'src/macos-stubs/rnscreens-tabs.tsx',
);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'tvos' || IS_TVOS_BUILD) {
    if (Object.prototype.hasOwnProperty.call(TVOS_MODULE_STUBS, moduleName)) {
      return { type: 'sourceFile', filePath: TVOS_MODULE_STUBS[moduleName] };
    }
    return resolveDefault(context, moduleName, platform);
  }
  if (platform === 'macos') {
    if (moduleName === 'react-native') {
      return context.resolveRequest(context, 'react-native-macos', platform);
    }
    if (moduleName.startsWith('react-native/')) {
      return context.resolveRequest(
        context,
        `react-native-macos/${moduleName.slice('react-native/'.length)}`,
        platform,
      );
    }
    if (Object.prototype.hasOwnProperty.call(MACOS_MODULE_STUBS, moduleName)) {
      return { type: 'sourceFile', filePath: MACOS_MODULE_STUBS[moduleName] };
    }
    try {
      return resolveDefault(context, moduleName, platform);
    } catch (e) {
      // react-native-screens ships a tail of native components
      // (native-tabs host/screen, the experimental "gamma" stack
      // header, …) for ios/android/web only — no .macos or .native
      // file exists, so resolution can NEVER succeed for them on
      // macOS. They are all native view components the macOS build
      // never renders (the macOS layout is a sidebar + <Slot />), so
      // an inert component stub is the correct resolution.
      if (context.originModulePath.includes('react-native-screens/')) {
        return { type: 'sourceFile', filePath: RNSCREENS_MACOS_STUB };
      }
      throw e;
    }
  }
  return resolveDefault(context, moduleName, platform);
};

module.exports = config;
