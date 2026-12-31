import { copyFile, mkdir } from "node:fs/promises";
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
