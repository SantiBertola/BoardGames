import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { cn } from "@/lib/utils";
import {
  MIN_MATCHES_FOR_BEST_GAME,
  type PlayerProfile,
  type ProfileGame,
  formatAverage,
  getPlayerProfile,
} from "@/modules/estadisticas";
import { GameThumbnail } from "./juegos/game-ui";
import { joinNames } from "./partidas/match-result";

/**
 * El perfil de un jugador (HU-28, boceto A de docs/bocetos/sprint-03-perfil.md,
 * elegido por Santi el 2026-12-19): arriba el nombre y su lugar en la tabla,
 * cuatro números grandes (los mismos de la Tabla) y dos tarjetas: el juego
 * favorito y el mejor juego, en dorado.
 *
 * Se abre desde la Tabla (`tabla/[playerId]`) y desde Grupo
 * (`integrantes/[playerId]`, pedido por Santi el 2026-12-19): son dos direcciones
 * para que la barra de abajo marque de dónde venís y "volver" lleve ahí.
 */
export async function PlayerProfilePage({
  groupId,
  playerId,
  back,
}: {
  groupId: string;
  playerId: string;
  back: { href: string; label: string };
}) {
  const profile = await getPlayerProfile(groupId, playerId);
  if (!profile) notFound();
  const { name, isGuest, position } = profile;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={back.href}
        className="-mt-2 -ml-2 flex min-h-10 items-center gap-0.5 self-start pr-3 text-sm font-semibold text-primary"
      >
        <ChevronLeft aria-hidden className="size-5" />
        {back.label}
      </Link>

      <header className="flex items-center gap-3">
        <Avatar
          name={name}
          tone={isGuest ? "soft" : "primary"}
          playerId={playerId}
          className="size-15 text-2xl"
        />
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-3xl font-bold">{name}</h2>
          <p className="text-sm font-bold text-primary">
            {position ? (
              `${position}.º en la tabla`
            ) : (
              <span className="font-normal text-muted-foreground">
                Todavía no jugó ninguna partida
              </span>
            )}
          </p>
        </div>
      </header>

      <ProfileNumbers profile={profile} />
    </div>
  );
}

/**
 * Los números del perfil y las dos tarjetas (el favorito y el mejor juego). Los
 * usan el perfil (desde la Tabla y desde Grupo) y "Vos", al tocar tu inicial.
 * Sin partidas no muestra nada. En "Vos" (`you`) habla de vos: "Lo jugaste".
 */
export function ProfileNumbers({
  profile,
  you = false,
}: {
  profile: Pick<PlayerProfile, "played" | "wins" | "points" | "favorite" | "best">;
  you?: boolean;
}) {
  const { played, wins, points, favorite, best } = profile;
  if (played === 0) return null;
  return (
    <>
      <dl className="grid grid-cols-2 gap-2">
        <Stat value={played} label={played === 1 ? "Partida" : "Partidas"} />
        <Stat value={wins} label={wins === 1 ? "Victoria" : "Victorias"} />
        <Stat value={`${Math.round((100 * wins) / played)} %`} label="De victorias" />
        <Stat value={points} label={points === 1 ? "Punto" : "Puntos"} />
      </dl>

      {favorite && (
        <GameCard
          title="Juego favorito"
          game={favorite}
          detail={[
            `${you ? "Lo jugaste" : "Lo jugó"} ${favorite.matches === 1 ? "1 vez" : `${favorite.matches} veces`}`,
            favorite.tiedWith.length > 0 && `empatado con ${joinNames(favorite.tiedWith)}`,
          ]}
        />
      )}
      {best ? (
        <GameCard
          title="Mejor juego"
          game={best}
          gold
          detail={[
            `${formatAverage(best.average)} ${best.average === 1 ? "pt" : "pts"} por partida`,
            `${you ? "ganaste" : "ganó"} ${best.wins} de ${best.matches}`,
          ]}
        />
      ) : (
        <section
          aria-label="Mejor juego"
          className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5"
        >
          <span aria-hidden className="size-12 flex-none rounded-lg bg-secondary" />
          <div className="flex min-w-0 flex-col">
            <h3 className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
              Mejor juego
            </h3>
            <p className="font-heading text-lg font-bold text-muted-foreground">Todavía no</p>
            <p className="text-xs text-muted-foreground">
              Cuenta desde {MIN_MATCHES_FOR_BEST_GAME} partidas del mismo juego.
            </p>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col-reverse rounded-2xl border border-border bg-card px-3 py-2">
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="font-heading text-3xl font-bold text-primary">{value}</dd>
    </div>
  );
}

function GameCard({
  title,
  game,
  detail,
  gold = false,
}: {
  title: string;
  game: ProfileGame;
  detail: (string | false)[];
  gold?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-card px-3 py-2.5",
        gold ? "border-2 border-gold" : "border border-border",
      )}
    >
      <GameThumbnail name={game.name} url={game.thumbnailUrl} />
      <div className="flex min-w-0 flex-col">
        <h3 className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
          {title}
        </h3>
        <p className="truncate font-heading text-lg font-bold">{game.name}</p>
        <p className="text-xs text-muted-foreground">{detail.filter(Boolean).join(" · ")}</p>
      </div>
    </section>
  );
}
