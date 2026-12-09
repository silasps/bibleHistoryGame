import { describe, expect, it } from "vitest"
import { sequenceScenes } from "@/content"
import { etapaProgress } from "./RehearsalTimer"
import { temaAtual } from "./TemaPanorama"

describe("barra da semana no painel (Rodada 7; antes, da etapa: pedido do autor, 07/12/2026)", () => {
  const scenes = sequenceScenes("visao-geral")
  const at = (id: string) => scenes.findIndex((s) => s.id === id)

  it("mostra a semana, a posição da cena nela e o que resta pela estimativa", () => {
    const i = at("item-ministerio-paulo")
    const first = at("tema-paulo")
    const last = at("pausa-s10-carater-natureza")
    const p = etapaProgress(scenes, i, {})!
    expect(p.label).toBe("Semana 10 · Paulo")
    expect(p.position).toBe(i - first + 1)
    expect(p.count).toBe(last - first + 1)
    expect(p.remainingMs).toBe(p.estimatedMs)
    // Com o tempo gasto nas cenas da semana, o que resta diminui; passou da estimativa, fica negativo.
    const gasto = Object.fromEntries(scenes.slice(first, i + 1).map((s) => [s.id, s.estimatedSeconds * 1000]))
    const q = etapaProgress(scenes, i, gasto)!
    expect(q.remainingMs).toBe(scenes.slice(i + 1, last + 1).reduce((t, s) => t + s.estimatedSeconds * 1000, 0))
    expect(q.segments.filter((s) => s.fill === 1).length).toBe(i - first + 1)
    expect(etapaProgress(scenes, i, { [scenes[i].id]: q.estimatedMs * 2 })!.remainingMs).toBeLessThan(0)
  })

  it("o C&N, o versículo e a pista contam dentro da semana", () => {
    const p = etapaProgress(scenes, at("pausa-s10-carater-natureza"), {})!
    expect(p.label).toBe("Semana 10 · Paulo")
    expect(p.position).toBe(p.count)
    expect(etapaProgress(scenes, at("versiculo-10"), {})!.label).toBe("Semana 10 · Paulo")
    // At 1:8 é dito antes da ascensão: conta na semana 8, onde ele aparece.
    expect(etapaProgress(scenes, at("versiculo-09"), {})!.label).toBe("Semana 8 · Jesus")
  })

  it("antes do primeiro tema é a abertura; depois da última semana, o fechamento", () => {
    expect(etapaProgress(scenes, 0, {})!.label).toBe("Abertura")
    expect(etapaProgress(scenes, at("linha-final"), {})!.label).toBe("Fechamento")
    expect(etapaProgress(scenes, at("fechamento-futuro"), {})!.label).toBe("Fechamento")
  })

  it("o panorama do tema fica nas semanas: some na abertura e no fechamento", () => {
    expect(temaAtual(scenes, at("versiculo-10"))?.id).toBe("paulo")
    expect(temaAtual(scenes, at("pausa-s11-carater-natureza"))?.id).toBe("o-fim-do-novo-testamento")
    for (const id of ["pausa-abertura", "linha-inicio", "linha-final", "fechamento-responsabilidade", "pausa-conclusao", "fechamento-futuro"]) expect(temaAtual(scenes, at(id)), id).toBeUndefined()
  })
})
