# Passos para depois de publicar

Só depois que o site estiver publicado e o Web build do Appflow estiver no canal Production:

1. Rodar `fechar-fotos-e-perfis.sql` no banco.
2. Em `supabase/functions/nutri-coach-chat/index.ts`, chamar `rejectIfNotSignedIn` no começo do `try`, como nas outras funções de IA, e publicar a função.

Antes disso, a versão antiga do app perderia fotos, o próprio perfil e o chat do NutriCoach, que nela usa só a chave pública.
