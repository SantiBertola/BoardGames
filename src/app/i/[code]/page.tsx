import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CalendarX, UserPlus } from "lucide-react";
import { Avatar, TopBarFrame } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import { INVITATION_DAYS, getInvitation } from "@/modules/grupos";
import { getMyAvatarUrl } from "@/modules/identidad";
import { countMatchesForInvitation } from "@/modules/partidas";
import { APP_NAME } from "@/shared/app-info";
import { joinAction, signInFromInvitationAction } from "../actions";
import { JoinForm } from "./join-form";

export const metadata: Metadata = { title: "Invitación" };

// Todo depende del link y de la sesión, y puede terminar en una redirección
// (si ya sos miembro): la página se arma entera en cada visita, como `/`.
export const instant = false;

/**
 * Lo que ve quien abre un link de invitación (HU-06, docs/bocetos/sprint-03-invitaciones.html):
 * - sin sesión, la tarjeta de la invitación (2A) con "Crear mi cuenta" y "Ya tengo cuenta";
 * - con sesión, "¿Sos alguno de estos jugadores?" (3C) y la bienvenida "¡Hola,
 *   Fede!" (docs/bocetos/sprint-03-bienvenida.md), o directo la bienvenida si el
 *   grupo no tiene invitados;
 * - si venció, "Esta invitación venció";
 * - si ya es miembro, directo al grupo.
 * Va sin las barras del grupo: todavía no está adentro.
 */
export default async function InvitationPage({ params }: PageProps<"/i/[code]">) {
  const { code } = await params;
  const invitation = await getInvitation(code);
  if (invitation.status === "not-found") notFound();
  if (invitation.status === "member") redirect(`/grupos/${invitation.groupId}`);

  return (
    <div className="flex flex-1 flex-col">
      <TopBarFrame>
        <p className="flex min-h-12 flex-1 items-center justify-center text-2xl">
          <Wordmark />
          <span className="sr-only">{APP_NAME}</span>
        </p>
      </TopBarFrame>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-5">
        {invitation.status === "expired" ? <Expired /> : <OpenInvitation invitation={invitation} />}
      </main>
    </div>
  );
}

type Open = Extract<Awaited<ReturnType<typeof getInvitation>>, { status: "open" }>;

async function OpenInvitation({ invitation }: { invitation: Open }) {
  const counts = await countMatchesForInvitation(invitation.groupId);

  if (invitation.signedIn) {
    const avatarUrl = await getMyAvatarUrl();
    const guests = invitation.players
      .filter((player) => player.isGuest)
      .map((player) => ({
        ...player,
        record: counts.byPlayer[player.id] ?? { matches: 0, wins: 0, lastGame: null },
      }));
    return (
      <JoinForm
        groupName={invitation.groupName}
        guests={guests}
        suggestedName={invitation.userName ?? ""}
        avatarUrl={avatarUrl}
        action={joinAction.bind(null, invitation.code)}
      />
    );
  }

  const players = invitation.players.length;
  return (
    <>
      {/* La tarjeta de la invitación (boceto 2A). */}
      <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <div className="flex justify-center pl-2" aria-hidden>
          {/* Primero los que tienen cuenta (en azul), después los invitados. */}
          {[...invitation.players]
            .sort((a, b) => Number(a.isGuest) - Number(b.isGuest))
            .slice(0, 6)
            .map((player) => (
              <Avatar
                key={player.id}
                name={player.name}
                tone={player.isGuest ? "soft" : "primary"}
                className="-ml-2 ring-3 ring-background"
              />
            ))}
        </div>
        <p className="text-muted-foreground">{invitation.invitedBy} te invitó a</p>
        <h1 className="-mt-2 text-3xl font-bold">{invitation.groupName}</h1>
        <p className="text-muted-foreground">
          {players === 1 ? "1 jugador" : `${players} jugadores`} ·{" "}
          {counts.total === 1 ? "1 partida" : `${counts.total} partidas`}
        </p>
      </section>
      <div className="flex flex-col gap-3">
        <form action={signInFromInvitationAction.bind(null, invitation.code, "/registrarme")}>
          <Button type="submit" className="h-12 w-full gap-2 text-base">
            <UserPlus aria-hidden className="size-5" />
            Crear mi cuenta
          </Button>
        </form>
        <form action={signInFromInvitationAction.bind(null, invitation.code, "/ingresar")}>
          <Button
            type="submit"
            variant="outline"
            className="h-12 w-full border-primary/25 bg-card text-base"
          >
            Ya tengo cuenta
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          Después de entrar, volvés acá para unirte.
        </p>
      </div>
    </>
  );
}

/** El link venció (boceto 4). */
function Expired() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <span className="flex size-21 items-center justify-center rounded-full bg-secondary text-primary">
        <CalendarX aria-hidden className="size-10" />
      </span>
      <h1 className="text-2xl font-bold">Esta invitación venció</h1>
      <p className="text-muted-foreground">
        Los links duran {INVITATION_DAYS} días. Pedile a quien te invitó que te mande uno nuevo.
      </p>
    </section>
  );
}
