import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

function copyManifest(): Plugin {
  return {
    name: "copy-manifest",
    async closeBundle() {
      await mkdir(resolve("dist"), { recursive: true });
      await copyFile(resolve("manifest.json"), resolve("dist/manifest.json"));
    }
  };
}

export default defineConfig({
  publicDir: false,
  build: {
    emptyOutDir: true,
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      input: {
        content: resolve(__dirname, "src/content.ts"),
        pageFetchBridge: resolve(__dirname, "src/pageFetchBridge.ts")
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]"
      }
    }
  },
  plugins: [copyManifest()]
});
