# Nova Home em formato bento

## Etapa 1 — prévia visual antes de mexer no app
- Criar primeiro uma imagem estática da proposta da Home em um celular, usando o visual misto e conteúdo realista do We Diet.
- Mostrar na prévia os banners, o painel bento com Calorias, Hidratação, Jejum, Balanço, Passos e Avaliação Física, além do baralho de ações preservado.
- Entregar a imagem para avaliação sem alterar nenhum arquivo do app.
- Só iniciar a implementação depois que o usuário aprovar explicitamente o visual; se pedir ajustes, gerar uma nova prévia antes de mexer no app.

## Etapa 2 — implementação depois da aprovação da imagem

## Direção recomendada
Adotar o **visual misto**: manter o fundo claro #F7FAFB e o rosa #FD46A1 do We Diet, combinando cartões claros translúcidos com alguns cartões grafite. Azul continua na hidratação, violeta no jejum e rosa na avaliação física.

O resultado deve seguir a referência em profundidade, hierarquia e tamanhos variados, sem transformar o app inteiro em um painel escuro.

## Estrutura da Home

### 1. Sequência e banners
- Manter a sequência diária no topo, com acabamento mais compacto e integrado ao novo conjunto.
- No carrossel logado do `AuthCard`, manter somente os banners cadastrados em `homepage_banners`, com autoplay, gesto de deslizar e indicadores.
- Retirar desse carrossel as quatro métricas, que passam a ficar visíveis no painel bento.
- Não alterar o `AuthCard` de login e cadastro usado nas demais páginas.
- Manter ocultos os banners de Tô Aqui, prêmio do Quiz e Mercado Fácil, preservando o estado atual da revisão da Apple.

### 2. Painel “Seu dia”
Substituir a alternância das métricas por uma grade com informações simultâneas:

- **Calorias:** cartão principal grafite, ocupando a maior área, com anel rosa, calorias restantes/consumidas e barras de macronutrientes.
- **Hidratação:** cartão azul em destaque, com percentual, consumo/meta, gráfico semanal e botões rápidos de +200, +300 e +500 ml.
- **Jejum:** cartão violeta compacto, com anel de progresso, protocolo, tempo restante e ações de iniciar/encerrar.
- **Balanço calórico:** cartão largo com o gráfico dos últimos sete dias e o saldo semanal.
- **Passos:** cartão menor com anel de progresso e meta de 10.000 passos; manter o estado de conexão com Apple Health/Health Connect.
- **Avaliação física:** cartão rosa com peso, variação, gordura corporal e IMC. Quando não houver avaliação, aproveitar o estado vazio já existente para convidar ao primeiro registro.
- **Desafio 14 Dias e Conquistas:** manter como cartões visuais menores, alinhados à mesma grade e sem competir com as métricas principais.

No celular, usar duas colunas e permitir que os cartões principais ocupem a largura inteira. No iPad e desktop, usar uma grade mais ampla, com Calorias e Hidratação como destaques e os demais cartões distribuídos sem espaços vazios.

### 3. Baralho de ações
- Manter intacto o baralho com Escanear Comida, Registrar Exercício e WhatsApp, incluindo sobreposição, animações, bloqueios Pro e navegação.
- Conservar a Home atual como referência para restauração quando o usuário pedir “ajuste a home para como estava antes da aprovação”; registrar depois como essa restauração deve conviver com o novo layout.

## Acabamento visual
- Criar variações bento com cantos `rounded-3xl`, bordas finas translúcidas, sombras suaves, brilhos aurora discretos e blocos internos de vidro.
- Usar grafite apenas nos cartões que precisam de contraste; não escurecer o fundo geral nem os menus.
- Manter títulos com `text-base`, peso normal e sem ícones decorativos. Números e valores podem ter maior destaque.
- Aplicar entrada escalonada curta, contagem animada e transições dos gráficos, respeitando `prefers-reduced-motion`.
- Evitar textos cortados, números encostando nas bordas e botões fora dos cartões em telas estreitas ou com fonte ampliada.
- Não adicionar métricas novas nem consultas de IA nesta etapa; o ganho vem de reunir os dados que hoje ficam escondidos no carrossel.

## Interações preservadas
- Todos os cartões continuam levando às mesmas páginas.
- Adicionar água, iniciar/encerrar jejum e registrar peso continuam funcionando sem abrir outra tela.
- Manter os mesmos cálculos, consultas, permissões Pro e regras de negócio.
- Não alterar banco de dados, autenticação, assinatura, rotas, configuração nativa ou o menu inferior.

## Detalhes técnicos
- Criar `src/components/home/BentoCard.tsx` para o acabamento comum e `src/components/home/HomeBentoGrid.tsx` para a organização responsiva.
- Adaptar os componentes de métricas existentes com propriedades de apresentação (`tone`, `density` e `className`), reutilizando seus dados e ações sem duplicar consultas.
- Separar no `AuthCard` o carrossel de banners do painel logado; mover a renderização das métricas para `HomeBentoGrid` em `src/pages/Index.tsx`.
- Reaproveitar o conteúdo de `HeroDeckRow`, `TertiaryDeckRow` e `MiniBalanceCard` dentro da nova grade, removendo os antigos agrupadores somente depois de validar que não ficaram usos pendentes.
- Adicionar tokens semânticos para superfícies grafite, vidro, bordas, brilhos e sombras em `src/index.css` e `tailwind.config.ts`, mantendo as cores atuais da marca.
- Ajustar `MetricShell.tsx` para suportar temas claro, colorido e grafite sem impor altura de slide aos novos cartões.

## Validação
- Conferir a Home com dados completos, metas ausentes, jejum parado/ativo, ausência de avaliação física e saúde não conectada.
- Testar as ações rápidas de água, jejum e peso, além da navegação de cada cartão.
- Verificar visualmente em 320 px, 360 px, 393 px, iPad Air 11 polegadas e desktop de 1280 px, inclusive com fonte ampliada.
- Confirmar que o carrossel de banners, o baralho de ações, a sequência diária e os bloqueios Pro continuam funcionando.
- Como a mudança é somente de interface, a distribuição poderá ser feita por Live Update, sem novo build nativo.
