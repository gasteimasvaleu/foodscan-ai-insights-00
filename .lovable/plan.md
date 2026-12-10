# Texto de ml cabendo no card de Hidratação

## Problema
O texto "1200 / 3000 ml" abaixo da porcentagem está numa linha só e corta (com "...") quando o celular usa fonte maior ou a tela é estreita.

## Solução (só em `src/components/DailyHydrationSummaryCard.tsx`)
1. Separar em duas partes que podem quebrar linha: "1200" e "/ 3000 ml" — se não couber numa linha, a meta desce para a linha de baixo em vez de cortar.
2. Fonte do texto um pouco menor em telas estreitas (13px abaixo de 360px, 14px nas demais).
3. Remover o corte com "..." para o valor sempre aparecer inteiro.
4. Mesmo cuidado no título "Hidratação do Dia" (pode quebrar em 2 linhas em vez de estourar).

Nada muda nos dados nem nos botões. Vai por Live Update.
