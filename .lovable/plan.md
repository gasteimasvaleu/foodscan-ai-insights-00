# Modernização compacta das páginas do Perfil

## Objetivo
Levar às telas acessadas pelo Perfil a mesma linguagem aprovada para a Home, o Controle Diário e as demais páginas: fundo claro, cartões brancos compactos, títulos pequenos, listas com divisores, um único destaque visual por página e movimentos discretos.

## Escopo

### 1. Perfil — `/profile`
- Adicionar o cabeçalho compacto compartilhado e reduzir a área de capa, avatar e métricas pessoais.
- Reorganizar sequência, conquistas e tempo de conta em uma única linha de estatísticas, sem caixas rosas internas.
- Compactar o estado da assinatura Pro e o convite à assinatura, preservando o destino `/assinar`.
- Transformar Ficha de Treino, Avaliação Física, Minhas Dietas e Widget iOS em linhas de navegação uniformes, com ícone pequeno, texto e seta.
- Reformular Lembretes, preferências de WhatsApp, Metas Atuais e Configurações como seções claras e compactas.
- Manter edição de perfil, upload de avatar/capa, preferências, saída e exclusão de conta com suas regras atuais; exclusão continua protegida por confirmação.

### 2. Ficha de Treino — `/profile/workout`
- Substituir o cabeçalho antigo e o botão Voltar em largura total pelo cabeçalho compartilhado com ação de retorno.
- Compactar o seletor de dias, o resumo do treino e a ação de adicionar exercício.
- Exibir exercícios em linhas com divisores, séries/repetições em texto secundário e dicas discretas, sem múltiplos blocos aninhados.
- Ajustar o modal de exercício ao novo padrão sem trocar catálogo, seletores ou salvamento.

### 3. Avaliação Física — `/profile/assessment`
- Usar cabeçalho compartilhado e ação principal compacta para Nova Avaliação.
- Reorganizar o histórico em cartões menores, com data, variação de peso, medidas principais e ações de editar/excluir alinhadas.
- Compactar o formulário, uploads de fotos e observações; manter validações, cálculos de variação e armazenamento inalterados.

### 4. Minhas Dietas — `/profile/diets`
- Aplicar cabeçalho compartilhado, seletor de dias compacto e seções uniformes por tipo de refeição.
- Mostrar alimentos, porções, calorias e totais em listas com divisores e ação de excluir discreta.
- Reduzir o modal de alimento, preservando campos obrigatórios e persistência.

### 5. Configurações do WhatsApp — `/whatsapp-settings`
- Aplicar cabeçalho compartilhado e reorganizar conexão, preferências, instruções e comandos em seções compactas.
- Usar linhas com divisores para comandos e preferências, evitando etiquetas e blocos grandes.
- Preservar normalização do telefone, conexão, preferências e textos funcionais.

### 6. Widget iOS — `/widget-guide`
- Aplicar cabeçalho compartilhado e transformar as instruções em uma sequência numerada compacta.
- Reunir a prévia de calorias, macros e hidratação em uma única seção, sem cartões dentro de cartões.
- Manter o acesso condicional exclusivo de iOS.

## Componentes compartilhados
- Reutilizar `AppPageHeader`, `AppSection` e os tokens visuais já criados.
- Ajustar `ProfileHeaderCard` de forma que sua utilização no carrinho do Mercado Fácil não sofra alteração visual ou funcional.
- Modernizar os modais de perfil, lembretes, exercício, avaliação e alimento com campos de pelo menos 16 px, altura máxima segura e botões consistentes.
- Não introduzir seletores baseados em Drawer dentro de Dialogs.

## O que não muda
- Rotas, dados, consultas, mutations, uploads, cálculos, assinatura, permissões, autenticação e integrações.
- Paywall, carrinho do Mercado Fácil e demais páginas fora deste escopo.
- Estrutura do banco de dados e configurações nativas.

## Validação
- Verificar as seis rotas em 320, 393, 820 e 1280 px, sem rolagem lateral, cortes ou sobreposição da navegação.
- Exercitar com dados simulados: edição de perfil, navegação, lembretes, dias da semana, exercício, avaliação, dieta e preferências de WhatsApp.
- Validar estados vazio/carregando, modais, cancelamento da exclusão de conta e movimento reduzido.
- Conferir que o cabeçalho compartilhado não alterou o carrinho do Mercado Fácil.
- Revisar console e build, registrar as tarefas no roadmap, gerar prints reais e commitar a entrega.
