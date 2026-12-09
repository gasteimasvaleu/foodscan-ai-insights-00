# Trocar o card do Mercado Fácil pelo Balanço Calórico

Na Home, a primeira fileira de cards fica assim:
- **Esquerda:** o card do **Balanço Calórico**, com o mini gráfico dos últimos 7 dias, no lugar do card do Mercado Fácil. Tocar nele abre Gráficos e Progresso.
- **Direita:** o card de Passos / Apple Health continua igual.

A segunda fileira some inteira. O card "Comprar" da Loja sai, e o Balanço Calórico já subiu para a fileira de cima. A Loja e o Mercado Fácil continuam no menu Mais.

Também atualizo a anotação de "como a Home estava antes da aprovação", para que essa volta continue funcionando. Pode ir por Live Update.

## Detalhes técnicos
- Extrair o card de balanço de `SecondaryDeckRow.tsx` para um componente `MiniBalanceCard` e usá-lo no lugar do botão Mercado Fácil em `HeroDeckRow.tsx`.
- Remover `<SecondaryDeckRow />` de `src/pages/Index.tsx`.
- Atualizar mem://features/dashboard/home-pre-apple-review.
