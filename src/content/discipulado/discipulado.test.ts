import { describe, expect, it } from "vitest"
import manifest from "../art-manifest.json"
import { FALA_DISCIPULADO } from "./fala"
import { ROTEIRO } from "./roteiro"

const items = (manifest as { items: Record<string, string> }).items

describe("conteúdo do Discipulado", () => {
  it("tem fala para cada passo de cada slide", () => {
    for (const slide of ROTEIRO) {
      const fala = FALA_DISCIPULADO[slide.id]
      expect(fala, slide.id).toBeDefined()
      expect(fala.length, slide.id).toBe(slide.passos.length + 1)
    }
    expect(Object.keys(FALA_DISCIPULADO).sort()).toEqual(ROTEIRO.map((s) => s.id).sort())
  })

  it("só usa imagens que existem", () => {
    const artes = ROTEIRO.flatMap((s) => [s.arte, s.centro, ...(s.colagem ?? []), ...s.passos.flatMap((p) => ("itens" in p ? p.itens.map((i) => i.arte) : []))])
    for (const arte of artes) if (arte) expect(items[arte], arte).toBeDefined()
  })

  it("não usa travessão (nem nos textos do autor, nem nos versículos)", () => {
    const textos = [
      ...ROTEIRO.flatMap((s) => [s.titulo, s.sub ?? "", ...s.passos.map((p) => ("v" in p ? p.v.texto : "frase" in p ? p.frase : ""))]),
      ...Object.values(FALA_DISCIPULADO).flat(2).map((n) => n.t),
    ]
    for (const t of textos) expect(t, t).not.toContain("—")
  })

  it("a história termina apontando para Cristo", () => {
    const ultimo = ROTEIRO.at(-1)!.passos.at(-1)!
    expect("rotulo" in ultimo && ultimo.rotulo).toBe("cristo")
  })
})
