import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { createHash } from "node:crypto";
const {
  outputFiles: [bundle],
} = await build({
  stdin: {
    contents:
      'import {createRoot} from "react-dom/client"; import Home from "./app/page"; createRoot(document.getElementById("root")).render(<Home/>);',
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  minify: true,
  target: "es2020",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_GOOGLE": JSON.stringify(
      process.env.NEXT_PUBLIC_GOOGLE || "",
    ),
    "process.env.NEXT_PUBLIC_APPLE": JSON.stringify(
      process.env.NEXT_PUBLIC_APPLE || "",
    ),
  },
});
let css = read("app/style.css", "utf8").replaceAll(
  /url\(\/(\w+)\.svg\)/g,
  "url(./public/$1.svg)",
);
for (const [family, weight, style] of [
  ["Inter", 400, "normal"],
  ["Inter", 600, "normal"],
  ["Barlow Condensed", 800, "italic"],
]) {
  const id = family.toLowerCase().replace(" ", "-");
  for (const subset of ["latin", "latin-ext"]) {
    const font = read(
      "node_modules/@fontsource/" +
        id +
        "/files/" +
        id +
        "-" +
        subset +
        "-" +
        weight +
        "-" +
        style +
        ".woff2",
    ).toString("base64");
    css +=
      '@font-face{font-family:"' +
      family +
      '";font-weight:' +
      weight +
      ";font-style:" +
      style +
      ";font-display:swap;src:url(data:font/woff2;base64," +
      font +
      ') format("woff2");unicode-range:' +
      (subset === "latin" ? "U+0000-00FF,U+2000-206F" : "U+0100-024F") +
      ";}\n";
  }
}
const version = createHash("sha256")
  .update(bundle.contents)
  .update(css)
  .update(read("public/car.svg"))
  .update(read("public/parts.svg"))
  .update(read("public/fz2-2026.json"))
  .digest("hex")
  .slice(0, 12);
write("pages.js", bundle.contents);
write("pages.css", css);
write(
  "fonts-LICENSE.txt",
  ["inter", "barlow-condensed"]
    .map((x) => read("node_modules/@fontsource/" + x + "/LICENSE", "utf8"))
    .join("\n"),
);
write(
  "index.html",
  `<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#090a0c">
<meta name="description" content="Fahrzeug auswählen, Anleitungen finden und Wartung planen.">
<title>Repair&amp;Fix | Deine Reparatur</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23ff701e'/%3E%3Cpath d='M7 25L14 7H26L24 12H18L17 15H23L21 19H15L13 25Z'/%3E%3C/svg%3E">
<link rel="stylesheet" href="./pages.css?v=${version}">
<link rel="preload" href="./public/car.svg" as="image">
<script defer src="./pages.js?v=${version}"></script>
</head>
<body><div id="root"></div><noscript>Bitte aktiviere JavaScript für die Fahrzeugsuche.</noscript></body>
</html>`,
);
write(
  "sw.js",
  read("scripts/worker.js", "utf8").replaceAll("BUILD_VERSION", version),
);

// Serve PDF.js locally. Only the manual reader loads these modules.
for (const name of ["pdf.min.mjs", "pdf.worker.min.mjs", "LICENSE"]) {
  write(
    "public/" + (name === "LICENSE" ? "pdf-LICENSE.txt" : name),
    read(
      "node_modules/pdfjs-dist/" + (name === "LICENSE" ? "" : "build/") + name,
    ),
  );
}
for (const [src, dest] of Object.entries({
  "tesseract.js/dist/tesseract.esm.min.js": "ocr.mjs",
  "tesseract.js/dist/worker.min.js": "ocr-worker.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js": "ocr-core.js",
  "tesseract.js/LICENSE.md": "ocr-license.md",
  "tesseract.js-core/LICENSE": "ocr-core-license.txt",
  "tesseract.js/dist/worker.min.js.LICENSE.txt": "worker.min.js.LICENSE.txt",
  "tesseract.js/dist/tesseract.min.js.LICENSE.txt":
    "tesseract.min.js.LICENSE.txt",
}))
  write("public/" + dest, read("node_modules/" + src));
for (const lang of ["eng", "deu"])
  write(
    "public/" + lang + ".b64",
    read(
      "node_modules/@tesseract.js-data/" +
        lang +
        "/4.0.0_best_int/" +
        lang +
        ".traineddata.gz",
    ).toString("base64"),
  );
for (const file of [
  "openjpeg_nowasm_fallback.js",
  "jbig2_nowasm_fallback.js",
  "LICENSE_JBIG2",
  "LICENSE_OPENJPEG",
  "LICENSE_PDFJS_JBIG2",
  "LICENSE_PDFJS_OPENJPEG",
])
  write("public/" + file, read("node_modules/pdfjs-dist/wasm/" + file));
