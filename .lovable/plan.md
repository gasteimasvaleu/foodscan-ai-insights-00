# Remover o cartão de banner da Home

## Alteração
- Remover apenas o cartão com o carrossel de imagens selecionado, exibido na Home quando o usuário está conectado.
- Retirar a chamada de `AuthCard` dessa área da Home, mantendo a sequência de conquistas, ações rápidas e métricas sem um espaço vazio no lugar do banner.
- Preservar o formulário de login exibido para quem não está conectado.

## Limites
- Não excluir imagens nem registros de `homepage_banners`.
- Não alterar login, assinatura, outros cartões ou telas do Perfil.

## Validação
- Conferir na Home de uma sessão simulada que o banner desapareceu e os elementos seguintes ocupam seu lugar.
- Conferir que o formulário de login continua aparecendo sem sessão.
- Verificar a tela em celular e desktop e conferir os erros de compilação.
