import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = React.ComponentProps<"input"> & {
  name: string;
  label: string;
  error?: string;
  /** Algo para poner al lado del input, en la misma fila (por ejemplo, un botón). */
  addon?: React.ReactNode;
};

/**
 * Un campo del formulario: etiqueta, input y el error debajo (si hay).
 *
 * El id sale de `useId` y no del `name`: Next deja en el DOM, ocultas, las
 * páginas que visitaste antes (Activity). Con un id fijo como "name", la
 * etiqueta de una página oculta terminaba apuntando al campo de la visible.
 */
export function FormField({ name, label, error, addon, ...inputProps }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const input = (
    <Input
      id={id}
      name={name}
      className="h-11 text-base"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      {...inputProps}
    />
  );
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {addon ? (
        <div className="flex items-center gap-2">
          {input}
          {addon}
        </div>
      ) : (
        input
      )}
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** Error general del formulario (no de un campo en particular). */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}
