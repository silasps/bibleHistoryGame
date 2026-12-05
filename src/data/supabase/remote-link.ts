import "server-only"

import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto"

// Controle no celular: o segredo de apresentador fica num cookie httpOnly do
// computador que criou a sala. Para o celular do apresentador entrar, o painel
// pede um convite curto: o segredo cifrado (AES-256-GCM) com a sala e a
// validade. O cliente só vê o convite opaco; o segredo nunca chega ao JS.

/** Validade do convite no QR. */
export const REMOTE_LINK_TTL_MS = 10 * 60 * 1000

function key(code: string): Buffer {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base) throw new Error("Supabase não configurado")
  return Buffer.from(hkdfSync("sha256", base, "bph-controle-celular", code, 32))
}

export function sealRemoteLink(code: string, secret: string, now = Date.now()): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key(code), iv)
  const body = Buffer.concat([cipher.update(JSON.stringify({ c: code, s: secret, e: now + REMOTE_LINK_TTL_MS }), "utf8"), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url")
}

/** O segredo de apresentador do convite, se ele for desta sala e ainda valer. */
export function openRemoteLink(code: string, token: string, now = Date.now()): string | null {
  try {
    const raw = Buffer.from(token, "base64url")
    if (raw.length < 29) return null
    const decipher = createDecipheriv("aes-256-gcm", key(code), raw.subarray(0, 12))
    decipher.setAuthTag(raw.subarray(12, 28))
    const json = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8")
    const data = JSON.parse(json) as { c?: unknown; s?: unknown; e?: unknown }
    if (data.c !== code || typeof data.s !== "string" || typeof data.e !== "number" || data.e < now) return null
    return data.s
  } catch {
    return null
  }
}
