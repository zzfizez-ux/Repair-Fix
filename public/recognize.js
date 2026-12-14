// The repository stores compressed traineddata as ASCII. Decode inside the OCR worker.
const request = self.fetch.bind(self);
self.fetch = async (url, options) => {
  const name =
    typeof url === "string" && url.match(/\/(eng|deu)\.traineddata\.gz$/);
  if (!name) return request(url, options);
  const r = await request("./" + name[1] + ".b64");
  if (!r.ok) return r;
  return new Response(
    Uint8Array.from(atob(await r.text()), (c) => c.charCodeAt(0)),
  );
};
importScripts("./ocr-worker.js");
