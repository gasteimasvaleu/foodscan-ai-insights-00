# Reformulação compacta do Controle Diário

## Situação atual conferida

- A página usa cartões rosas grandes com espaçamento vertical de 32 px e títulos de até 24 px.
- `DailyGoals` coloca quatro blocos cinzas dentro do cartão de metas, repetindo números grandes e barras em cada nutriente.
- `MealsList` cria outro cartão para cada refeição, com quatro números fortes competindo entre si.
- `WeeklySummary` empilha seletor de dias, cartão do dia, cartões de refeições e cartão de médias, aumentando muito a página.
- Os botões “Comer Mais” e “Encerrar Dia” ficam isolados em uma área própria e têm mais destaque que o conteúdo.
- Em `MealsList`, o botão com o texto “Atualizar” chama `onClearMeals`, que apaga as refeições do dia; a propriedade `onRefresh` não é usada.

## Direção visual

Aplicar a mesma linguagem aprovada na Home: compacta, uniforme e com aparência nativa.

- Fundo claro da página preservado; cartões brancos e apenas o resumo principal de calorias em grafite.
- Títulos de 13–16 px, sem negrito excessivo e sem ícones decorativos antes dos títulos.
- Um único número principal por bloco; informações secundárias em 11–13 px.
- Cantos arredondados consistentes, margens internas uniformes e espaço de 10–12 px entre seções.
- Nada de cartão cinza dentro de cartão rosa: nutrientes, refeições e médias usam linhas, divisores e barras finas diretamente na superfície da seção.
- Rosa apenas nos detalhes e ações principais; cores de macros ficam discretas.
- Manter o cabeçalho interno no padrão do app, reduzindo apenas os espaços verticais ao redor dele.

## Nova composição

```text
[ Controle Diário ]
[ Metas diárias — grafite                         ]
  objetivo da dieta                    Editar / IA
  1.250 kcal restantes
  consumidas / meta + barra fina
  Carboidratos | Proteínas | Gorduras
  valor atual/meta + barra fina em cada coluna

[ Refeições de hoje — branco             3 itens  ]
  Café da manhã
  Nome da refeição                         08:30
  porção + kcal em destaque
  carboidratos, proteínas e gorduras em uma linha
  ------------------------------------------------
  Almoço ...

[ Adicionar refeição ]
[ Encerrar dia, quando houver refeições ]

[ Resumo semanal — branco                         ]
  Dom Seg Ter Qua Qui Sex Sáb
  Dia selecionado: 4 métricas sem caixas internas
  Refeições do dia em lista simples
  Médias da semana em uma faixa compacta

[ Análise do dia — somente após gerar análise     ]
```

### Metas diárias

- Calorias restantes são o único grande destaque; consumidas e meta ficam na linha de apoio.
- Carboidratos, proteínas e gorduras aparecem em três colunas no celular e com mais respiro no iPad/desktop, sem cartões individuais.
- “Editar” e “Assistente de Metas” ficam em ações discretas no próprio resumo, sem botões grandes empilhados.
- Sem metas, mostrar um estado vazio curto com “Configurar metas” e “Assistente de Metas”.
- O formulário de metas passa a usar a mesma superfície branca e espaçamento compacto; campos mantêm fonte mínima de 16 px no celular.

### Refeições

- Agrupamento por tipo e horários permanecem.
- Cada refeição vira uma linha com divisores, não um novo cartão.
- Nome e porção têm prioridade; calorias ficam em destaque moderado e os macros em uma única linha secundária.
- Nomes longos e porções extensas quebram corretamente sem empurrar horário ou nutrientes para fora.
- Estado vazio curto, com orientação e ação para adicionar a primeira refeição.
- “Comer Mais” passa a se chamar “Adicionar refeição” e fica junto da lista; continua abrindo o FoodScan.
- “Atualizar” passa a chamar `onRefresh`. A limpeza fica em uma ação separada, discreta e destrutiva, com confirmação antes de chamar a rotina existente `onClearMeals`.

### Resumo semanal e análise

- Sete botões de dia com larguras iguais e sem rolagem lateral; o selecionado usa rosa e o dia atual continua identificado.
- Métricas do dia selecionado e médias semanais usam linhas e divisores, sem blocos internos.
- Refeições do dia selecionado seguem o mesmo desenho da lista principal, mantendo a exclusão individual existente.
- Dias sem dados e carregamento ocupam pouco espaço.
- A análise gerada aparece em um cartão branco simples, com texto direto e um único botão de compartilhamento no WhatsApp.
- “Encerrar Dia” permanece disponível somente com metas e refeições, preservando a análise, o salvamento semanal e a rolagem até o resultado.

## O que não muda

- Consultas, cálculos de consumo, inclusão das calorias e carboidratos da hidratação e metas salvas.
- Assistente de Metas, formulário, FoodScan, análise do dia, compartilhamento e sincronização do widget.
- Banco de dados, permissões, integrações externas e regras de assinatura.
- Home, navegação e demais páginas.

## Detalhes técnicos

- `src/pages/DailyControl.tsx`: reorganizar a ordem das seções e aproximar as ações das refeições, mantendo os estados e handlers existentes.
- `src/components/DailyGoals.tsx`: nova composição do resumo e dos estados com dados; cálculos continuam usando as mesmas entradas.
- `src/components/MealsList.tsx`: lista plana por grupos, estado vazio e separação entre atualizar e limpar.
- `src/components/WeeklySummary.tsx`: apenas apresentação das seções; consultas, agregações e `saveWeeklySummary` permanecem intactos.
- `src/components/GoalsForm.tsx` e `src/components/DietAnalysis.tsx`: alinhar superfície, tipografia, espaçamento e botões ao novo padrão.
- Criar um invólucro visual local para as seções do Controle Diário, usando os tokens semânticos existentes e os mesmos tokens de sombra/cor da Home, sem alterar os componentes da Home.

## Validação

- Conferir no navegador com respostas simuladas, sem alterar contas ou registros reais.
- Testar em 320, 360 e 393 px, iPad Air 11 e desktop 1280 px: sem rolagem lateral, texto cortado ou controles sobrepostos.
- Cobrir sem metas, sem refeições, várias refeições com nomes longos, semana sem dados, semana preenchida e análise gerada.
- Verificar edição e abertura do assistente, navegação para adicionar refeição, atualização sem exclusão, confirmação da limpeza e seleção dos dias da semana.
- Entregar prints reais da página no celular e no iPad antes de considerar a reformulação concluída.
