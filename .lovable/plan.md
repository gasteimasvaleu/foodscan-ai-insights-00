# Modernizar os cards de métricas do carrossel da Home

Os 4 cards que giram no carrossel (Calorias, Hidratação, Jejum e Avaliação Física) ganham um visual mais atual, iguais entre si. Os números, as contas e os botões continuam os mesmos.

## O que muda no visual
- **Fundo com profundidade**: o degradê rosa ganha brilhos suaves e desfocados nos cantos (efeito "aurora") e uma textura leve, em vez da cor chapada.
- **Blocos de vidro**: cada métrica (peso, gordura, IMC, água, etc.) fica dentro de um bloquinho translúcido com borda clara, como os modais do app.
- **Cabeçalho mais limpo**: título à esquerda com um pontinho colorido; selo de data ("há 6m") à direita em formato de pílula de vidro.
- **Números animados**: os valores sobem contando de 0 até o número ao aparecer, e os anéis de progresso enchem com animação.
- **Variação em destaque**: o "−5 kg" vira uma pílula com seta e cor (verde caiu, vermelho subiu), mais fácil de ler.
- **Botão de ação**: "Registrar peso", "+ copo", etc. ficam brancos, com texto rosa e leve sombra, mais fáceis de tocar.
- **Tamanho das letras**: os textos de 9–10px sobem para pelo menos 11px, para ler melhor no celular.

## O que não muda
- Ordem, tamanho e altura do carrossel; troca automática a cada 5s.
- Dados, cálculos (IMC, BG, metas) e para onde cada card leva ao tocar.
- Pode ir por Live Update, sem novo envio para a Apple.

## Detalhes técnicos
- Criar `src/components/metrics/MetricShell.tsx` (fundo aurora + cabeçalho + slot do botão) e `MetricTile.tsx` (bloco de vidro), mais um hook `useCountUp` para os números.
- Aplicar em `DailyCalorieSummaryCard`, `DailyHydrationSummaryCard`, `DailyFastingSummaryCard` e `DailyAssessmentSummaryCard`, mantendo toda a lógica de busca e salvamento.
- Cores via tokens do tema (rosa #FD46A1 já definido); respeitar `prefers-reduced-motion` nas animações.
- Conferir com print no tamanho de iPhone (393px) e iPad.
