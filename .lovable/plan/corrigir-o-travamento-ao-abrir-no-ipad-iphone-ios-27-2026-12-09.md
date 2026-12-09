# Corrigir o travamento ao abrir no iPad/iPhone (iOS 27)

## O que aconteceu
O relatório da Apple mostra que o app fecha antes de abrir qualquer tela, dentro do próprio sistema da Apple (`UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`). Não é erro do site nem de plugin.

Motivo: o build 29 foi gerado com o Xcode novo (27.2, por causa da atualização do RevenueCat). Com ele, o iOS/iPadOS 27 passou a **exigir** o modo moderno de abrir janelas ("Scenes"). O nosso app ainda abre a janela do jeito antigo, então o sistema derruba o app na abertura. Antes funcionava porque o Xcode antigo não fazia essa exigência.

## O que vou mudar (só a parte nativa do iPhone/iPad)
1. Criar `ios/App/App/SceneDelegate.swift`: passa a criar a janela com o `MyViewController` (mantém Apple Sign In e o plugin do widget registrados) e repassa os links abertos (deep links, retorno de login) para o Capacitor, como hoje.
2. `AppDelegate.swift`: tirar a criação da janela daqui e adicionar a configuração de cena; manter os repasses de link existentes.
3. `Info.plist`: adicionar `UIApplicationSceneManifest` apontando para o `SceneDelegate`, e remover a referência ao storyboard principal que não é usado.
4. `project.pbxproj`: registrar o novo arquivo no alvo App e subir o build para **1.1.1 (30)**; `src/config/version.ts` também.

Nada muda no Android nem no site. Live Update continua igual.

## Antes de enviar
Isso só pode ser testado no Xcode/aparelho: rode no simulador de iPad com iPadOS 27 e confirme que abre, faz login e abre um link externo. Depois gere o build 30 no Appflow e responda à Apple dizendo que o crash de inicialização no iPadOS 27 foi corrigido.
