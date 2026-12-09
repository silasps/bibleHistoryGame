import { describe, expect, it } from "vitest"
import { sequenceScenes, soloEtapaScenes } from "@/content"
import { getEtapa } from "../etapas"
import { ENFASES } from "../etapas/enfases"
import { ROOM_GAMES } from "../etapas/jogos"
import { isSchoolItem } from "../etapas/escola"
import { excerpts, items } from "."
import { CARTAO_JUNTO, CARTOES_REPETIDOS, FORA_DA_APRESENTACAO, MARCOS, OCULTOS_PADRAO, TEMAS } from "./roteiro"
import { semanaDaCena, topicosDoTema } from "./sequence"

describe("Rodada 7: a apresentação por temas", () => {
  const scenes = sequenceScenes("visao-geral")
  const ids = scenes.map((s) => s.id)
  const at = (id: string) => ids.indexOf(id)
  const cards = TEMAS.flatMap((t) => topicosDoTema(t.id).flatMap((tp) => tp.cards))

  it("cada cena do modo solo entra uma vez só na história completa (menos as aberturas de etapa)", () => {
    // Domiciano não tem slide: a imagem dele entra no de Patmos.
    const completa = sequenceScenes("visao-geral", []).map((s) => s.id)
    const junto = new Set(Object.keys(CARTAO_JUNTO).map((id) => `item-${id}`))
    const solo = soloEtapaScenes().map((s) => s.id).filter((id) => !/^etapa-\d+$/.test(id) && !junto.has(id))
    for (const id of solo) expect(completa.filter((x) => x === id), id).toHaveLength(1)
    expect(new Set(completa).size).toBe(completa.length)
    expect(completa.some((id) => /^etapa-\d+$/.test(id))).toBe(false)
  })

  it("Organizar (autor, 09/12/2026): o que ele tira fica oculto, não some; a sala mostra só o que está marcado", () => {
    const completa = sequenceScenes("visao-geral", []).map((s) => s.id)
    for (const id of OCULTOS_PADRAO) {
      expect(completa, id).toContain(id)
      expect(ids, id).not.toContain(id)
    }
    expect(ids).toEqual(completa.filter((id) => !OCULTOS_PADRAO.has(id)))
    // Desmarcar um tópico renumera o tema e o tira da faixa do telão.
    const sem = sequenceScenes("visao-geral", [...OCULTOS_PADRAO, "item-noe"])
    const diluvio = sem.find((s) => s.id === "item-diluvio")!
    expect(diluvio.overview?.tema).toMatchObject({ id: "o-mundo-se-afasta", n: 1, ocultos: ["item-noe"] })
    expect(topicosDoTema("o-mundo-se-afasta", diluvio.overview?.tema?.ocultos).map((t) => t.sceneId)).not.toContain("item-noe")
    // O jogo de Nínive roda uma vez só, mesmo com Amós de volta.
    const comAmos = sequenceScenes("visao-geral", [...OCULTOS_PADRAO].filter((id) => id !== "item-amos"))
    expect(comAmos.filter((s) => s.game?.id === "ninive").map((s) => s.id)).toEqual(["destaque-ninive"])
  })

  it("cada item da linha do tempo da escola aparece como imagem em exatamente um tópico", () => {
    const mostrado = (id: string) => !FORA_DA_APRESENTACAO.has(id) || id in CARTAO_JUNTO
    for (const i of items.filter((i) => isSchoolItem(i.id) && mostrado(i.id))) expect(cards.filter((c) => c.key === i.id), i.id).toHaveLength(CARTOES_REPETIDOS.has(i.id) ? 2 : 1)
    // Os que o autor tirou não aparecem (menos os que entram no slide de outro, como Domiciano com Patmos).
    for (const id of FORA_DA_APRESENTACAO) if (!mostrado(id)) expect(cards.some((c) => c.key === id), id).toBe(false)
    for (const [id, host] of Object.entries(CARTAO_JUNTO)) {
      const tp = TEMAS.flatMap((t) => topicosDoTema(t.id)).find((x) => x.cards.some((c) => c.key === id))
      expect(tp?.sceneId, id).toBe(`item-${host}`)
    }
  })

  it("cada tema tem de 1 a 6 tópicos (ou só o título), no máximo 7 imagens, e o título de cada imagem cabe numa linha", () => {
    // Só o título (autor, 09/12/2026): "Entre os Testamentos", tudo sendo preparado para a plenitude dos tempos.
    const soTitulo = new Set(["entre-os-testamentos"])
    expect(TEMAS.filter((t) => topicosDoTema(t.id).length === 0).map((t) => t.id)).toEqual([...soTitulo])
    for (const t of TEMAS) {
      const tp = topicosDoTema(t.id)
      if (!soTitulo.has(t.id)) expect(tp.length, t.id).toBeGreaterThan(0)
      else expect(t.introTexto, t.id).toBeTruthy()
      expect(tp.length, t.id).toBeLessThanOrEqual(6)
      expect(tp.flatMap((x) => x.cards).length, t.id).toBeLessThanOrEqual(7)
    }
    for (const c of cards) expect(c.label.length, c.label).toBeLessThanOrEqual(32)
  })

  it("as semanas vêm em ordem, e cada uma termina no seu C&N, depois do versículo e da pista dela", () => {
    expect(TEMAS.map((t) => t.week)).toEqual([...TEMAS.map((t) => t.week)].sort((a, b) => a - b))
    for (let w = 1; w <= 11; w++) {
      const first = at(`tema-${TEMAS.find((t) => t.week === w)!.id}`)
      const cn = at(`pausa-s${w}-carater-natureza`)
      expect(cn, `semana ${w}`).toBeGreaterThan(first)
      const nextWeek = TEMAS.find((t) => t.week === w + 1)
      expect(cn + 1, `semana ${w}`).toBe(nextWeek ? at(`tema-${nextWeek.id}`) : at("linha-final"))
      expect(at(`pista-${String(w).padStart(2, "0")}`), `semana ${w}`).toBeLessThan(cn)
      expect(semanaDaCena(`pausa-s${w}-carater-natureza`)).toBe(w)
    }
  })

  it("na Próxima, primeiro a imagem do tópico, depois o jogo da Etapa 1 e a cruz", () => {
    expect(ids.slice(at("tema-o-comeco"), at("tema-o-comeco") + 4)).toEqual(["tema-o-comeco", "topico-criacao", "item-criacao", "topico-adao-eva"])
    expect(at("item-morte-ressurreicao")).toBe(at("topico-morte-ressurreicao") + 1)
    // As cenas de jogo da Etapa 1 e a cruz não têm o tema: o jogo ocupa o telão.
    for (const id of ["item-criacao", "item-adao-eva", "jogo-arvore", "item-queda", "item-morte-ressurreicao"]) expect(scenes[at(id)].overview?.tema, id).toBeUndefined()
  })

  it("todos os jogos, as ênfases e os marcos estão na apresentação (na história completa)", () => {
    const completa = sequenceScenes("visao-geral", [])
    for (const g of ROOM_GAMES) expect(completa.some((s) => s.game?.id === g.id && s.overview?.tema), g.id).toBe(true)
    for (const id of ["criacao", "jardim", "arvore", "queda", "vestes", "fora", "cruz"]) expect(scenes.some((s) => s.game?.id === id), id).toBe(true)
    for (const e of ENFASES) expect(completa.some((s) => s.overview?.enfaseId === e.id && s.overview.tema), e.id).toBe(true)
    expect(MARCOS.size).toBe(18)
    for (const m of MARCOS) expect(cards.find((c) => c.key === m)?.marco, m).toBe(true)
  })

  it("o tópico mostra a imagem na sua vez: o título começa em 0, e cada tópico conta mais um", () => {
    for (const t of TEMAS) {
      expect(scenes[at(`tema-${t.id}`)].overview?.tema).toMatchObject({ id: t.id, n: 0 })
      topicosDoTema(t.id).forEach((tp, k) => expect(scenes[at(tp.sceneId)].overview?.tema, tp.sceneId).toMatchObject({ id: t.id, n: k + 1 }))
    }
  })

  it("“Jesus” por extenso só nos temas da semana 8 em diante (depois de Gl 4:4)", () => {
    for (const t of TEMAS.filter((t) => t.week < 8)) {
      expect(t.title).not.toMatch(/Jesus/)
      for (const tp of topicosDoTema(t.id)) for (const c of tp.cards) expect(c.label, t.id).not.toMatch(/Jesus/)
    }
    // No modo solo, o fecho (Gl 4:4) continua no Aprofundar de Herodes, o último do Antigo Testamento.
    const herodes = getEtapa(13)!.beats.find((b) => b.id === "plenitude")
    expect(herodes?.afterItemId).toBe("herodes")
  })

  it("mistério até a chegada de Jesus: os textos dos selos das semanas 1 a 7 não o nomeiam (autor, 08/12/2026)", async () => {
    const { getWeekConnection } = await import("@/content/released/overview")
    for (let w = 1; w <= 7; w++) {
      const blocks = getWeekConnection(w)?.blocks ?? []
      expect(blocks.length, `semana ${w}`).toBeGreaterThan(0)
      for (const b of blocks) expect(JSON.stringify(b), `semana ${w}`).not.toMatch(/Jesus|Cristo|\bFilho\b/)
    }
  })

  it("os títulos são curtos, sem travessão, e a frase de abertura de cada semana é do resumo do autor", () => {
    for (const t of TEMAS) {
      expect(t.title, t.id).not.toContain("—")
      if (t.intro) expect(excerpts.find((e) => e.id === t.intro)?.stageLine, t.id).toBeTruthy()
    }
    const weeksWithIntro = new Set(TEMAS.filter((t) => t.intro).map((t) => t.week))
    expect(weeksWithIntro.size).toBe(10) // a semana 11 ganha a frase quando chegar o resumo
  })
})
