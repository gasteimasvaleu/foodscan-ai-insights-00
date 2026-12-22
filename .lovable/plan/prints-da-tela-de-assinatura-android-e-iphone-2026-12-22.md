# Prints da tela de assinatura (Android e iPhone)

## Objetivo
Entregar duas imagens da tela de assinatura do We Diet Pro mostrando os dois planos, uma na versão Android e outra na versão iPhone, sem alterar nada no app.

## O que vai aparecer em cada print
- Logo, selo "WE DIET PRO" e a lista de benefícios, exatamente como no app.
- Cartão Anual: R$ 179,90/ano, "equivale a R$ 14,99/mês", selo "Mais escolhido", "7 dias grátis" e "Economize 70%".
- Cartão Mensal: R$ 49,90/mês, com "7 dias grátis".
- Botão "Continuar", texto de renovação e "Restaurar compras".
- Texto legal de cada loja: Google Play no print Android, Conta Apple no print iPhone.

Os valores R$ 49,90/mês e R$ 179,90/ano foram confirmados por você. O teste grátis aparece como "7 dias grátis", que é o texto que o app usa hoje; se a duração for outra, me avise antes de aprovar.

## Passos
1. Abrir a tela de assinatura do app em tamanho de celular, fazendo a página se comportar como o app Android e alimentando os planos com os valores acima.
2. Conferir a imagem: dois cartões, preços, selo de teste grátis e texto do Google Play visíveis, nada cortado.
3. Repetir para o iPhone e conferir o texto da Conta Apple.
4. Entregar as duas imagens em PNG nos seus Arquivos e anexá-las na resposta.

## O que não muda
- Nenhum arquivo do app, nenhuma função do servidor, nada no banco e nada publicado.
- Nenhuma compra real é feita; os preços do print são preenchidos por mim, não lidos das lojas.

## Limitação
É uma reprodução fiel da tela a partir do código do app, não uma captura feita num aparelho real. Se a loja exigir captura de aparelho ou mostrar hoje um preço diferente, o print precisa ser feito no celular.

## Detalhes técnicos
- Script Playwright fora do projeto (/tmp/browser/paywall), contra o servidor de desenvolvimento, na rota `/assinar`.
- Simulação de plataforma por script de inicialização (`androidBridge` para Android, `webkit.messageHandlers.bridge` para iOS), para `Capacitor.isNativePlatform()` e `getPlatform()` responderem como no app.
- Resposta do `getOfferings` do RevenueCat substituída no navegador com pacotes `annual` (price 179.90, priceString "R$ 179,90") e `monthly` (price 49.90, priceString "R$ 49,90"), ambos com `introPrice.price = 0` e `currencyCode` BRL.
- Viewport: 412x915 (Android) e 393x852 (iPhone), escala 3x.
- Se a simulação nativa travar em outro plugin antes de a tela abrir, a alternativa é interceptar só o módulo `src/lib/revenuecat.ts` e o `@capacitor/core` na resposta do servidor de desenvolvimento, ainda sem tocar nos arquivos do projeto.
- Saída: `/mnt/documents/paywall-android.png` e `/mnt/documents/paywall-iphone.png`.
