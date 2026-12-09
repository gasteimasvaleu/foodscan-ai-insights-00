# Centralizar o Gráfico de Progresso

O gráfico fica mais para a direita porque reserva uma faixa larga à esquerda para os números (0 a 3400). Essa faixa é mais larga do que os números precisam. Do lado direito, a data "07/12" encosta na borda.

## O que muda
- A faixa dos números da esquerda fica mais estreita, só o tamanho que eles ocupam.
- Entra uma pequena folga no lado direito para a última data não encostar.
- O espaço interno do card diminui um pouco nas laterais, e o gráfico fica centralizado e mais largo.
- Os dados, as cores e as linhas de meta continuam iguais.
- Pode ir por Live Update.

## Detalhes técnicos
- Em `src/pages/ChartsProgress.tsx` (linha ~478): `<YAxis width={40} />`, `<AreaChart margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>` e `CardContent className="px-3"`.
