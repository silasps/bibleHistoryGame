import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { openRemoteLink, REMOTE_LINK_TTL_MS, sealRemoteLink } from "./remote-link"

describe("convite do controle no celular", () => {
  const saved = process.env.SUPABASE_SERVICE_ROLE_KEY
  beforeAll(() => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "chave-de-teste-só-para-o-vitest"
  })
  afterAll(() => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = saved
  })

  it("devolve o segredo da sala enquanto vale", () => {
    const t = sealRemoteLink("ABC123", "segredo", 1_000)
    expect(openRemoteLink("ABC123", t, 1_000 + REMOTE_LINK_TTL_MS - 1)).toBe("segredo")
  })

  it("não abre depois da validade, em outra sala nem adulterado", () => {
    const t = sealRemoteLink("ABC123", "segredo", 1_000)
    expect(openRemoteLink("ABC123", t, 1_001 + REMOTE_LINK_TTL_MS)).toBeNull()
    expect(openRemoteLink("XYZ789", t, 1_000)).toBeNull()
    const raw = Buffer.from(t, "base64url")
    raw[raw.length - 1] ^= 1
    expect(openRemoteLink("ABC123", raw.toString("base64url"), 1_000)).toBeNull()
    expect(openRemoteLink("ABC123", "lixo", 1_000)).toBeNull()
  })

  it("o convite não mostra o segredo", () => {
    const t = sealRemoteLink("ABC123", "segredo-bem-visivel", 1_000)
    expect(Buffer.from(t, "base64url").toString("latin1")).not.toContain("segredo-bem-visivel")
  })
})
