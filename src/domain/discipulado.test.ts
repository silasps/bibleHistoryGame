import { describe, expect, it } from "vitest"
import { anterior, formatMin, posValida, proxima, tempoAte, tempoTotal } from "./discipulado"

const slides = [
  { id: "a", passos: [], segundos: 30 },
  { id: "b", passos: [1, 2], segundos: 60 },
  { id: "c", passos: [1], segundos: 90 },
  { id: "d", passos: [1], segundos: 120 },
]
const nenhum = new Set<string>()

describe("navegação do Discipulado", () => {
  it("avança passo a passo e depois vai ao próximo slide", () => {
    expect(proxima(slides, nenhum, { id: "a", p: 0 })).toEqual({ id: "b", p: 0 })
    expect(proxima(slides, nenhum, { id: "b", p: 0 })).toEqual({ id: "b", p: 1 })
    expect(proxima(slides, nenhum, { id: "b", p: 2 })).toEqual({ id: "c", p: 0 })
    expect(proxima(slides, nenhum, { id: "d", p: 1 })).toBeNull()
  })

  it("volta ao slide anterior já completo", () => {
    expect(anterior(slides, nenhum, { id: "c", p: 0 })).toEqual({ id: "b", p: 2 })
    expect(anterior(slides, nenhum, { id: "b", p: 1 })).toEqual({ id: "b", p: 0 })
    expect(anterior(slides, nenhum, { id: "a", p: 0 })).toBeNull()
  })

  it("pula os slides ocultos", () => {
    const ocultos = new Set(["c"])
    expect(proxima(slides, ocultos, { id: "b", p: 2 })).toEqual({ id: "d", p: 0 })
    expect(anterior(slides, ocultos, { id: "d", p: 0 })).toEqual({ id: "b", p: 2 })
    expect(tempoTotal(slides, ocultos)).toBe(210)
    expect(tempoAte(slides, ocultos, "d")).toBe(90)
  })

  it("corrige uma posição salva que não existe mais", () => {
    expect(posValida(slides, new Set(["b"]), { id: "b", p: 1 })).toEqual({ id: "a", p: 0 })
    expect(posValida(slides, nenhum, { id: "b", p: 9 })).toEqual({ id: "b", p: 2 })
    expect(posValida(slides, nenhum, null)).toEqual({ id: "a", p: 0 })
  })

  it("formata minutos", () => {
    expect(formatMin(75)).toBe("1:15")
    expect(formatMin(-5)).toBe("−0:05")
  })
})
