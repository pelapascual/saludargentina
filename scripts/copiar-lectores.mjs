// Lo que usa el superadmin para leer PDF en el navegador, servido desde el mismo sitio. Corre antes de cada build.
//   /pdfjs/: pdf.js, con extensión .js porque algunos hostings no conocen .mjs
//   /ocr/: tesseract.js con el español, para los PDF que son una imagen
import { copyFileSync, mkdirSync } from "node:fs";
const copiar = (de, a, archivos) => { mkdirSync(a, { recursive: true }); for (const [x, y = x] of archivos) copyFileSync(`node_modules/${de}/${x}`, `${a}/${y}`); };
copiar("pdfjs-dist/build", "public/pdfjs", [["pdf.min.mjs", "pdf.min.js"], ["pdf.worker.min.mjs", "pdf.worker.min.js"]]);
copiar("tesseract.js/dist", "public/ocr", [["worker.min.js"]]);
copiar("tesseract.js-core", "public/ocr", ["", "-simd", "-relaxedsimd"].map((v) => [`tesseract-core${v}-lstm.wasm.js`]));
copiar("@tesseract.js-data/spa/4.0.0_best_int", "public/ocr", [["spa.traineddata.gz"]]);
