# Remover o card de saudação da Home

Tiro da Home o card rosa com "Bom dia / Boa tarde / Boa noite, Nome" e a data. A Home passa a começar no carrossel de banners. Logo abaixo dele vem o card "Primeiros passos", para contas novas, e depois os cards de métricas.

Nada mais muda. O nome continua aparecendo no Perfil. Pode ir por Live Update.

## Detalhes técnicos
- `src/components/AuthCard.tsx`: remover o segundo `<Card>` da área logada, com a saudação (linhas ~259-286). O carrossel continua igual.
