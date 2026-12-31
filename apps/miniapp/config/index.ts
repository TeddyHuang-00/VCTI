import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@tarojs/cli";
import type { ReactBabelOptions } from "@vitejs/plugin-react";
import { compressAssets } from "./plugins/image-compress";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SHARED_SRC = path.resolve(__dirname, "../../../packages/shared/src");
const MINIAPP_ROOT = path.resolve(__dirname, "..");
const outputRoot = process.env.TARO_ENV === "h5" ? "dist-h5" : "dist";
const ASSETS_SRC = path.resolve(MINIAPP_ROOT, "src/assets");
const ASSETS_DEST = path.resolve(MINIAPP_ROOT, outputRoot, "assets");

export default defineConfig({
  projectName: "VCTI",
  sourceRoot: "src",
  outputRoot,
  framework: "react",
  jsMinimizer: "esbuild",
  // H5 reads the design ratio even when both targets use logical CSS pixels.
  designWidth: 750,
  deviceRatio: { 750: 1 },
  compiler: {
    type: "vite",
    vitePlugins: [
      {
        name: "taro-legacy-decorators",
        api: {
          // Taro 4 requests legacy decorators with Babel 7's option name.
          reactBabel({ plugins }: ReactBabelOptions) {
            for (const entry of plugins) {
              if (Array.isArray(entry) && entry[0] === "@babel/plugin-proposal-decorators") {
                entry[1] = { version: "legacy" };
              }
            }
          },
        },
      },
      {
        name: "resolve-vcti-shared",
        enforce: "pre",
        config() {
          return {
            resolve: {
              alias: {
                "@vcti/shared": SHARED_SRC,
              },
            },
          };
        },
      },
      {
        name: "silence-sass-deprecation",
        config() {
          return {
            css: {
              preprocessorOptions: {
                scss: {
                  silenceDeprecations: ["legacy-js-api"],
                },
              },
            },
          };
        },
      },
      {
        name: "copy-and-compress-assets",
        apply: "build",
        async closeBundle() {
          // Remove miniprogramRoot from project.config.json — the dist/ directory
          // IS the miniprogram root, and miniprogram-ci's code analysis fails when
          // miniprogramRoot is set to "./" (CodeDataFileHelper can't find app.json).
          const configPath = path.resolve(MINIAPP_ROOT, outputRoot, "project.config.json");
          if (fs.existsSync(configPath)) {
            const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
            delete config.miniprogramRoot;
            fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
          }
          if (!fs.existsSync(ASSETS_SRC)) return;
          fs.cpSync(ASSETS_SRC, ASSETS_DEST, { recursive: true, force: true });
          await compressAssets(ASSETS_DEST);
        },
      },
    ],
  },
  plugins: ["@tarojs/plugin-platform-weapp", "@tarojs/plugin-platform-h5"],
  h5: {
    devServer: {
      port: 10086,
    },
    postcss: {
      pxtransform: {
        enable: false,
      },
    },
  },
  mini: {
    postcss: {
      pxtransform: {
        enable: false,
      },
    },
  },
});
