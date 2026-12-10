# Remover o card "Primeiros passos" da Home

## O que muda
- O card "Primeiros passos" (guia de primeiro uso com 3 etapas e barra de progresso) deixa de aparecer na Home para todos os usuários.
- O resto da Home continua igual.
- Pode ir por Live Update.

## Detalhes técnicos
- `src/pages/Index.tsx`: remover o import e o uso de `<FirstStepsCard />` (linha ~116).
- Apagar `src/components/FirstStepsCard.tsx`, que fica sem uso.
