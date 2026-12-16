import { CATEGORY_DESCRIPTIONS } from "@/modules/catalogo";
import type { FormMode } from "./new-match-form";

/**
 * Los modos para elegir al armar, cortos para que entren en la píldora (los mismos
 * del filtro de Juegos). Los usan "Nueva partida" y "Partida ya jugada".
 */
export const MODES: FormMode[] = [
  { value: "COMPETITIVE", label: "Competitivo", description: CATEGORY_DESCRIPTIONS.COMPETITIVE },
  { value: "TEAMS", label: "Equipos", description: CATEGORY_DESCRIPTIONS.TEAMS },
  { value: "COOPERATIVE", label: "Cooperativo", description: CATEGORY_DESCRIPTIONS.COOPERATIVE },
];
