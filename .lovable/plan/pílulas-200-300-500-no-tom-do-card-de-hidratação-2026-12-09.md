# Pílulas +200 / +300 / +500 no tom do card de Hidratação

Hoje os botões de adicionar água são brancos com texto rosa e destoam do card. Eles passam a ter o mesmo vidro translúcido dos blocos "Hidratação do Dia" e "Semana": fundo branco bem transparente, borda clarinha e texto branco. Ao tocar, o botão fica um pouco mais claro e encolhe de leve.

Só mudam esses três botões. Os outros cards continuam iguais. Pode ir por Live Update.

## Detalhes técnicos
- `src/components/DailyHydrationSummaryCard.tsx` (linha ~277): trocar `metricBtn` por classes de vidro: `rounded-full font-bold flex items-center justify-center gap-1 bg-white/20 border border-white/30 backdrop-blur-md text-white hover:bg-white/30 active:scale-95 disabled:opacity-50 transition-all`.
