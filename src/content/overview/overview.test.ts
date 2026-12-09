import { describe, expect, it } from "vitest"
import { allWeekConnections } from "../released/overview"
import { sequenceScenes, soloEtapaScenes } from "@/content"
import { getEtapa } from "../etapas"
import { getSlot } from "../reflections"
import { slideLineFor } from "./sequence"
import { topicosDaCena, validateTopicos } from "./topicos"
import {
  excerpts,
  formatSpan,
  getItem,
  items,
  itemsOfWeek,
  stageLineForItem,
  validateOverview,
  weekIntroExcerpts,
  weeks,
} from "."

describe("visão geral (material do autor)", () => {
  it("passa na validação de integridade", () => {
    expect(validateOverview()).toEqual([])
  })

  it("tem as 11 semanas, com material nas semanas 1 a 7", () => {
    expect(weeks.map((w) => w.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(weeks.filter((w) => w.status === "com_material").map((w) => w.week)).toEqual([1, 2, 3, 4, 5, 6, 7])
    // Semanas 8–11: itens da linha do tempo da escola, ainda sem o resumo do autor.
    expect(items.filter((i) => i.week >= 8).length).toBeGreaterThanOrEqual(29)
  })

  it("segue a ordem da história no mesmo ano: Criação, Adão e Eva, Queda", () => {
    expect(itemsOfWeek(1).slice(0, 3).map((i) => i.id)).toEqual(["criacao", "adao-eva", "queda"])
  })

  it("usa as datas do Manual", () => {
    expect(formatSpan(getItem("abraao")!)).toBe("2166–1991 a.C.")
    expect(formatSpan(getItem("criacao")!)).toBe("± 4000 a.C.")
    expect(formatSpan(getItem("exodo")!)).toBe("1446 a.C.")
  })

  it("ordena cronologicamente", () => {
    const w1 = itemsOfWeek(1).map((i) => i.id)
    expect(w1.indexOf("criacao")).toBeLessThan(w1.indexOf("diluvio"))
    expect(w1.indexOf("migracao-egito")).toBeLessThan(w1.indexOf("exodo"))
  })

  it("linhas de palco respeitam o orçamento e nunca usam “PRD”", () => {
    for (const e of excerpts) {
      if (e.stageLine) expect(e.stageLine.length).toBeLessThanOrEqual(140)
      expect(`${e.text} ${e.stageLine ?? ""}`).not.toMatch(/\bPRD\b/)
    }
  })

  it("cada semana com material tem abertura e itens com linha do autor", () => {
    for (const w of [1, 2, 3, 4, 5]) {
      expect(weekIntroExcerpts(w).length).toBeGreaterThan(0)
      const withLine = itemsOfWeek(w).filter((i) => stageLineForItem(i.id))
      expect(withLine.length).toBeGreaterThan(itemsOfWeek(w).length / 2)
    }
  })

  it("trecho com fato em revisão nunca vira linha de palco", () => {
    for (const i of items) expect(stageLineForItem(i.id)?.pendingFact, i.id).toBeUndefined()
  })

  it("ids dos itens não colidem com as rotas da jornada", () => {
    for (const i of items) expect(i.id).not.toBe("pista")
  })

  it("todo item da jornada tem passagem para o dossiê", () => {
    // Itens só históricos (Nero, Roma queimada…) dizem a fonte em vez da passagem.
    for (const i of items) expect(i.refs.length > 0 || !!i.historico, i.id).toBe(true)
  })

  it("toda semana com material tem o texto NAA do versículo para memorizar", () => {
    for (const w of weeks.filter((w) => w.status === "com_material")) expect(w.memoryVerseText?.length, `semana ${w.week}`).toBe(w.memoryVerse.length)
  })

  it("PRD do autor fica só no módulo server-only", () => {
    const connections = allWeekConnections()
    expect(connections.map((c) => c.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    // Semanas com parágrafo "PRD -" próprio: o texto não está nos trechos públicos do resumo.
    // Nas outras (3, 6, 7, 8, 9 e 10), o autor pediu a breve explicação do corpo do resumo (03/12/2026).
    const doCorpo = new Set([3, 6, 7, 8, 9, 10])
    for (const c of connections.filter((c) => !doCorpo.has(c.week))) for (const b of c.blocks) for (const e of excerpts) expect(e.text).not.toContain(b)
    for (const c of connections) expect(c.blocks.length, `semana ${c.week}`).toBeGreaterThan(0)
  })
})

describe("tópicos para falar (só no painel)", () => {
  const scenes = sequenceScenes("visao-geral")
  // As aberturas de etapa ficam no modo solo; na apresentação, o 1º tema de cada semana usa os tópicos delas.
  const openingIds = new Set(soloEtapaScenes().filter((s) => s.overview?.role === "abertura").map((s) => s.id))

  it("cada tópico aponta um trecho do resumo, cabe no quadro e não fala do PRD", () => {
    expect(validateTopicos(new Set(items.map((i) => i.id)), openingIds)).toEqual([])
  })

  it("semanas 8 a 10: todo slide tem frase no telão, e o versículo do plano não vira frase", () => {
    const week8 = excerpts.filter((e) => e.week === 8)
    expect(week8.length).toBeGreaterThan(10)
    for (const id of [...getEtapa(14)!.itemIds, ...getEtapa(15)!.itemIds, ...getEtapa(16)!.itemIds]) expect(slideLineFor(id), id).toBeTruthy()
    const frases = excerpts.filter((e) => e.week >= 8).map((e) => e.stageLine ?? "")
    expect(frases.some((f) => /ressuscitou, como tinha dito|receberão poder|reconciliados com Deus/i.test(f))).toBe(false)
    const jesus = scenes.find((s) => s.id === "item-jesus")!
    const t = topicosDaCena(jesus)
    expect(t.proprios).toBe(true)
    expect(t.linhas.some((l) => l.includes("Mc 10:45"))).toBe(true)
    expect(topicosDaCena(scenes.find((s) => s.id === "tema-a-plenitude-dos-tempos")!).linhas[0]).toContain("Ele chegou")
  })

  it("semana 10: cada slide da Etapa 16 tem a sua frase, e a explicação de Rm 5:10 fica só no PRD", () => {
    const ids = getEtapa(16)!.itemIds
    const linhas = ids.map((id) => slideLineFor(id))
    expect(new Set(linhas).size, "uma frase diferente por slide").toBe(ids.length)
    expect(slideLineFor("timoteo")).toMatch(/um jovem chamado Timóteo/)
    expect(slideLineFor("prisao-roma")).toMatch(/Epístolas da Prisão/)
    expect(excerpts.find((e) => e.id === "r10-romanos")!.stageLine).toBeUndefined()
    // Romanos é escrita na 3ª viagem, antes de Roma (Rm 15:23–25): versículo e pista depois dela, antes da prisão.
    const at = (id: string) => scenes.findIndex((s) => s.id === id)
    // Paulo num slide só (autor, 09/12/2026): o versículo vem logo depois dele.
    expect(at("item-templo-artemis")).toBe(-1)
    expect(at("versiculo-10")).toBe(at("item-ministerio-paulo") + 1)
    expect(at("pista-10")).toBe(at("versiculo-10") + 1)
    expect(at("pista-10")).toBeLessThan(at("item-roma-queimada"))
    expect(topicosDaCena(scenes.find((s) => s.id === "tema-paulo")!).linhas[0]).toContain("inimigo declarado")
    for (const s of scenes.filter((s) => s.overview?.etapa === 16)) {
      for (const l of topicosDaCena(s).linhas) expect(l, s.id).not.toMatch(/segurança duradoura|não abandonará/)
    }
    // C&N do documento dele (07/12/2026): só o nome e a referência, nunca o relato pessoal.
    const cn = getSlot("s10-carater-natureza")?.cn ?? []
    expect(cn.map((a) => `${a.tipo}:${a.nome}`)).toEqual(["natureza:Soberano sobre a história", "carater:Um Deus presente na sua própria história"])
  })

  it("slides sem tópicos próprios usam as frases do resumo; versículo e pista não têm tópicos", () => {
    const criacao = scenes.find((s) => s.id === "item-criacao")!
    const t = topicosDaCena(criacao)
    expect(t.proprios).toBe(false)
    expect(t.linhas).toContain(stageLineForItem("criacao")!.stageLine)
    for (const s of scenes.filter((s) => s.overview?.role === "versiculo" || s.overview?.role === "pista")) {
      expect(topicosDaCena(s).linhas).toEqual([])
    }
  })
})

describe("textos do autor na tela", () => {
  it("nenhum texto das cenas usa travessão (o resumo do autor não usa)", () => {
    const json = JSON.stringify(sequenceScenes("visao-geral"))
    expect(json.match(/.{40}—.{20}/g) ?? []).toEqual([])
    for (const e of excerpts) expect(`${e.text} ${e.stageLine ?? ""}`, e.id).not.toContain("—")
  })
})

describe("profetas: em que reino profetizam", () => {
  it("cada profeta diz se é Israel (Norte), Judá (Sul) ou o exílio", () => {
    const reino = (id: string) => getItem(id)?.reino
    for (const id of ["elias", "eliseu", "amos", "oseias", "jonas"]) expect(reino(id), id).toBe("norte")
    for (const id of ["isaias", "joel", "miqueias", "jeremias", "sofonias", "habacuque"]) expect(reino(id), id).toBe("sul")
    for (const id of ["ezequiel", "daniel"]) expect(reino(id), id).toBe("exilio")
  })
})
