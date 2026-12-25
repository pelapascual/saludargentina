// pdf.js se sirve tal cual desde /pdfjs/ (con extensión .js: algunos hostings no conocen .mjs). Corre antes de cada build.
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/pdfjs", { recursive: true });
for (const f of ["pdf", "pdf.worker"]) copyFileSync(`node_modules/pdfjs-dist/build/${f}.min.mjs`, `public/pdfjs/${f}.min.js`);
