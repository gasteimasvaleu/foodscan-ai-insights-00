- Page wrappers use the Home layout: `max-w-4xl mx-auto px-[13px]` (full-screen chats, modals and paywall excepted) — keeps widths and side margins consistent on desktop/iPad.

## Android + iOS (Capacitor)
- Never delete, regenerate or edit android/ or ios/ unless the user asks — they are the generated native projects.
- Detect platform only via useNativePlatform (isNative/isIOS/isAndroid/isWeb); iOS-only code checks isIOS, both-native code checks isNative — "native" never means iOS.
- src/lib/revenuecat.ts picks the RevenueCat key per platform; keep it. Subscription gating (App.tsx, SubscriptionRequired.tsx, AuthProvider.tsx) applies to iOS and Android.
- Edge functions: x-app-platform is ios-native | android-native | web; any per-platform rule treats android-native like ios-native.
- Android login uses GoogleSignInButton (system browser OAuth + app deep link via oauthDeepLink/useOAuthDeepLink); iOS keeps native Sign in with Apple. Never use in-page signInWithOAuth — it fails in the native app.
- Health UI text uses healthProviderName() (Apple Health / Health Connect); public/privacypolicy.html is required by Health Connect.
- SplashScreen keeps both branches: iOS native image, web/Android video.
- Do not change capacitor.config.ts, appflow.config.json, scripts/cap-sync.sh or package.json allowScripts; warn the user with per-platform impact first.

## Home bento
- Home-specific bento layout pieces live in `src/components/home`; metric components keep their data/actions and default `slide` variant — separates layout from data and preserves the pre-bento restore path.
