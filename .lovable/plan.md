# Reformulação completa da Home bento

## O que está errado hoje (conferido no código)

- Cartões altos demais: Calorias com 300 px, Hidratação e Jejum com 320 px, os demais com 190 px. Sobra espaço vazio dentro deles.
- Cada cartão tem sua própria composição: anéis de tamanhos diferentes (64, 76, 84 px), número grande em posições diferentes, botões em lugares diferentes.
- Formas misturadas: anel redondo ao lado de bloco quadrado arredondado, pílulas e caixas de vidro dentro de cartões já arredondados.
- Números gigantes e muito pesados (extra negrito) em todos os cartões, competindo entre si.
- Cinco cores de fundo fortes na mesma tela (grafite, azul, violeta, rosa, branco).

## Direção nova: compacto, uniforme e com cara de app nativo

Referência de sensação: os resumos do app Saúde / Fitness do iPhone. Cartões baixos, mesma estrutura em todos, um único destaque por cartão.

### Regras iguais para todos os cartões

- Mesma estrutura, sempre na mesma ordem: título pequeno no topo à esquerda, um número principal, uma linha de apoio, um único gráfico.
- Uma só linguagem de forma: tudo com cantos arredondados contínuos. Os anéis saem dos cartões pequenos e dão lugar a barras de progresso finas; anel só no cartão de Calorias, que é o principal.
- Nada de caixa dentro de caixa: saem os blocos de vidro internos.
- Tamanhos menores: número principal de tamanho médio e peso semi-negrito; apoio em 12-13 px; título em 13 px.
- Espaçamento único: mesma margem interna em todos e mesma distância entre cartões.
- Cores: fundo branco em todos os cartões, com a cor só no detalhe (barra, anel, ícone pequeno): rosa para calorias e peso, azul para água, violeta para jejum. Apenas o cartão de Calorias fica em grafite como destaque da tela.
- Toque no cartão abre a página da métrica; ações rápidas ficam em uma linha discreta no rodapé do cartão, todas com o mesmo formato.

### Composição da tela (celular)

```text
[ Sequência ]
[ Banners                               ]
Seu dia
[ Calorias - largo, ~150 px             ]
  anel pequeno à esquerda | restantes, consumidas, queimadas
  3 barras finas de macros em uma linha
[ Água ~132 px     ] [ Jejum ~132 px    ]
  1200 / 3000 ml      06:12 de 16:00
  barra fina          barra fina
  +200 +300 +500      Iniciar / Encerrar
[ Passos ~132 px   ] [ Peso ~132 px     ]
  4.230 de 10.000     72,4 kg  -0,6
  barra fina          IMC em uma linha
[ Balanço 7 dias - largo, ~130 px       ]
[ Desafio 14 Dias ] [ Conquistas        ]
[ Baralho de ações - sem mudança        ]
```

- Os quatro cartões pequenos ficam com exatamente a mesma altura e o mesmo desenho.
- A Home inteira de métricas cabe em cerca de uma tela e meia, contra quase três hoje.
- iPad e desktop: mesma grade, com os quatro pequenos lado a lado em uma linha.
- Telas estreitas (320 px): continua em 2 colunas, com textos que quebram sem cortar.

### O que não muda

- Dados, cálculos e ações (registrar água, iniciar e encerrar jejum, registrar peso, conectar saúde).
- Carrossel de banners, sequência, baralho de ações e menu inferior.
- Banners ocultos por causa da revisão da Apple continuam ocultos.
- Estados vazios continuam existindo, só mais enxutos (uma frase e um botão).

## Como vou entregar

1. Refaço os cartões e a grade.
2. Antes de dar por pronto, mando prints reais da tela (celular 393 e 320, iPad), não imagem ilustrativa, para você aprovar o visual de verdade.
3. Ajustes finos a partir do seu retorno. Sai por Live Update, sem build nativo.

## Detalhes técnicos

- `src/components/home/BentoCard.tsx`: passa a ser o esqueleto único (título, valor, apoio, área de gráfico, rodapé de ação) com altura fixa por tamanho (`sm`, `wide`); tons reduzidos a `light` e `dark`, com cor de destaque por prop.
- Nova peça `BentoProgress` (barra fina) em `src/components/home`, usada por Água, Jejum, Passos e Peso.
- `variant="bento"` de `DailyCalorieSummaryCard`, `DailyHydrationSummaryCard`, `DailyFastingSummaryCard`, `DailyAssessmentSummaryCard`, `MiniBalanceCard` e `StepsSummaryCard` reescritos sobre esse esqueleto; a variante `slide` e as consultas ficam intactas (regra do AGENTS.md).
- `HomeBentoGrid.tsx`: nova ordem e grade `grid-cols-2 md:grid-cols-4`, `gap-2.5`.
- `src/index.css` e `tailwind.config.ts`: removo os gradientes `bento-hydration`, `bento-fasting` e `bento-pink` que deixam de ser usados; cores de destaque como tokens semânticos.
- Conferência no navegador com dados simulados em 320, 393, 820 e 1280 px, com e sem dados, jejum parado e ativo.
