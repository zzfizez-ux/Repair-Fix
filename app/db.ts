import { createClient } from "@supabase/supabase-js";
export const confirmationURL = "https://zzfizez-ux.github.io/Repair-Fix/";
// Capture the intent before the auth client consumes the fragment. Never retain credentials.
function readReturn() {
  if (typeof window === "undefined") return "none";
  const fragment = new URLSearchParams(location.hash.slice(1)),
    query = new URLSearchParams(location.search);
  const param = (name: string) => fragment.get(name) || query.get(name);
  if (param("error_code") || param("error"))
    return param("error_code") === "otp_expired" ? "expired" : "invalid";
  return param("type") === "signup" &&
    fragment.has("access_token") &&
    fragment.has("refresh_token")
    ? "signup"
    : "none";
}
export const emailReturn = readReturn();
async function fingerprint(token: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return Array.from(new Uint8Array(bytes)).join(".");
}
const expected =
  emailReturn === "signup"
    ? fingerprint(
        new URLSearchParams(location.hash.slice(1)).get("access_token")!,
      ).catch(() => null)
    : null;
export async function returnedSession(token: string) {
  return expected !== null && (await expected) === (await fingerprint(token));
}
export const db = createClient(
  "https://scdpcibonzvkeahyhvhb.supabase.co",
  "sb_publishable_Mq359JxbSTqjbjP65Gc01Q_z-eXFf9o",
);
