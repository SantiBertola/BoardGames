import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppLogo } from "@/components/app-logo";
import { AccountLink, TopBarFrame } from "@/components/top-bar";
import { buttonVariants } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import {
  LAST_GROUP_COOKIE,
  PENDING_INVITATION_COOKIE,
  isInvitationCode,
  listMyGroups,
  pickGroupToOpen,
} from "@/modules/grupos";
import { type CurrentUser, getCurrentUser, needsWelcome } from "@/modules/identidad";
import { APP_NAME, APP_PITCH, APP_TAGLINE } from "@/shared/app-info";

/**
 * Qué pasa al abrir la app (HU-30, boceto 1a). No hay un "inicio" general con la
 * sesión iniciada: CasiGano te lleva directo a tu grupo.
 * - Sin sesión: la bienvenida (Ingresar / Crear cuenta).
 * - Con sesión y sin grupos: "Armá tu grupo de juego" (1b).
 * - Con sesión y con grupos: al último grupo que usaste (guardado en una cookie);
 *   si ya no sos miembro, al primero de tu lista.
 * - Con sesión y una invitación pendiente (HU-06): de vuelta al link, para
 *   terminar de unirse. Es lo que pasa al crear la cuenta o ingresar desde una invitación.
 * - Con sesión, la primera vez: a "¡Hola!" (`/bienvenida`), a elegir su nombre y su
 *   foto (pedido de Santi el 2026-12-22). Con una invitación no: su bienvenida es la
 *   del grupo.
 *
 * Todo depende de la sesión y no hay nada fijo que mostrar mientras tanto, así
 * que la página no usa Suspense: el servidor decide antes de mandar nada y, si
 * tenés grupos, responde con una redirección de verdad (HTTP 307). Así no se ve
 * ningún paso intermedio, y anda aunque el JavaScript todavía no haya cargado.
 */
// Con Cache Components, Next espera que cada página tenga una parte fija que
// se muestra al instante. Esta no la tiene: `instant = false` le avisa que la
// página se arma entera en cada visita (docs de Next: "Allow blocking route").
export const instant = false;

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return <Welcome />;

  const cookieStore = await cookies();
  const pendingInvitation = cookieStore.get(PENDING_INVITATION_COOKIE)?.value;
  if (isInvitationCode(pendingInvitation)) redirect(`/i/${pendingInvitation}`);
  if (await needsWelcome()) redirect("/bienvenida");

  const groups = await listMyGroups();
  const lastGroupId = cookieStore.get(LAST_GROUP_COOKIE)?.value;
  const groupId = pickGroupToOpen(groups, lastGroupId);
  if (groupId) redirect(`/grupos/${groupId}`);

  return <NoGroupYet user={user} />;
}

/** Sin sesión: la bienvenida de siempre. */
function Welcome() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <main className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <AppLogo size={104} className="rounded-[22%] shadow-lg shadow-primary/25" />
        <h1 className="text-5xl">
          <Wordmark />
          <span className="sr-only">{APP_NAME}</span>
        </h1>
        <p className="font-heading text-lg font-medium text-muted-foreground italic">
          {APP_TAGLINE}
        </p>
        <p className="max-w-xs text-balance">{APP_PITCH}</p>
        <div className="flex w-full flex-col gap-3">
          <Link
            href="/ingresar"
            className={buttonVariants({ size: "lg", className: "h-12 text-base" })}
          >
            Ingresar
          </Link>
          <Link
            href="/registrarme"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "h-12 border-primary/25 bg-card text-base",
            })}
          >
            Crear cuenta
          </Link>
        </div>
      </main>
      <BggCredit />
    </div>
  );
}

/** Sin grupo todavía (HU-04, boceto 1b): con la barra de arriba, para llegar a tu cuenta. */
function NoGroupYet({ user }: { user: CurrentUser }) {
  return (
    <div className="flex flex-1 flex-col">
      <TopBarFrame>
        <p className="flex min-h-12 flex-1 items-center px-1.5 text-2xl">
          <Wordmark />
          <span className="sr-only">{APP_NAME}</span>
        </p>
        <AccountLink userName={user.name} />
      </TopBarFrame>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
        <h1 className="text-3xl font-bold">Armá tu grupo de juego</h1>
        <p className="text-muted-foreground">
          Creá un grupo y empezá a anotar las partidas con tus amigos.
        </p>
        <Link
          href="/grupos/nuevo"
          className={buttonVariants({ size: "lg", className: "h-12 w-full text-base" })}
        >
          Crear un grupo
        </Link>
        <p className="text-sm text-muted-foreground">
          ¿Tus amigos ya tienen un grupo? Pediles el link de invitación.
        </p>
      </main>
      <BggCredit />
    </div>
  );
}

/** Crédito de BGG (condición de uso de su API). */
function BggCredit() {
  return (
    <footer className="mt-16 mb-6 self-center text-xs text-muted-foreground">
      Datos de juegos:{" "}
      <a
        href="https://boardgamegeek.com"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Powered by BGG
      </a>
    </footer>
  );
}
