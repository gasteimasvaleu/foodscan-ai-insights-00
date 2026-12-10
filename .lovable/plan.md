# Menu de ações animado (estilo "staggered dropdown")

O efeito do componente: o menu "desce" abrindo como uma cortina, e cada opção aparece uma depois da outra, com o ícone crescendo.

## Onde usar
O app já tem dois menus de ações (os "três pontinhos") que hoje abrem de forma simples:
1. **Posts da Comunidade** — opções "Enviar mensagem" e "Excluir post".
2. **Chat Global** — opções "Apagar minha mensagem" e "Denunciar".

Esses são os lugares ideais: mesma função do componente (ações de um item), sem mudar nada do que cada opção faz.

## Visual (padrão We Diet)
- Caixa do menu em vidro (branco translúcido com desfoque), cantos arredondados.
- Opções com ícone rosa #FD46A1; "Excluir/Apagar" em vermelho.
- Toque na opção fecha o menu; tocar fora também fecha.
- Abertura em cascata com o mesmo ritmo do componente.

## Técnico
- Criar `src/components/ui/staggered-menu.tsx` reutilizável (props: `trigger`, `items[{label, icon, onClick, destructive}]`, `align`), usando framer-motion (já instalado) e ícones lucide-react (sem instalar react-icons).
- Fechar ao clicar fora e com Esc; menu posicionado absoluto e com z-index acima dos cards.
- Substituir o DropdownMenu em `PostCard.tsx` e `ChatGlobal.tsx`. No PostCard, o "Excluir" continua abrindo a confirmação que já existe.
- Só interface: vai por Live Update.
