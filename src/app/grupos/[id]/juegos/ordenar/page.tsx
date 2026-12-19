import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { listGroupGames } from "@/modules/catalogo";
import { getMyGroup } from "@/modules/grupos";
import { reorderGamesAction } from "../actions";
import { GameThumbnail } from "../game-ui";
import { OrderGamesForm } from "./order-games-form";

export const metadata: Metadata = { title: "Ordenar los juegos" };

/**
 * "Ordenar los juegos" (HU-34, bocetos `sprint-03-juegos-del-grupo`, opción A):
 * la lista del grupo con rayitas para arrastrar, como en "¿Quién arranca?", y el
 * − rojo para sacar un juego. "Listo" guarda; "Cancelar" vuelve sin tocar nada.
 * Sin la barra de abajo. Lo puede usar cualquiera del grupo.
 */
export default function OrderGamesPage({ params }: PageProps<"/grupos/[id]/juegos/ordenar">) {
  return (
    <Suspense fallback={null}>
      <OrderGames params={params} />
    </Suspense>
  );
}

async function OrderGames({ params }: Pick<PageProps<"/grupos/[id]/juegos/ordenar">, "params">) {
  const { id } = await params;
  if (!(await getMyGroup(id))) notFound();
  const games = await listGroupGames(id);

  return (
    <OrderGamesForm
      // Next guarda el estado de las pantallas visitadas: con esta `key`, si la
      // lista cambió, el formulario arranca de nuevo con lo guardado.
      key={games.map((game) => game.id).join()}
      games={games.map((game) => ({
        id: game.id,
        name: game.name,
        thumbnail: (
          <GameThumbnail
            name={game.name}
            url={game.thumbnailUrl ?? game.imageUrl}
            className="size-10"
          />
        ),
      }))}
      cancelHref={`/grupos/${id}/juegos`}
      action={reorderGamesAction.bind(null, id)}
    />
  );
}
