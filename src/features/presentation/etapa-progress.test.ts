import { describe, expect, it } from "vitest"
import { sequenceScenes } from "@/content"
import { etapaProgress } from "./RehearsalTimer"

describe("barra da etapa no painel (pedido do autor, 07/12/2026)", () => {
  const scenes = sequenceScenes("visao-geral")
  const at = (id: string) => scenes.findIndex((s) => s.id === id)

  it("mostra a etapa, a posição da cena nela e o que resta pela estimativa", () => {
    const i = at("item-timoteo")
    const first = at("etapa-16")
    const last = at("etapa-17") - 1
    const p = etapaProgress(scenes, i, {})!
    expect(p.label).toBe("Etapa 16 · Paulo")
    expect(p.position).toBe(i - first + 1)
    expect(p.count).toBe(last - first + 1)
    expect(p.remainingMs).toBe(p.estimatedMs)
    // Com o tempo gasto nas cenas da etapa, o que resta diminui; passou da estimativa, fica negativo.
    const gasto = Object.fromEntries(scenes.slice(first, i + 1).map((s) => [s.id, s.estimatedSeconds * 1000]))
    const q = etapaProgress(scenes, i, gasto)!
    expect(q.remainingMs).toBe(scenes.slice(i + 1, last + 1).reduce((t, s) => t + s.estimatedSeconds * 1000, 0))
    expect(q.segments.filter((s) => s.fill === 1).length).toBe(i - first + 1)
    expect(etapaProgress(scenes, i, { [scenes[i].id]: q.estimatedMs * 2 })!.remainingMs).toBeLessThan(0)
  })

  it("o C&N e o versículo da semana contam dentro da etapa", () => {
    const p = etapaProgress(scenes, at("pausa-s10-carater-natureza"), {})!
    expect(p.label).toBe("Etapa 16 · Paulo")
    expect(p.position).toBe(p.count)
    expect(etapaProgress(scenes, at("versiculo-10"), {})!.label).toBe("Etapa 16 · Paulo")
  })

  it("antes da primeira etapa é a abertura", () => {
    expect(etapaProgress(scenes, 0, {})!.label).toBe("Abertura")
  })
})
