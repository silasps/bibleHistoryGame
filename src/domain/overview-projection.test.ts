import { describe, expect, it } from "vitest"
import { getEvidence, getSequence, sequenceScenes } from "@/content"
import { formatSpan, getItem } from "@/content/overview"
import { itemsOfEtapa } from "@/content/etapas"
import { reflectionSlots } from "@/content/reflections"
import { everyState } from "@/test/session-states"
import { toProjectorView } from "./projection"
import type { SessionState } from "./session"

const scenes = sequenceScenes("visao-geral")

/** Texto que o telão desenha numa cena da visão geral (sem contar opções de enquete). */
function visibleText(view: ReturnType<typeof toProjectorView>): string {
  const o = view.scene?.overview
  if (!o) return [view.scene?.title, view.scene?.caption, ...(view.scene?.releasedRefs ?? [])].filter(Boolean).join(" ")
  const item = o.itemId ? getItem(o.itemId) : undefined
  const line = o.depth.at(-1) ?? o.stageLine ?? ""
  return [item?.label, item ? formatSpan(item) : "", item?.sub, line].filter(Boolean).join(" ")
}

describe("Visão Geral no telão", () => {
  it("é apresentável e cobre só as semanas com material, dentro de 30–45 min", () => {
    const seq = getSequence("visao-geral")!
    expect(seq.presentable).toBe(true)
    const weeks = new Set(scenes.map((s) => s.overview?.week).filter(Boolean))
    expect([...weeks].sort((a, b) => (a ?? 0) - (b ?? 0))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    // Cenas opcionais (minijogos das etapas 2–11) o apresentador pula quando faltar tempo.
    const minutes = scenes.filter((s) => !s.optional).reduce((sum, s) => sum + s.estimatedSeconds, 0) / 60
    expect(minutes).toBeGreaterThanOrEqual(30)
    // Rodada 6 (autor, 02/12/2026): 45 min é teto. O teste de etapas soma também os jogos ao vivo.
    expect(minutes).toBeLessThanOrEqual(45)
    expect(scenes.filter((s) => s.optional).every((s) => s.game)).toBe(true)
  })

  it("no telão, Jesus só é dito por extenso a partir do fecho do AT (a plenitude dos tempos), e Mt 1:5 nunca aparece", () => {
    // Autor (09/12/2026): o período entre os Testamentos é só o título ("tudo sendo preparado para a
    // plenitude dos tempos"); Jesus é dito por extenso a partir do tema seguinte, a plenitude dos tempos.
    const titulo = scenes.findIndex((s) => s.id === "tema-entre-os-testamentos")
    const fecho = scenes.findIndex((s) => s.id === "tema-a-plenitude-dos-tempos")
    expect(titulo).toBeGreaterThan(0)
    expect(scenes[titulo].overview?.stageLine).toMatch(/plenitude dos tempos/)
    expect(fecho).toBeGreaterThan(titulo)
    for (const { state, scenes: sc } of everyState("visao-geral", true)) {
      const view = toProjectorView(state, { scenes: sc }, getEvidence)
      const text = JSON.stringify(view)
      if (/Jesus/.test(visibleText(view))) expect(state.index, view.scene?.id).toBeGreaterThanOrEqual(fecho)
      expect(text).not.toMatch(/Mateus 1:5|genealogia de Jesus/)
    }
  })

  it("respeita o orçamento de texto em todos os estados", () => {
    for (const { state, scenes: sc } of everyState("visao-geral", true)) {
      const view = toProjectorView(state, { scenes: sc }, getEvidence)
      expect(visibleText(view).length).toBeLessThanOrEqual(220)
    }
  })

  it("espaços do autor vazios aparecem só como imagem", () => {
    const empty = reflectionSlots.filter((s) => s.scope !== "jogo" && !s.pergunta)
    expect(empty.length).toBeGreaterThan(0)
    for (const { state, scenes: sc } of everyState("visao-geral", true)) {
      const view = toProjectorView(state, { scenes: sc }, getEvidence)
      const o = view.scene?.overview
      if (o?.role === "reflexao" && empty.some((s) => s.id === o.slotId)) {
        expect(o.stageLine).toBeUndefined()
        expect(view.scene?.title).toBeUndefined()
      }
    }
  })

  it("revela os itens da etapa à medida que avança e recomeça na etapa seguinte", () => {
    const seen = new Map<number, number>()
    for (const { state, scenes: sc } of everyState("visao-geral", true)) {
      const o = toProjectorView(state, { scenes: sc }, getEvidence).scene?.overview
      // Os destaques (os "Eu sou" e o mapa dos profetas) não são itens da linha do tempo.
      if (o?.role === "item" && o.etapa && o.itemId) {
        expect(o.revealedItemIds).toContain(o.itemId)
        expect(o.revealedItemIds.every((id) => itemsOfEtapa(o.etapa!).some((i) => i.id === id))).toBe(true)
        expect(o.revealedItemIds.length).toBeGreaterThanOrEqual(seen.get(o.etapa) ?? 0)
        seen.set(o.etapa, o.revealedItemIds.length)
      }
    }
    expect(seen.get(6)).toBe(itemsOfEtapa(6).length)
  })

  it("só etapas na tela: o telão nunca escreve “Semana N”", () => {
    for (const { state, scenes: sc } of everyState("visao-geral", true)) {
      const view = toProjectorView(state, { scenes: sc }, getEvidence)
      expect(JSON.stringify([view.scene?.title, view.scene?.caption, view.scene?.overview?.stageLine, view.scene?.overview?.depth])).not.toMatch(/Semana \d/)
    }
  })
})

describe("destaques no passador (autor, 09/12/2026)", () => {
  it("Eu vou vencer!: a Próxima mostra o rosto de Jesus e as linhas antes de seguir; Voltar esconde a última", async () => {
    const { createSession, reduceHost } = await import("./session")
    const ids = scenes.map((s) => s.id)
    const at = ids.indexOf("destaque-vencer")
    const steps = scenes[at].steps?.length ?? 0
    expect(scenes[at].steps?.[0]?.id).toBe("destaque-vencer-rosto")
    const ctx = { now: 0, narrative: { scenes } }
    let state: SessionState = { ...createSession({ roomCode: "TESTE1", sequenceId: "visao-geral", sceneIds: ids, now: 0 }), status: "running" }
    state = reduceHost(state, { type: "goto", index: at }, ctx).state
    state = reduceHost(state, { type: "next" }, ctx).state
    expect([state.index, state.step]).toEqual([at, 1])
    expect(toProjectorView(state, { scenes }, getEvidence).scene?.overview?.depth).toHaveLength(1)
    state = reduceHost(state, { type: "prev" }, ctx).state
    expect([state.index, state.step]).toEqual([at, 0])
    for (let i = 0; i < steps; i++) state = reduceHost(state, { type: "next" }, ctx).state
    expect([state.index, state.step]).toEqual([at, steps])
    state = reduceHost(state, { type: "next" }, ctx).state
    expect(state.index).toBe(at + 1)
  })
})
