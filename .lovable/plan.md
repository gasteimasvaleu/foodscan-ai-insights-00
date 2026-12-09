# Colocar o texto da Hidratação num card translúcido

No card de Hidratação da Home, o bloco do meio ("Hidratação do Dia", a porcentagem e "0 / 3000 ml") vai ficar dentro de um bloquinho de vidro translúcido, igual ao do gráfico "Semana" ao lado.

- A garrafa continua sem moldura, à esquerda.
- O bloco ganha um pouco de espaço interno, e o texto continua alinhado à esquerda.
- Os números, as cores e os botões de +200/+300/+500 continuam iguais.
- Pode ir por Live Update.

## Detalhes técnicos
- Em `src/components/DailyHydrationSummaryCard.tsx`, na coluna do meio (linha ~198), adicionar o estilo `metricTile` e um padding `px-3 py-2`, trocando `mr-3` por um espaçamento menor para caber em 393px.
- Reduzir o `gap-6` da linha de cima para `gap-3`, para os dois blocos caberem sem cortar o texto.
