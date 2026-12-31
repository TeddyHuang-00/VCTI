import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { personalityProfiles } from "@vcti/shared/domain/vcti/data";
import sharp from "sharp";

const root = resolve(import.meta.dir, "../../..");
const web = resolve(root, "apps/web/public/archetypes");
const miniapp = resolve(root, "apps/miniapp/src/assets/archetypes");
await Promise.all([web, miniapp].map((path) => mkdir(path, { recursive: true })));

// Keep vector artwork on the web. WeChat Canvas needs a local bitmap for album exports.
for (const { imageName } of Object.values(personalityProfiles)) {
  const source = resolve(root, "assets/archetypes", imageName);
  await copyFile(source, resolve(web, imageName));
  await sharp(source, { density: 108 })
    .png({ palette: true, compressionLevel: 9 })
    .toFile(resolve(miniapp, imageName.replace(/\.svg$/, ".png")));
}

// Compose one responsive scene. Namespace paint servers because all five
// portraits share the same SVG document here, unlike the standalone files.
const cast = [
  ["MDJP", 116, 90, 169],
  ["AVJC", 784, 93, 165],
  ["ADRC", 621, 88, 190],
  ["MDRC", 239, 90, 194],
  ["ADJP", 396, 25, 268],
] as const;
const valley = await readFile(resolve(root, "assets/landscape.svg"), "utf8");
const characters = await Promise.all(
  cast.map(async ([code, x, y, size]) => {
    const art = await readFile(resolve(web, personalityProfiles[code].imageName), "utf8");
    return art
      .replace("<svg ", `<svg x="${x}" y="${y}" `)
      .replace('width="256" height="256"', `width="${size}" height="${size}"`)
      .replaceAll('id="', `id="${code}-`)
      .replaceAll("url(#", `url(#${code}-`);
  })
);
const banner = valley.replace("</svg>", `${characters.join("")}</svg>`);
await writeFile(resolve(web, "scene.svg"), banner);
await sharp(Buffer.from(banner)).png({ palette: true }).toFile(resolve(miniapp, "scene.png"));
await sharp(resolve(web, "../mark.svg"), { density: 180 })
  .png()
  .toFile(resolve(miniapp, "mark.png"));
