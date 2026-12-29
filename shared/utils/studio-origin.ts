export function studioApiOrigin(raw: string, production: boolean) {
  try {
    const normalized = raw.trim().replace(/\/+$/, "");
    const url = new URL(normalized);
    const local = !production && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.origin !== normalized || url.hostname.includes("*")) return null;
    return url.protocol === "https:" || (local && url.protocol === "http:") ? url.origin : null;
  } catch {
    return null;
  }
}
