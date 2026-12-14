"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import type { GameCategory } from "@/modules/catalogo";
import { cn } from "@/lib/utils";
import type { ChangeCategoryState } from "../actions";

/**
 * La categoría del juego, en su ficha (HU-12): las tres opciones a la vista y la
 * elegida marcada. Tocar otra la guarda al instante (no hay botón "Guardar").
 * Cada opción es un botón del mismo formulario que manda su valor. Los textos
 * llegan desde la página: un componente de cliente no importa el módulo.
 */
export function CategoryPicker({
  options,
  current,
  action,
}: {
  options: { value: GameCategory; label: string; description: string }[];
  current: GameCategory;
  action: (state: ChangeCategoryState, formData: FormData) => Promise<ChangeCategoryState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div role="group" aria-label="Categoría" className="flex flex-col gap-2">
        {options.map(({ value: category, label, description }) => {
          const selected = category === current;
          return (
            <button
              key={category}
              type="submit"
              name="category"
              value={category}
              aria-pressed={selected}
              disabled={pending}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-xl border bg-card px-3 py-2 text-left transition-colors disabled:opacity-60",
                selected ? "border-primary ring-1 ring-primary" : "border-border",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-5 flex-none items-center justify-center rounded-full border",
                  selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
                )}
              >
                {selected && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="flex flex-col">
                <span className="font-semibold">{label}</span>
                <span className="text-sm text-muted-foreground">{description}</span>
              </span>
            </button>
          );
        })}
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
