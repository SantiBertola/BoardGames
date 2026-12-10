import { APP_NAME, APP_TAGLINE } from "@/shared/app-info";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <main className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <span className="text-6xl" aria-hidden="true">
          🎲
        </span>
        <h1 className="text-4xl font-bold tracking-tight">{APP_NAME}</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">{APP_TAGLINE}</p>
        <p className="rounded-full bg-amber-100 px-4 py-1 text-sm font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
          En construcción · Sprint 0
        </p>
      </main>
      <footer className="mt-16 text-xs text-zinc-500">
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
    </div>
  );
}
