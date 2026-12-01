# Registrar as regras do app Android

As mudanças do Android já estão no projeto (pasta android/, login Google, Health Connect, RevenueCat Google). Nada no app será alterado agora: só vou guardar as 8 regras para segui-las em todos os pedidos futuros.

## O que será salvo
- **AGENTS.md** (regras técnicas): pastas android/ e ios/ intocáveis; detecção de plataforma sempre via useNativePlatform (isIOS só para coisas do iPhone, isNative para os dois); escolha de chave RevenueCat por plataforma; gating de assinatura vale para iOS e Android; android-native tratado igual a ios-native nas funções do servidor; login Google pelo navegador do sistema + deep link (nunca OAuth direto na página); textos de saúde via healthProviderName(); privacypolicy.html obrigatório; dois ramos da splash; não mexer em capacitor.config.ts, appflow.config.json, scripts/cap-sync.sh e allowScripts.
- **Memória do projeto**: entitlement "wediet Pro" e produtos nutri_monthly / nutri_annual nas duas lojas; regra de me avisar antes e explicar o impacto em cada plataforma se algum pedido exigir mexer nesses pontos.
- Atualizar memórias antigas que dizem "nativo = iOS" (ex.: proteção de rotas, PWA, Apple Health) para não conflitarem.
