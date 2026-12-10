# Menu inferior cabendo em celulares estreitos

## Problema
Cada ícone do menu ocupa no mínimo 48px + espaçamentos fixos. Em celulares Android mais estreitos (360px ou menos, ou com fonte/zoom do sistema aumentados) a soma passa da largura da tela; como o menu corta o que sobra, o botão "+" (último) fica parcialmente para fora.

## Solução (só em `src/components/ui/tubelight-navbar.tsx`)
1. Menu passa a ocupar a largura disponível no celular (`w-[calc(100vw-16px)]`, centralizado), mantendo o visual atual no desktop/iPad.
2. Ícones dividem o espaço igualmente (`flex-1`) em vez de largura fixa, com padding lateral menor em telas pequenas (`px-1.5`, `sm:px-3`).
3. Espaçamento entre ícones reduzido em telas pequenas (`gap-0.5`, `sm:gap-2`).
4. Ícone com tamanho adaptável: 22px em telas abaixo de 360px, 26px nas demais.
5. Área de toque continua com pelo menos 44px de altura (padrão Apple/Google).

Nada muda nas funções, nas páginas do menu nem na área segura inferior. Vai por Live Update.

## Verificação
Abrir o app em larguras 320, 360 e 393px e conferir que o "+" fica totalmente dentro do menu.
