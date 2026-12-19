/** Objetos de vidro do cartão de título: cada nome é um arquivo em public/icones. */
export type PageIconName =
  | "alimentos"
  | "avaliacao-fisica"
  | "conquistas"
  | "controle-diario"
  | "faca-em-casa"
  | "financas"
  | "fittracker"
  | "foodscan"
  | "graficos"
  | "health"
  | "hidratacao"
  | "jejum"
  | "lista-compras"
  | "loja"
  | "masterchefit"
  | "maternidade"
  | "mensagens"
  | "musicas"
  | "nutricionista-que-vende"
  | "nutricoach"
  | "objetivos"
  | "provador"
  | "quiz"
  | "receitas"
  | "registrar-refeicao"
  | "servinutri"
  | "sobre"
  | "sono"
  | "to-aqui"
  | "treinos"
  | "widget-ios";

/** A margem negativa deixa a imagem maior que o antigo círculo sem aumentar o cartão. */
export const PageIcon = ({ name }: { name: PageIconName }) => (
  <img
    src={`/icones/${name}.webp`}
    alt=""
    width={48}
    height={48}
    className="-my-1.5 size-12 shrink-0 object-contain"
  />
);
