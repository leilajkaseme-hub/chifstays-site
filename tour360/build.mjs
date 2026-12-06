// Builds the 360 visit: assets/tour360/visit.js + visit.css (node tour360/build.mjs).
import { build } from "esbuild";
import fs from "node:fs";
const here = new URL(".", import.meta.url).pathname;
const out = here + "../assets/tour360/";
fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [here + "visit.src.js"], bundle: true, minify: true, format: "iife", target: "es2019",
  outfile: out + "visit.js", legalComments: "none", logLevel: "warning" });
const css = ["core/index.css", "virtual-tour-plugin/index.css", "markers-plugin/index.css"]
  .map((f) => fs.readFileSync(here + "node_modules/@photo-sphere-viewer/" + f, "utf8")).join("\n") +
  "\n" + fs.readFileSync(here + "visit.css", "utf8");
fs.writeFileSync(out + "visit.css", css);
console.log("visit.js", (fs.statSync(out + "visit.js").size / 1024).toFixed(0), "KB, visit.css", (css.length / 1024).toFixed(0), "KB");
