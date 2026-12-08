# Ajuste do card "Primeiros passos"

## Como funciona hoje
- O card confere as 3 etapas toda vez que a Home abre (não só quando o app é fechado e aberto de novo). Ao voltar de uma página para a Home, ele já mostra a etapa feita como riscada.
- Se a pessoa já fez as 3 antes de receber a atualização, o card nunca aparece para ela.
- Se fez só 1 ou 2, o card aparece com elas riscadas e mostra só o que falta.

## O que muda
1. **Mostrar só para contas novas**: o card aparece apenas para quem criou a conta nos últimos 7 dias. Quem já usa o app há mais tempo não vê o card, mesmo sem ter feito as 3 etapas.
2. **Atualizar na hora**: o card confere as etapas de novo quando o app volta a ficar aberto na tela (por exemplo, ao voltar do FoodScan ou de outro app), sem precisar fechar o app.
3. **Comemoração rápida**: quando a última etapa é feita, aparece a mensagem "Tudo pronto!" por alguns segundos, e depois o card some de vez.

## Detalhes técnicos
- Usar `user.created_at` (sessão do Supabase) para limitar o card aos primeiros 7 dias.
- Repetir a verificação com os eventos `visibilitychange` e `focus`, removendo os ouvintes quando o card sair da tela.
- Na transição para 3/3, mostrar o estado de conclusão por cerca de 3s, salvar `firstStepsDone:<uid>` e ocultar.
