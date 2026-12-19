import type { PageIconName } from "@/components/PageIcon";
import { cn } from "@/lib/utils";

/** Objetos de vidro usados dentro das páginas: cada nome é um arquivo em public/icones. */
export type GlassIconName =
  | PageIconName
  | "balada"
  | "broto"
  | "cadeira"
  | "carne"
  | "cerveja"
  | "chama"
  | "chimarrao"
  | "coco"
  | "congelados"
  | "coqueteleira"
  | "festa"
  | "higiene"
  | "lata"
  | "leite"
  | "limpeza"
  | "macarrao"
  | "medalha"
  | "pao"
  | "suco"
  | "vinho"
  | "xicara";

/** Abaixo de 28px (size-7) os detalhes somem: nesse caso use um ícone do lucide. */
export const GlassIcon = ({ name, className }: { name: GlassIconName; className?: string }) => (
  <img
    src={`/icones/${name}.webp`}
    alt=""
    width={48}
    height={48}
    draggable={false}
    className={cn("size-8 shrink-0 object-contain", className)}
  />
);

/** As medalhas guardam um emoji no banco; aqui ele vira o objeto de vidro correspondente. */
const BADGE_ICONS: Record<string, GlassIconName> = {
  "🔥": "chama",
  "🏆": "conquistas",
  "🍽": "registrar-refeicao",
  "🎯": "objetivos",
  "🧠": "quiz",
  "🌱": "broto",
};

export const badgeIcon = (emoji?: string | null): GlassIconName =>
  BADGE_ICONS[(emoji ?? "").replace(/\uFE0F/g, "").trim()] ?? "medalha";
