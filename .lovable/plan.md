# Diminuir um pouco o anel do Jejum

No card de Jejum, o anel de progresso vai ficar um pouco menor, de 104px para 92px. Assim ele para de encostar na borda do quadro translúcido.

- O ganho é de cerca de 6px de folga em cima e embaixo.
- A porcentagem e o ícone no centro continuam iguais.
- O restante do card não muda.
- Pode ir por Live Update.

## Detalhes técnicos
- Em `src/components/DailyFastingSummaryCard.tsx`: raio de 44 para 39; tamanho do anel de 104 para 92 (`w-[92px] h-[92px]` e no svg); centro de 52 para 46.
