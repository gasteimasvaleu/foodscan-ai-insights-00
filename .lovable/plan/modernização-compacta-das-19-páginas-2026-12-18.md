# Modernização compacta das 19 páginas

## Situação confirmada no código

- As páginas repetem o cabeçalho rosa com gradiente e vidro, mas variam bastante em espaçamento, tamanho de títulos, cartões, botões e grades.
- Há páginas com `py-8`, `space-y-8`, títulos grandes e vários cartões dentro de outros cartões; listas e resultados ocupam mais altura do que precisam.
- FoodScan, FitTracker, MasterCheFIT, Receitas, Faça em Casa, Lista de Compras, Loja, Quiz e demais páginas já dividem parte do conteúdo em componentes próprios, permitindo mudar a apresentação sem reescrever suas regras.
- O projeto já possui os tokens e a sombra usados na Home e no Controle Diário, além de Framer Motion para transições discretas.

## Direção aprovada

Visual claro, compacto e consistente com a nova Home e o Controle Diário. A referência externa Hovira entra somente pela suavidade das transições e pela resposta ao toque; não entra o fundo escuro, o glassmorphism dos cartões nem o brilho neon.

- Fundo claro, cartões brancos e no máximo um cartão grafite por página, reservado ao resumo ou estado principal.
- Rosa da marca e cores funcionais apenas em pequenos detalhes, barras, estados e ações; azul para água e violeta para jejum.
- Cabeçalhos compactos, títulos de seção em 13 px, textos em 14 px, apoio em 12–13 px e apenas um número principal semi-negrito por resumo.
- Cartões com cantos contínuos, borda discreta, sombra `bento`, margem interna uniforme e distância curta entre seções.
- Listas com divisores em vez de um cartão para cada linha. Sem blocos cinzas ou rosas soltos dentro de cartões.
- Uma ação principal por contexto; ações secundárias em outline ou texto. Alvos de toque de pelo menos 44 px, sem botões gigantes.
- Entradas com no mínimo 16 px no celular, modais e seletores continuam seguindo os padrões atuais de vidro e botão fechar rosa.
- Transições de aproximadamente 160–220 ms, pequenos deslocamentos e resposta discreta ao toque; tudo desativado ou simplificado com `prefers-reduced-motion`.
- Estados de carregamento, vazio e erro com a mesma composição enxuta, sem telas cheias de decoração.

## Composição por página

1. **FoodScan — `/foodscan`**: entrada por imagem, código de barras e manual em controle segmentado compacto; envio e progresso em uma única seção; resultado com calorias em grafite, macros em barras finas e detalhes em linhas; análises recentes como lista.
2. **FitTracker — `/fit-tracker`**: resumo do dia em grafite, métricas em colunas compactas, formulário e histórico em seções brancas; conexão com saúde como estado discreto, sem repetir cartões de métricas.
3. **MasterCheFIT — `/masterchef`**: preferências, ingredientes e restrições organizados em etapas e chips; cardápio gerado com refeições em linhas e preparo expansível; histórico em lista e ações de edição com menos destaque.
4. **Adicionar Refeição — `/adicionar-refeicao`**: abas e ação de replicar ontem compactas; refeições recentes e favoritas em linhas com nome, informações e botão adicionar consistente.
5. **Lista de Compras — `/lista-de-compras` e `/lista-de-compras/:id`**: listas com progresso e totais em linhas; detalhe agrupado por categoria com checkboxes e divisores; adicionar item, processar texto, estimar custo e compartilhar sem caixas concorrentes.
6. **ServiNUTRI — `/servinutri`**: filtro e cadastro mais compactos; profissionais em cartões de diretório com foto, especialidade, informações e contato alinhados; WhatsApp e e-mail como ações secundárias consistentes.
7. **Receitas — `/receitas`**: busca e filtros em uma seção; grade com imagens de mesma proporção e textos contidos; detalhes com ingredientes e preparo em listas; aba de receitas salvas no mesmo padrão.
8. **Faça em Casa — `/faca-em-casa`**: foto, seleção de referência e progresso em fluxo único; resultado com resumo, ingredientes e preparo sem cartões aninhados; últimas análises em lista compacta.
9. **Hidratação — `/hidratacao`**: consumo e meta no resumo principal, destaque azul e progresso fino; volumes rápidos em grade uniforme; semana e histórico sem blocos internos; ação fixa sem cobrir o menu inferior.
10. **Jejum — `/jejum`**: cronômetro como único destaque grafite/violeta; protocolo e horários em linhas; iniciar ou finalizar como ação principal; estatísticas e histórico semanal compactos.
11. **Nutricionista que Vende — `/nutricionista-que-vende`**: abas existentes mais leves; gerador, resultado, ideias semanais e histórico com hierarquia única; ações de copiar, compartilhar e excluir padronizadas.
12. **Gráficos e Progresso — `/graficos-progresso`**: métricas menores e alinhadas; gráficos ocupando a largura útil, sem cartões internos; calculadora de TMB e formulários em seções simples.
13. **Apple Health — `/apple-health`**: conexão e sincronização em uma seção de estado; métricas em grade compacta; histórico e apps conectados em listas; instruções expansíveis e nomenclatura correta por plataforma.
14. **Objetivos — `/objetivos`**: resumo da sequência e progresso semanal com poucos números; objetivos em linhas ou cartões uniformes; adicionar objetivo como ação principal discreta.
15. **Treinos — `/treinos`**: filtros em chips e seletores compactos; grade com capas consistentes, duração e nível alinhados; assistir como ação principal de cada item e estado vazio enxuto.
16. **Loja — `/loja`**: busca e categorias compactas; carrosséis e grade com produtos de mesma proporção; preço e chamada externos alinhados, preservando a abertura externa dos links de afiliados.
17. **Tô Aqui — `/to-aqui`**: filtro por categoria e entrada de lojista com menos destaque; locais em lista compacta com imagem, categoria e informações; estados vazios e ação de cadastro consistentes.
18. **Quiz — `/quiz`**: quizzes disponíveis e rankings com abas, linhas e pontuação uniformes; bônus Pro como pequeno selo; entrada no jogo em destaque, sem alterar partida ou resultado.
19. **Conquistas — `/conquistas`**: sequência como resumo principal; estatísticas em colunas; medalhas em grade uniforme com estados bloqueado, liberado e progresso claramente distinguíveis.

## O que não muda

- Consultas, cálculos, regras de negócio, permissões, assinaturas, paywalls, autenticação e dados existentes.
- FoodScan e demais integrações de IA, WhatsApp, HealthKit/Health Connect, RevenueCat, links externos e rotas protegidas.
- Funcionalidades de venue, chat e match do Tô Aqui; partida e resultado do Quiz; páginas administrativas.
- Home, Controle Diário, menu inferior e demais páginas fora da lista.
- Configurações e projetos nativos Android/iOS. A entrega será visual e poderá sair por Live Update.

## Detalhes técnicos

- Criar primitivas neutras `AppPageHeader` e `AppSection`, derivadas do padrão compacto atual, sem alterar o funcionamento da Home ou do Controle Diário.
- Reutilizar `shadow-bento`, `bento-dark`, `metric-water`, `metric-fasting` e tokens semânticos; qualquer novo acento entra primeiro em `index.css` e `tailwind.config.ts`.
- Reformular os componentes já separados de FoodScan, exercícios, receitas, compras, loja, objetivos, nutri-sells e Faça em Casa, preservando suas props e callbacks.
- Usar CSS e Framer Motion apenas para entrada de seções, troca de abas, listas e resposta ao toque, com suporte a movimento reduzido; não adicionar animação contínua decorativa.
- Manter `max-w-4xl mx-auto px-[13px]`, safe areas e espaço inferior para navegação; grades passam de uma coluna no celular para duas ou mais somente quando houver largura real.
- Garantir foco visível, nomes acessíveis, contraste, teclado e leitores de tela; nenhuma ação dependerá apenas de cor ou animação.

## Validação e entrega única

1. Implementar a base visual e depois todas as 19 páginas em grupos internos, sem entregas parciais para aprovação.
2. Conferir cada página no navegador com dados simulados em 320, 393, 820 e 1280 px, incluindo conteúdo longo, lista vazia, carregamento e erro quando existirem.
3. Exercitar as ações principais de cada página com stubs: selecionar, adicionar, editar, abrir detalhes, alternar abas, iniciar/finalizar e compartilhar, sem alterar conta ou registros reais.
4. Verificar overflow horizontal, cortes, sobreposição do menu inferior, foco, movimento reduzido e erros de console; corrigir também qualquer erro apontado pela verificação do projeto.
5. Revisar prints reais de todas as páginas em celular e uma amostra em iPad/desktop antes de apresentar o resultado completo de uma só vez.
6. Só considerar concluído com todas as páginas verificadas e o roadmap sem tarefas pendentes que possam ser finalizadas neste trabalho.
