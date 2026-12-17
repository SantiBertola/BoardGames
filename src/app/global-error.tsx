"use client";

/**
 * Último recurso: si falla hasta el marco de la app, Next muestra esto en lugar de
 * su pantalla en inglés. No tiene los estilos de la app (los trae el marco que
 * falló), así que va con estilos propios y simples.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          padding: 24,
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f8f9fc",
          color: "#25375e",
        }}
      >
        <title>CasiGano</title>
        <h1 style={{ fontSize: 24, margin: 0 }}>Algo salió mal</h1>
        <p style={{ margin: 0, color: "#5b6478" }}>
          Puede ser la conexión. Fijate que tengas internet y probá de nuevo.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            height: 48,
            padding: "0 24px",
            border: 0,
            borderRadius: 12,
            background: "#25375e",
            color: "white",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          Reintentar
        </button>
      </body>
    </html>
  );
}
