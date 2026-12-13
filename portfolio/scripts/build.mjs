import * as esbuild from "esbuild";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outdir = resolve(root, "Asset", "dist");
mkdirSync(outdir, { recursive: true });

const isWatch = process.argv.includes("--watch");

const options = {
  entryPoints: [resolve(root, "src", "app.jsx")],
  bundle: true,
  minify: true,
  jsx: "automatic",
  format: "iife",
  target: ["es2020"],
  outfile: resolve(outdir, "app.js"),
  loader: {
    ".svg": "dataurl",
    ".png": "file",
    ".jpg": "file",
    ".jpeg": "file",
    ".webp": "file",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  logLevel: "info",
};

if (isWatch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log("Watching for changes...");
} else {
  await esbuild.build(options);
}
