# Seletores inferiores no Nutricionista que Vende

## Ajuste
Substituir os três menus suspensos de **Criar novo post** — **Tipo de post**, **Tom** e **Público** — por folhas inferiores no padrão já utilizado em Receitas e Jejum.

## Interação e aparência
- O campo continua mostrando a escolha atual, com uma seta indicando que abre o seletor.
- Ao tocar, abrir uma folha inferior com título, seletor de opções e botões **Cancelar** e **Confirmar**.
- A escolha só será aplicada ao confirmar. Cancelar ou fechar preserva o valor anterior.
- Manter o tema escuro do app, dimensões compactas, cores e acabamento do padrão existente, respeitando a área segura inferior.
- Preservar todas as opções, os valores iniciais, o campo Tema e o funcionamento de Gerar post com IA.

## Detalhes técnicos
- Alterar `src/components/nutri-sells/PostGeneratorForm.tsx`, substituindo os três `Select` por gatilhos que abrem `Drawer` com `WheelPicker`.
- Usar estado temporário para a escolha pendente, sem modificar os valores enviados à geração até a confirmação.
- Manter apenas uma folha aberta por vez, com título acessível e retorno de foco ao campo ao fechar.
- Não alterar chamadas de IA, dados armazenados nem outros formulários ou páginas.

## Validação
- Conferir abertura dos três campos, troca e confirmação das opções, cancelamento e fechamento sem alteração.
- Verificar em celular e desktop que a folha aparece embaixo, não corta opções ou botões e preserva o restante do formulário.
- Conferir os erros de compilação após a alteração.
