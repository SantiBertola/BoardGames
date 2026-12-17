/**
 * Sin conexión, un botón que guarda algo (una acción del servidor) falla con un
 * TypeError de fetch ("Failed to fetch" en Chrome, "Load failed" en Safari). Si
 * nadie lo atrapa, Next reemplaza toda la pantalla por su error en inglés y queda
 * trabada aunque vuelva la red (lo vimos en la prueba de usuario del 2026-12-17).
 *
 * `withConnectionError` envuelve la acción: si falla la conexión, devuelve el
 * estado de error que le pasás (o lo arma con los mismos datos, para no borrar lo
 * que se escribió), y el formulario lo muestra donde ya muestra sus errores. Cualquier otro error (también el "redirect" con el que Next cambia de
 * pantalla después de guardar) sigue de largo.
 */
export const CONNECTION_ERROR = "No hay conexión. Probá de nuevo.";

export function isConnectionError(error: unknown): boolean {
  return (
    error instanceof TypeError && /fetch|network|load failed|conexi/i.test(String(error.message))
  );
}

export function withConnectionError<S, A extends unknown[]>(
  action: (...args: A) => Promise<S>,
  offlineState: S | ((...args: A) => S),
): (...args: A) => Promise<S> {
  return async (...args: A) => {
    try {
      return await action(...args);
    } catch (error) {
      if (!isConnectionError(error)) throw error;
      return typeof offlineState === "function"
        ? (offlineState as (...args: A) => S)(...args)
        : offlineState;
    }
  };
}
