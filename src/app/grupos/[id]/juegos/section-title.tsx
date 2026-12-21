/**
 * El título de cada parte de Juegos: ícono, nombre y cuántos hay (y, a la
 * derecha, "Ordenar", "Listo" o el logo de BGG). Sin estado: lo usan la página
 * y el mosaico del grupo, que se arma en el navegador.
 */
export function SectionTitle({
  id,
  icon,
  title,
  count,
  end,
}: {
  id: string;
  icon?: React.ReactNode;
  title: string;
  count?: number;
  end?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-8 items-center gap-2">
      {icon}
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      {count !== undefined && count > 0 && (
        <span className="rounded-full bg-secondary px-2 text-sm font-semibold text-primary">
          {count}
        </span>
      )}
      {end && <span className="ml-auto">{end}</span>}
    </div>
  );
}
