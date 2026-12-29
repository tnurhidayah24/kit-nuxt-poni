export type Provider = "google" | "github";
export type Action = "link" | "unlink" | "create-password";
export type Flow = { stage: "login" | "proof" | "attach"; provider: Provider; target: Provider; action?: Action };
export const isProvider = (value: unknown): value is Provider => value === "google" || value === "github";

export function readFlow(raw: string): Flow | null {
  try {
    const f = JSON.parse(raw);
    if (!isProvider(f.provider) || !isProvider(f.target)) return null;
    if (f.stage === "login" && !f.action && f.provider === f.target) return f;
    if (f.stage === "attach" && f.action === "link" && f.provider === f.target) return f;
    if (f.action === "create-password" && f.provider !== f.target) return null;
    if (f.stage === "proof" && ["link", "unlink", "create-password"].includes(f.action)) return f;
  } catch { /* Missing or outdated flow. */ }
  return null;
}

export function proofToken(raw: string, target: Provider, action: Action) {
  const fields = raw.split(".");
  if (fields.length !== 3 || fields[0] !== action || fields[1] !== target) return null;
  return fields[2] && /^[A-Za-z0-9_-]{43}$/.test(fields[2]) ? fields[2] : null;
}
