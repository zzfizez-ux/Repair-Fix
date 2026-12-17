import editions from "./editions.json";
export type Manual = {
  drafts: number[];
  file: File;
  digest: string;
  pages: string[];
  scans: number[];
  failed: number[];
};
export type Mode = "auto" | "all" | "text";
export async function collect(
  files: File[],
  mode: Mode,
  lang: string,
  signal: AbortSignal,
  progress: (s: string) => void,
  complete: (doc: Manual) => void,
  tr: (s: string) => string = (s) => s,
) {
  const root = new URL("./public/", location.href);
  const path = (n: string) => new URL(n, root).href;
  let worker: any;
  const unique = new Set<string>(),
    errors: string[] = [];
  let dupes = 0,
    scans = 0;
  async function recognize(p: any) {
    if (!worker) {
      worker = await makeWorker(lang);
    }
    signal.throwIfAborted();
    const normal = p.getViewport({ scale: 1 }),
      viewport = p.getViewport({
        scale: Math.min(4, 2250 / Math.max(normal.width, normal.height)),
      });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    try {
      await p.render({
        canvas,
        canvasContext: canvas.getContext("2d"),
        viewport,
      }).promise;
      return (await worker.recognize(canvas)).data.text as string;
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
  try {
    const mod = path("pdf.min.mjs");
    const pdf = await import(/* webpackIgnore: true */ mod);
    pdf.GlobalWorkerOptions.workerSrc = path("pdf.worker.min.mjs");
    for (const [k, file] of files.entries()) {
      signal.throwIfAborted();
      const prefix = k + 1 + " / " + files.length + " · " + file.name + " · ";
      let task;
      try {
        progress(prefix + tr("Datei prüfen"));
        if (file.size > 80 * 1024 * 1024) {
          errors.push(file.name + " " + tr("über 80 MB"));
          continue;
        }
        const bytes = await file.arrayBuffer();
        const digest = Array.from(
          new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
          (b) => b.toString(16).padStart(2, "0"),
        ).join("");
        if (unique.has(digest)) {
          dupes++;
          continue;
        }
        task = pdf.getDocument({
          data: new Uint8Array(bytes),
          useSystemFonts: true,
          useWorkerFetch: true,
          useWasm: false,
          wasmUrl: root.href,
          disableFontFace: true,
          isEvalSupported: false,
        });
        const doc = await task.promise;
        const m: Manual = {
          file,
          digest,
          pages: [],
          scans: [],
          drafts: [],
          failed: [],
        };
        for (let i = 1; i <= doc.numPages; i++) {
          signal.throwIfAborted();
          if (i === 1 || i % 10 === 0)
            progress(prefix + tr("Seite") + " " + i + " / " + doc.numPages);
          let text = "",
            p;
          try {
            p = await doc.getPage(i);
            const items = (await p.getTextContent()).items;
            text = items
              .map(
                (item: { str?: string; hasEOL?: boolean }) =>
                  (item.str || "") + (item.hasEOL ? "\n" : " "),
              )
              .join("")
              .replace(/[ \t]+/g, " ")
              .trim();
            if (
              mode === "all" ||
              (mode === "auto" &&
                text.length < 36 &&
                !editions.some((e) => e.digest === digest))
            ) {
              const ops = await p.getOperatorList();
              if (
                mode === "all" ||
                ops.fnArray.some(
                  (op: number) =>
                    op === pdf.OPS.paintImageXObject ||
                    op === pdf.OPS.paintInlineImageXObject,
                )
              ) {
                progress(
                  prefix +
                    tr("Texterkennung · Seite") +
                    " " +
                    i +
                    " / " +
                    doc.numPages,
                );
                const recognized = (await recognize(p)).trim();
                if (recognized) {
                  text = recognized;
                  m.scans.push(i);
                  scans++;
                } else m.failed.push(i);
              }
            }
          } catch {
            signal.throwIfAborted();
            m.failed.push(i);
          } finally {
            p?.cleanup();
          }
          m.pages.push(text);
          if (text && draft(text).steps.length >= 2) m.drafts.push(i);
        }
        signal.throwIfAborted();
        unique.add(digest);
        complete(m);
      } catch {
        signal.throwIfAborted();
        errors.push(file.name + " " + tr("nicht lesbar"));
      } finally {
        await task?.destroy();
      }
    }
    return [
      unique.size +
        (unique.size === 1
          ? " " + tr("PDF verarbeitet")
          : " " + tr("PDFs verarbeitet")),
      dupes + " " + tr("doppelt"),
      scans + (scans === 1 ? " " + tr("OCR-Seite") : " " + tr("OCR-Seiten")),
      ...errors,
    ].join(" · ");
  } finally {
    await worker?.terminate();
  }
}
export const toolsIn = (s: string) =>
  Array.from(
    new Set(
      s.match(
        /(?:Torx\s*T?\d+|SW\s*\d+|Schraubendreher|Drehmomentschlüssel|Steckschlüssel|Zange|screwdriver|torque wrench|pliers|Mikrofasertuch|Inbusschlüssel)/gi,
      ) || [],
    ),
  );
export function draft(text: string) {
  const source = text.replace(/([a-zäöü])[-‐­]\s*\n\s*([a-zäöü])/g, "$1$2");
  const lines = source
    .split(/\n+|(?<=[.!?])\s+(?=[A-ZÄÖÜ])/)
    .map((s) => s.trim().replace(/^(?:[▶#•►]|\d+[.)])\s*/, ""))
    .filter(Boolean);
  const blocked =
    /hochvolt|airbag|kraftstoff|brems|lenkgetriebe|straffer|high.voltage|brake|spreng|kühlmittel/i.test(
      source,
    );
  const verbs: Record<string, string> = {
    Öffnen: "Öffne",
    Schließen: "Schließe",
    Entfernen: "Entferne",
    Drücken: "Drücke",
    Ziehen: "Zieh",
    Lösen: "Löse",
    Halten: "Halte",
    Prüfen: "Prüfe",
    Kontrollieren: "Kontrolliere",
    Reinigen: "Reinige",
    Setzen: "Setze",
    Schalten: "Schalte",
    Legen: "Lege",
    Drehen: "Drehe",
    Führen: "Führe",
    Nehmen: "Nimm",
    Heben: "Hebe",
    Achten: "Achte",
    Befestigen: "Befestige",
    Sichern: "Sichere",
    Warten: "Warte",
  };
  const actions = lines.filter(
    (x) =>
      /^[A-ZÄÖÜ]\S+ Sie\b/.test(x) ||
      /^(?:nicht|niemals|nur |warnung|gefahr|achtung|vorsicht|hinweis|immer )/i.test(
        x,
      ) ||
      /\b(?:lösen|abnehmen|abziehen|öffnen|schließen|entfernen|einsetzen|prüfen|einrasten|reinigen|befestigen|ausschalten|montieren|ausbauen|einbauen)[.!]?$/i.test(
        x,
      ),
  );
  const steps = blocked
    ? []
    : actions.map((s) =>
        s
          .replace(/^(\S+) Sie\b/, (_, v) => verbs[v] || v + " Sie")
          .replace(/zwecks der Überprüfung/g, "zur Prüfung")
          .replace(/im Anschluss daran/gi, "danach")
          .replace(/unter Zuhilfenahme (?:eines|einer)/gi, "mit")
          .replace(/\banschließend\b/g, "danach"),
      );
  const title = lines.find(
    (x) =>
      x.length < 84 &&
      /wechseln|ausbauen|einbauen|montieren|erneuern|reinigen|ersetzen|auswechseln|nachfüllen/i.test(
        x,
      ) &&
      !x.includes(" Sie "),
  );
  return {
    steps,
    title: title || "",
    tools: toolsIn(source).join(" · "),
    blocked,
  };
}

export async function makeWorker(lang: string) {
  const root = new URL("./public/", location.href);
  const path = (n: string) => new URL(n, root).href;
  const lib = path("ocr.mjs");
  const tess = (await import(/* webpackIgnore: true */ lib)).default;
  return await tess.createWorker(lang, 1, {
    langPath: root.href,
    workerPath: path("recognize.js"),
    corePath: path("ocr-core.js"),
    workerBlobURL: false,
    cacheMethod: "none",
    errorHandler: () => {},
  });
}
