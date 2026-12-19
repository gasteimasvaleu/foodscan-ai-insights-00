- Page wrappers use the Home layout: `max-w-4xl mx-auto px-[13px]` (full-screen chats, modals and paywall excepted) — keeps widths and side margins consistent on desktop/iPad.
- Pages with the top `Navbar`/`MFHeader` start at exactly `pt-[calc(env(safe-area-inset-top)+4rem)]`, set once on the wrapper; inner containers use `pb-*`, never `py-*`/`pt-*` — keeps the first card at the same height on every page.

## Android + iOS (Capacitor)
- Never delete, regenerate or edit android/ or ios/ unless the user asks — they are the generated native projects.
- Detect platform only via useNativePlatform (isNative/isIOS/isAndroid/isWeb); iOS-only code checks isIOS, both-native code checks isNative — "native" never means iOS.
- src/lib/revenuecat.ts picks the RevenueCat key per platform; keep it. Subscription gating (App.tsx, SubscriptionRequired.tsx, AuthProvider.tsx) applies to iOS and Android.
- Edge functions: x-app-platform is ios-native | android-native | web; any per-platform rule treats android-native like ios-native.
- Android login uses GoogleSignInButton (system browser OAuth + app deep link via oauthDeepLink/useOAuthDeepLink); iOS keeps native Sign in with Apple. Never use in-page signInWithOAuth — it fails in the native app.
- Health UI text uses healthProviderName() (Apple Health / Health Connect); public/privacypolicy.html is required by Health Connect.
- SplashScreen keeps both branches: iOS native always image (never mount `<video>`); web/Android play `SPLASH_VIDEO` when set, else the image. Art: `public/splash.webp` (phone) and `public/splash-wide.webp` (tablet/desktop).
- Do not change capacitor.config.ts, appflow.config.json, scripts/cap-sync.sh or package.json allowScripts; warn the user with per-platform impact first.

## Home bento
- Home-specific bento layout pieces live in `src/components/home`; metric components keep their data/actions and default `slide` variant — separates layout from data and preserves the pre-bento restore path.

## Tema escuro de vidro
- O app tem um único tema, escuro: fundo `#202231` (`bg-background`) em todas as páginas. Nunca usar fundos claros (`bg-white`, `bg-gray-*`, `#FFD1E7`) nem `text-gray-*`/`text-black`; usar `text-foreground` e `text-muted-foreground`.
- Cartões: `glass-panel` (neutro) ou `glow-card` + `glow-pink|blue|violet|lime|graph` (com cor). Só o que flutua sobre conteúdo (menu, folhas) usa `liquid-glass`, porque blur em muitos cartões trava a rolagem no Android.
- Rosa choque (`primary`) é ação; verde-limão (`volt`) é progresso, item ativo e conquista. Texto sobre `bg-volt` usa `text-volt-foreground`.
- Menu inferior: `src/components/BottomNav.tsx` (5 posições, câmera no centro); as demais áreas ficam em `src/components/MoreSheet.tsx` — toda rota nova do app entra lá.
- Escala de tamanhos = Home, em todas as páginas: título da página `text-lg` (`AppPageHeader`), seções com `AppSection` (título de 11px) ou título `text-base`, texto `text-sm`/`text-xs`, ícones de 16 a 20px (em círculo `size-9`), cartões com `p-4` e `space-y-3` entre eles, botões até `h-10`. Campos de digitação ficam em `text-base`: abaixo de 16px o iOS dá zoom ao focar.

## Dados privados, telas e plugins
- Fotos pessoais (avaliação, comprovantes, mensagens, desafio) são mostradas com `PrivateImage` ou `resolveFileUrl`, nunca com o link direto — esses arquivos só abrem com link temporário.
- O próprio perfil é lido com `supabase.rpc("get_my_profile")`; `profiles` direto serve só para nome, foto e bio de outras pessoas.
- Função de IA nova chama `rejectIfNotSignedIn` (`supabase/functions/_shared/auth.ts`) antes de gastar créditos.
- Toda tela nova entra em `App.tsx` com `lazyPage(() => import(...))`, para não pesar a abertura.
- Nunca devolver um plugin do Capacitor de uma função `async`: ele parece uma Promise e nunca resolve. Devolver o módulo e usar `const { Plugin } = await ...`.
