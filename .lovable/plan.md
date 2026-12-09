# Centralizar os outros dois gráficos

Faço o mesmo ajuste do Gráfico de Progresso em mais dois gráficos da página Gráficos e Progresso:

1. **Evolução Física**, o gráfico de linhas com as datas 22/04 e 13/05.
2. **O gráfico de barras do balanço de calorias**, o outro gráfico da página.

Nos dois, a faixa dos números da esquerda fica mais estreita, entra uma folga do lado direito e o card ganha menos espaço nas laterais. Assim os gráficos ficam centralizados. Os dados e as cores não mudam. Pode ir por Live Update.

## Detalhes técnicos
- `src/components/PhysicalEvolutionChart.tsx` (linha 81): `CardContent className="px-3"`, `LineChart margin={{ top: 8, right: 16, left: 0, bottom: 0 }}`, `YAxis width={40}`.
- `src/pages/ChartsProgress.tsx` (linha 349): mesmo ajuste no `BarChart` do balanço calórico.
