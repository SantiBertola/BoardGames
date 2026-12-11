// Genera los íconos de CasiGano a partir del dibujo maestro (docs/identidad-visual.md).
// Uso: node scripts/generate-icons.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const BG = "#25375E"; // Azul pizarra
const DIE = "#FFFFFF";

// Dado con la corona dorada que se resbala ("casi gano"). Coordenadas en un lienzo de 100×100.
const PIPS = [
  [0.27, 0.27],
  [0.73, 0.27],
  [0.5, 0.5],
  [0.27, 0.73],
  [0.73, 0.73],
]
  .map(([px, py]) => `<circle cx="${20 + px * 50}" cy="${34 + py * 50}" r="4.3" fill="${BG}"/>`)
  .join("");

const ART = `
  <g transform="rotate(-10 45 59)">
    <rect x="20" y="34" width="50" height="50" rx="10" fill="${DIE}"/>${PIPS}
  </g>
  <g transform="translate(57 10) rotate(24)">
    <path d="M0 22 L-2 5 L8 12 L15 0 L22 12 L32 5 L30 22 Z" fill="#FFD60A"/>
    <path d="M15 0 L22 12 L32 5 L30 22 L15 22 Z" fill="#F5B800"/>
    <rect x="0" y="21" width="30" height="6.5" rx="2" fill="#FFC300"/>
    <rect x="2" y="22.3" width="12" height="1.8" rx="0.9" fill="#FFF3B0"/>
    <path d="M2 18 L1 9 L5 12 Z" fill="#FFF3B0" opacity="0.9"/>
    <circle cx="15" cy="0" r="2.8" fill="#FFFFFF"/>
    <circle cx="-2" cy="5" r="2" fill="#FFFFFF"/>
    <circle cx="32" cy="5" r="2" fill="#FFFFFF"/>
  </g>
  <path d="M86 52 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6z" fill="#FFF3B0"/>`;

/** rounded: esquinas redondeadas (favicon, logo). scale < 1 deja margen (íconos "maskable"). */
function svg({ rounded = true, scale = 1 } = {}) {
  const offset = (100 - 100 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <title>CasiGano</title>
  <rect width="100" height="100" ${rounded ? 'rx="22"' : ""} fill="${BG}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${ART}
  </g>
</svg>
`;
}

const png = (source, size) => sharp(Buffer.from(source)).resize(size, size).png().toBuffer();

/** Un .ico es un índice con varias imágenes PNG adentro (16, 32 y 48 px). */
async function ico(source, sizes) {
  const images = await Promise.all(sizes.map((s) => png(source, s)));
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(sizes[i] % 256, entry);
    header.writeUInt8(sizes[i] % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  return Buffer.concat([header, ...images]);
}

const logo = svg();
const fullBleed = svg({ rounded: false, scale: 0.92 });
const maskable = svg({ rounded: false, scale: 0.72 });

await writeFile("public/brand/casigano-icon.svg", logo); // logo para usar en pantallas
await writeFile("src/app/icon.svg", logo); // favicon de navegadores modernos
await writeFile("src/app/favicon.ico", await ico(logo, [16, 32, 48])); // navegadores viejos
await writeFile("src/app/apple-icon.png", await png(fullBleed, 180)); // iPhone (redondea solo)
await writeFile("public/brand/icon-192.png", await png(fullBleed, 192)); // PWA
await writeFile("public/brand/icon-512.png", await png(fullBleed, 512));
await writeFile("public/brand/icon-maskable-512.png", await png(maskable, 512)); // Android recorta en círculo
console.log("Íconos generados.");
