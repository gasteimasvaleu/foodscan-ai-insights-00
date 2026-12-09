# Botões do card de Jejum no tom do card

Os botões do card de Jejum, como iniciar e encerrar o jejum e os protocolos, ficam com o mesmo vidro translúcido das pílulas da Hidratação: fundo branco bem transparente, borda clarinha e texto branco. As funções dos botões não mudam. Pode ir por Live Update.

## Detalhes técnicos
- `src/components/DailyFastingSummaryCard.tsx` (linhas 219 e 230): trocar `metricBtn` pelas mesmas classes de vidro usadas na Hidratação e tirar o import que deixar de ser usado.
