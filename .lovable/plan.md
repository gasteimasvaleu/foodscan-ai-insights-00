# Remover "Ver Controle Diário" do card de Calorias

O texto "Ver Controle Diário >" no rodapé do card de Calorias pode sair. Tocar em qualquer parte do card já abre o Controle Diário, então ele não faz falta.

- Sai o texto e a setinha.
- O card continua abrindo o Controle Diário ao tocar.
- Com o espaço liberado, as barras de macros descem um pouco e o card fica mais equilibrado.
- Pode ir por Live Update.

## Detalhes técnicos
- Em `src/components/DailyCalorieSummaryCard.tsx`, apagar o bloco "Bottom CTA" (linhas ~188-192) e o import de `ChevronRight`, se ele não for usado em outro lugar.
