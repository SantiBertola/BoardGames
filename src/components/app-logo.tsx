import Image from "next/image";

/** El ícono de CasiGano: el dado con la corona que se resbala (docs/identidad-visual.md). */
export function AppLogo({ size, className }: { size: number; className?: string }) {
  return (
    <Image
      src="/brand/casigano-icon.svg"
      alt=""
      width={size}
      height={size}
      priority
      className={className}
    />
  );
}
