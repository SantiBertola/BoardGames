import { Trash2 } from "lucide-react";
import type { MatchFormState } from "./actions";
import { UndoToast } from "../undo-toast";

/**
 * "Borraste la partida de Catan · Deshacer" (HU-22, boceto "Después de borrar · A"):
 * aparece al volver a Partidas después de borrar. "Deshacer" recupera la partida.
 */
export function DeletedToast({
  gameName,
  restoreAction,
}: {
  gameName: string;
  restoreAction: () => Promise<MatchFormState>;
}) {
  return (
    <UndoToast
      message={`Borraste la partida de ${gameName}`}
      icon={<Trash2 aria-hidden className="size-4.5 flex-none" />}
      undoAction={restoreAction}
    />
  );
}
