import type { GlassIconName } from "@/components/GlassIcon";

export interface ShoppingCategory {
  key: string;
  label: string;
  /** Só para o texto compartilhado; na tela usa-se `icon`. */
  emoji: string;
  icon: GlassIconName;
  order: number;
}

export const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  { key: "hortifruti", label: "Hortifrúti", emoji: "🥦", icon: "alimentos", order: 1 },
  { key: "carnes", label: "Carnes e Aves", emoji: "🥩", icon: "carne", order: 2 },
  { key: "laticinios", label: "Laticínios e Ovos", emoji: "🥛", icon: "leite", order: 3 },
  { key: "padaria", label: "Padaria", emoji: "🥖", icon: "pao", order: 4 },
  { key: "mercearia", label: "Mercearia", emoji: "🍝", icon: "macarrao", order: 5 },
  { key: "congelados", label: "Congelados", emoji: "🧊", icon: "congelados", order: 6 },
  { key: "bebidas", label: "Bebidas", emoji: "🥤", icon: "lata", order: 7 },
  { key: "limpeza", label: "Limpeza", emoji: "🧽", icon: "limpeza", order: 8 },
  { key: "higiene", label: "Higiene", emoji: "🧴", icon: "higiene", order: 9 },
  { key: "outros", label: "Outros", emoji: "🛒", icon: "lista-compras", order: 99 },
];

export const SHOPPING_UNITS = [
  { key: "un", label: "un" },
  { key: "kg", label: "kg" },
  { key: "g", label: "g" },
  { key: "L", label: "L" },
  { key: "ml", label: "ml" },
  { key: "pct", label: "pct" },
  { key: "dz", label: "dz" },
  { key: "cx", label: "cx" },
];

export const getCategoryByKey = (key: string): ShoppingCategory =>
  SHOPPING_CATEGORIES.find((c) => c.key === key) ??
  SHOPPING_CATEGORIES[SHOPPING_CATEGORIES.length - 1];
