import { guestsOf, presentableEtapas, prdMoments, slideItemsOfEtapa, type Etapa } from "../etapas"
import { beatContent } from "../etapas/beat-content"
import { enfaseDoItem, enfaseDoMomento, enfaseSeconds } from "../etapas/enfases"
import { FALAS } from "../etapas/falas"
import { isFilled, reflectionSlots, type ReflectionSlot } from "../reflections"
import { formatRef, formatRefs } from "../refs"
import type { EpisodeInput, EvidenceInput, SceneInput } from "../schema"
import { excerpts, excerptsForItem, getItem, getWeek, stageLineForItem, weeks, type ResumoExcerpt } from "."
import { aprofundarDe } from "./aprofundar"
import { FECHAMENTO, LINHA_FINAL, LINHA_INICIO } from "./fechamento"
import { mapaDoItem } from "./mapas"

// Monta a apresentação "Visão Geral da Bíblia" a partir APENAS do material do
// autor: linha do tempo (ordem e datas) + resumo (linhas e profundidade) +
// versículo da semana + os espaços de reflexão dele. A história corre por
// etapas; o versículo de cada semana entra depois do item em que o texto acontece.

export const OVERVIEW_EPISODE_ID = "visao-geral"
const pad = (n: number) => String(n).padStart(2, "0")
export const weekEvidenceId = (week: number) => `ev-semana-${pad(week)}`

/** Linhas extras do resumo para o apresentador "aprofundar" (até 8). */
function depthSteps(lines: { id: string; stageLine?: string; pendingFact?: string }[]) {
  return lines
    .filter((e) => e.stageLine && !e.pendingFact)
    .slice(0, 8)
    .map((e) => ({ id: e.id, label: "Do resumo", text: e.stageLine! }))
}

/** Linhas de "Aprofundar" escritas a partir do material do autor (rascunhos em aprofundar.ts). */
function extraSteps(itemId: string) {
  return (aprofundarDe(itemId)?.passos ?? []).map((l, i) => ({ id: `${itemId}-ap-${i + 1}`, label: "Aprofundar", text: l.text }))
}

const usable = (id: string) => excerptsForItem(id).filter((e) => e.stageLine && !e.pendingFact)

/**
 * Uma frase diferente por slide, só com trechos do autor. Os itens com menos
 * opções escolhem primeiro; cada um fica com o trecho que já tinha, se ninguém
 * o usou, ou com o mais específico ainda livre. Quem fica sem trecho livre usa a
 * linha principal do "Aprofundar" ou se junta ao vizinho que tem a mesma frase.
 */
function assignLines() {
  const order = presentableEtapas.flatMap((e) => slideItemsOfEtapa(e.n).map((i) => i.id))
  const picked = new Map<string, ResumoExcerpt>()
  const used = new Set<string>()
  const byNeed = [...order].sort((a, b) => usable(a).length - usable(b).length || order.indexOf(a) - order.indexOf(b))
  const homeWeek = (id: string) => getItem(id)?.week
  for (const id of byNeed) {
    const cands = usable(id)
    const ap = aprofundarDe(id)
    if (!cands.length || (ap?.principal && (ap.principalPrimeiro || !cands.some((c) => !used.has(c.id))))) continue
    const current = stageLineForItem(id)
    const free = cands
      .filter((c) => !used.has(c.id))
      .sort((a, b) => a.itemIds.length - b.itemIds.length || Number(b.week === homeWeek(id)) - Number(a.week === homeWeek(id)))
    const pick = current && !used.has(current.id) ? current : free[0]
    if (!pick) continue
    picked.set(id, pick)
    used.add(pick.id)
  }
  // Sem trecho livre: junta com o vizinho da mesma etapa que tem uma frase em comum.
  const mergeInto = new Map<string, string>()
  for (const e of presentableEtapas) {
    const ids = slideItemsOfEtapa(e.n).map((i) => i.id)
    ids.forEach((id, i) => {
      if (picked.has(id) || aprofundarDe(id)?.principal) return
      const cands = new Set(usable(id).map((c) => c.id))
      const prev = ids[i - 1]
      const next = ids[i + 1]
      if (prev && picked.get(prev) && cands.has(picked.get(prev)!.id) && !mergeInto.has(prev)) mergeInto.set(id, prev)
      else if (next && picked.get(next) && cands.has(picked.get(next)!.id)) {
        mergeInto.set(next, id)
        picked.set(id, picked.get(next)!)
      }
    })
  }
  return { picked, mergeInto }
}

const LINES = assignLines()
/** Trechos que já são a frase principal de algum slide: não se repetem no "Aprofundar" de outro. */
const MAIN_LINES = new Set([...LINES.picked.values()].map((e) => e.id))

/** Frase de palco do slide de um item (a mesma regra da apresentação, também usada no solo). */
export function slideLineFor(itemId: string): string | undefined {
  return LINES.picked.get(itemId)?.stageLine ?? aprofundarDe(itemId)?.principal?.text ?? stageLineForItem(itemId)?.stageLine
}

/** Momento (fala do autor ou rascunho) como linhas do "Aprofundar" do slide do tópico. */
function beatSteps(b: Etapa["beats"][number]) {
  const c = beatContent(b)
  const lines = [c.stageLine, ...c.steps].filter((t): t is string => !!t)
  return lines.map((text, i) => ({ id: `${b.id}-${i + 1}`, label: c.origem === "fala" ? `Da sua fala · ${b.label}` : `Aprofundar · ${b.label}`, text }))
}

/** Momento com slide próprio (ex.: o arco-íris depois do Dilúvio). */
function beatScene(b: Etapa["beats"][number], extra: Etapa["beats"], week: number, etapaN: number): SceneInput {
  const c = beatContent(b)
  const own = c.steps.map((text, i) => ({ id: `${b.id}-${i + 1}`, label: c.origem === "fala" ? "Da sua fala" : "Aprofundar", text }))
  const steps = [...own, ...extra.flatMap(beatSteps)]
  const enfase = enfaseDoMomento(b.id)
  return {
    id: `momento-${b.id}`,
    type: b.pause ? "presenter_pause" : "historical_context",
    title: b.label,
    perspective: "historical_observer",
    visual: "timeline",
    illumination: b.pause ? 0.35 : 0.55,
    overview: { role: "beat", week, etapa: etapaN, beatId: b.id, stageLine: c.stageLine, enfaseId: enfase?.id },
    steps: steps.length ? steps : undefined,
    presenterCue: b.pause ? "pausa" : "historia",
    // Rodada 6: slide comum ~10 s; ênfase para jovens, o tempo da ênfase.
    estimatedSeconds: enfase ? enfaseSeconds(enfase) : b.pause ? 45 : 10,
  }
}

function slotScene(slot: ReflectionSlot, week?: number, etapa?: number): SceneInput {
  const filled = isFilled(slot)
  const role = slot.position.kind === "abertura" ? "abertura" : slot.position.kind === "conclusao" ? "conclusao" : "reflexao"
  return {
    id: `pausa-${slot.id}`,
    type: "reflection",
    title: slot.label,
    perspective: "investigator",
    visual: "timeline",
    fxCue: "embers",
    illumination: 0.5,
    audiencePrompt: filled ? slot.pergunta : undefined,
    reflection: { prompts: [slot.pergunta ?? "Pausa"] },
    overview: { role, week, etapa, slotId: slot.id, stageLine: slot.pergunta },
    presenterCue: "pausa",
    // Rodada 6: abertura e conclusão (textos do autor) 45 s. O C&N fica com a linha do trecho em destaque
    // e, junto dele, a revelação pessoal da semana (autor, 03/12/2026): 25 s.
    estimatedSeconds: role === "reflexao" ? 25 : 45,
  }
}

// Rodada 6: os slides de revelação pessoal saem da apresentação (o autor fala dela nas ênfases).
// Os espaços continuam para a Área de preparação e a folha de notas.
const slotFor = (pred: (s: ReflectionSlot) => boolean) =>
  reflectionSlots.filter((s) => s.scope !== "jogo" && !(s.position.kind === "semana" && s.position.moment === "revelação-pessoal") && pred(s))

/** A ordem das pistas no fio do plano (uma por semana, depois do último versículo dela). */
const clueOrder = [...new Set(prdMoments.filter((p) => p.refIndex === getWeek(p.week)!.memoryVerse.length - 1).map((p) => p.week))]
const clueNumber = (week: number) => clueOrder.indexOf(week) + 1

function verseScene(week: number, refIndex: number, etapa: number, knot: number): SceneInput {
  const w = getWeek(week)!
  return {
    id: w.memoryVerse.length > 1 ? `versiculo-${pad(week)}-${refIndex + 1}` : `versiculo-${pad(week)}`,
    type: "presenter_pause",
    title: `Versículo do plano · ${formatRef(w.memoryVerse[refIndex], "long")}`,
    perspective: "investigator",
    visual: "seed-thread",
    fxCue: "seed-thread",
    illumination: 0.25,
    audiencePrompt: "Guarde este versículo.",
    overview: { role: "versiculo", week, refIndex, etapa, knot },
    presenterCue: "conexao",
    estimatedSeconds: 20,
  }
}

function clueScene(week: number, etapa: number): SceneInput {
  return {
    id: `pista-${pad(week)}`,
    type: "evidence_unlock",
    title: `Pista ${clueNumber(week)} do plano`,
    perspective: "investigator",
    visual: "sealed-scroll",
    fxCue: "seal",
    illumination: 0.55,
    stage: { showRefsAfterRelease: true },
    audiencePrompt: "Sua pista será aberta pelo apresentador.",
    releases: weekEvidenceId(week),
    overview: { role: "pista", week, etapa },
    presenterCue: "conexao",
    estimatedSeconds: 20,
  }
}

const isLastVerse = (m: { week: number; refIndex: number }) => m.refIndex === getWeek(m.week)!.memoryVerse.length - 1

function etapaScenes(etapa: Etapa): SceneInput[] {
  // Linha de abertura: trechos sem item do resumo. Frases que falam em "semana" ficam de fora da tela.
  const intro = etapa.intros
    .map((id) => excerpts.find((e) => e.id === id)!)
    .filter((e) => !e.pendingFact && !/semana/i.test(e.stageLine ?? ""))
  const lead = intro.find((e) => e.stageLine)
  const opening: SceneInput = {
    id: `etapa-${pad(etapa.n)}`,
    type: "cinematic_intro",
    title: `Etapa ${etapa.n} · ${etapa.title}`,
    perspective: "historical_observer",
    visual: "timeline",
    fxCue: "stars",
    illumination: 0.4,
    audiencePrompt: `Etapa ${etapa.n}: ${etapa.title}`,
    overview: { role: "abertura", etapa: etapa.n, stageLine: lead?.stageLine },
    steps: depthSteps(intro.filter((e) => e !== lead)),
    presenterCue: "historia",
    // Roteiro de 45 min: a abertura é só a transição de etapa.
    estimatedSeconds: 5,
  }

  const scenes: SceneInput[] = [opening]
  const cluesHere: number[] = []
  const pushClue = (week: number) => {
    scenes.push(clueScene(week, etapa.n))
    cluesHere.push(week)
  }
  const slideItems = slideItemsOfEtapa(etapa.n)
  for (const item of slideItems) {
    // Item que virou parte do slide de um vizinho: os jogos, momentos e versículos dele seguem depois daquele slide.
    const host = LINES.mergeInto.get(item.id)
    const also = slideItems.filter((i) => LINES.mergeInto.get(i.id) === item.id).map((i) => i.id)
    if (!host) {
      // Roteiro de 45 min: os itens fora da lista da escola entram aqui (faixa da linha do tempo + "Aprofundar").
      const guests = [...also, item.id].flatMap((id) => guestsOf(etapa.n, id).map((g) => g.id))
      const group = [item.id, ...also, ...guests]
      // Momentos: viram linhas do tópico, menos os que o autor quer como slide (e os que vêm depois deles, que viram linhas desse slide).
      const itemBeats: Etapa["beats"] = []
      const slideBeats: { beat: Etapa["beats"][number]; extra: Etapa["beats"] }[] = []
      for (const b of etapa.beats.filter((b) => group.includes(b.afterItemId))) {
        if (b.slide) slideBeats.push({ beat: b, extra: [] })
        else (slideBeats.at(-1)?.extra ?? itemBeats).push(b)
      }
      const mainLine = slideLineFor(item.id)
      const mainId = LINES.picked.get(item.id)?.id
      // Slide com a linha principal na frente (principalPrimeiro): os trechos do resumo que são de outro
      // slide (ex.: Naum, no da Assíria) ficam só no slide deles, que vem depois na história.
      const others = group
        .flatMap((id) => excerptsForItem(id).filter((e) => !aprofundarDe(id)?.principalPrimeiro || group.includes(e.itemIds[0])))
        .filter((e, i, all) => e.id !== mainId && !MAIN_LINES.has(e.id) && all.findIndex((x) => x.id === e.id) === i)
      const game = etapa.games.find((g) => group.includes(g.itemId) && g.on === "item")
      const mapa = mapaDoItem(item.id)
      // Ênfase para jovens: os passos dela vêm antes dos outros "Aprofundar", e o slide ganha o tempo da ênfase.
      const enfase = group.map(enfaseDoItem).find((e) => e !== undefined)
      const enfaseSteps = (enfase?.passos ?? []).map((p, i) => ({ id: `${enfase!.id}-enfase-${i + 1}`, label: `Ênfase · ${p.rotulo}`, text: p.text }))
      scenes.push({
        id: `item-${item.id}`,
        type: "historical_context",
        title: [item, ...[...also, ...guests].map((id) => getItem(id)!)].map((i) => i.label).join(" · "),
        perspective: "historical_observer",
        visual: "timeline",
        illumination: 0.55,
        overview: { role: "item", week: item.week, etapa: etapa.n, itemId: item.id, alsoItemIds: also.length + guests.length ? [...also, ...guests] : undefined, mapa, stageLine: mainLine, enfaseId: enfase?.id },
        // Os momentos (suas falas e os rascunhos) viram linhas do "Aprofundar" do tópico: você toca no assunto se quiser.
        steps: [...enfaseSteps, ...depthSteps(others), ...group.flatMap(extraSteps), ...itemBeats.flatMap(beatSteps)],
        game: game && { id: game.id, kind: game.kind, title: game.title, max: game.max, startable: game.aoVivo, pontos: game.pontos },
        presenterCue: "historia",
        // Jogo ao vivo: a estimativa só soma quando o apresentador marca "vou jogar ao vivo" (Área de preparação).
        // Rodada 6: slide comum ~10 s; ênfase, o tempo dela; jogos da Etapa 1, a parada de ~20 s.
        estimatedSeconds: game && !game.aoVivo ? game.seconds : enfase ? enfaseSeconds(enfase) : 10,
      })
      for (const { beat, extra } of slideBeats) scenes.push(beatScene(beat, extra, item.week, etapa.n))
    }
    // O versículo do plano vem logo depois do item, na hora em que é dito na história (antes dos jogos "depois").
    // A pista da semana vem logo depois do último versículo dela; se o item tem jogos "depois", fecha o bloco do item.
    const depois = etapa.games.filter((g) => g.itemId === item.id && g.on === "depois")
    const pending: number[] = []
    for (const p of prdMoments.filter((m) => m.etapa === etapa.n && m.afterItemId === item.id)) {
      scenes.push(verseScene(p.week, p.refIndex, etapa.n, p.knot))
      if (!isLastVerse(p) || p.clueAfterItemId) continue
      if (depois.length) pending.push(p.week)
      else pushClue(p.week)
    }
    for (const g of depois) {
      scenes.push({
        id: `jogo-${g.id}`,
        type: "historical_context",
        title: g.title ?? item.label,
        perspective: "historical_observer",
        visual: "timeline",
        illumination: 0.5,
        overview: { role: "jogo", week: item.week, etapa: etapa.n, stageLine: g.fala && FALAS[g.fala].stageLine },
        game: { id: g.id, kind: g.kind, title: g.title, max: g.max, startable: false, pontos: g.pontos },
        optional: g.optional,
        presenterCue: "historia",
        estimatedSeconds: g.seconds,
      })
    }
    pending.forEach(pushClue)
    // Pista que a âncora pediu para depois deste item (ex.: a da semana 9 depois de Pentecostes).
    for (const m of prdMoments.filter((m) => m.clueAfterItemId === item.id && isLastVerse(m))) pushClue(m.week)
  }
  // Espaços do autor (C&N e revelação pessoal) das semanas cuja pista abriu nesta etapa.
  const pauses = cluesHere.flatMap((week) => slotFor((s) => s.position.kind === "semana" && s.position.week === week).map((s) => slotScene(s, week, etapa.n)))
  return [...scenes, ...pauses]
}

/** A linha do tempo vazia, em destaque, antes de a história começar (Rodada 6). Sem texto no telão. */
const linhaInicio: SceneInput = {
  id: "linha-inicio",
  type: "cinematic_intro",
  title: "A linha do tempo",
  perspective: "historical_observer",
  visual: "timeline",
  illumination: 0.3,
  overview: { role: "linha", linha: "vazia" },
  presenterCue: "historia",
  estimatedSeconds: LINHA_INICIO.seconds,
}

/** A linha inteira até hoje, abrindo o fechamento: todos os pontos, Jesus em destaque e "Hoje · 2026". */
const linhaFinal: SceneInput = {
  id: "linha-final",
  type: "cinematic_intro",
  title: "A linha do tempo até hoje",
  perspective: "historical_observer",
  visual: "timeline",
  illumination: 0.45,
  overview: { role: "linha", linha: "final" },
  steps: LINHA_FINAL.passos.map((l, i) => ({ id: `linha-final-${i + 1}`, label: "Da sua fala", text: l.text })),
  presenterCue: "conexao",
  estimatedSeconds: LINHA_FINAL.seconds,
}

/** Fechamento: o futuro, a nossa responsabilidade e o que já temos em Cristo (Rodada 6). */
const fechamento: SceneInput[] = FECHAMENTO.map((f) => ({
  id: `fechamento-${f.id}`,
  type: "presenter_pause",
  title: f.rotulo,
  perspective: "investigator",
  visual: "seed-thread",
  illumination: 0.4,
  overview: { role: "fechamento", fechamentoId: f.id, stageLine: f.frase?.text },
  // A primeira citação já aparece; as outras, com "Aprofundar". No painel, só a referência (o texto está na prévia).
  steps: f.citacoes.slice(1).map((c, i) => ({ id: `fechamento-${f.id}-${i + 2}`, label: "Aprofundar", text: formatRefs(c.refs, "long") })),
  presenterCue: "conexao",
  estimatedSeconds: f.seconds,
}))

/**
 * Pontos da linha em destaque no C&N de cada semana: os tópicos apresentados
 * desde o C&N anterior (a referência é a apresentação, não a linha do tempo
 * antiga). Quando dois C&N vêm juntos, o trecho se divide na pista de cada semana.
 */
function withPontos(list: SceneInput[]): SceneInput[] {
  const out = list.map((s) => ({ ...s, overview: s.overview && { ...s.overview } }))
  const all: string[] = []
  let pending: string[] = []
  const cut = new Map<number, number>()
  const isCn = (s?: SceneInput) => s?.overview?.role === "reflexao" && /-carater-natureza$/.test(s.overview.slotId ?? "")
  out.forEach((s, i) => {
    const o = s.overview
    if (o?.role === "item" && o.itemId) pending.push(o.itemId, ...(o.alsoItemIds ?? []))
    if (o?.role === "beat" && o.beatId) pending.push(`m-${o.beatId}`)
    if (o?.role === "pista" && o.week) cut.set(o.week, pending.length)
    if (!isCn(s) || isCn(out[i - 1])) return
    // Bloco de C&N seguidos: cada um fica com o trecho até a pista da sua semana; o último, com o resto.
    const block: SceneInput[] = []
    for (let j = i; isCn(out[j]); j++) block.push(out[j])
    let from = 0
    block.forEach((b, k) => {
      const to = k === block.length - 1 ? pending.length : Math.max(from, cut.get(b.overview!.week ?? 0) ?? pending.length)
      b.overview!.pontos = pending.slice(from, to)
      from = to
    })
    all.push(...pending)
    pending = []
    cut.clear()
  })
  all.push(...pending)
  for (const s of out) if (s.overview?.role === "linha" && s.overview.linha === "final") s.overview.pontos = [...new Set(all)]
  return out
}

const scenes: SceneInput[] = withPontos([
  ...slotFor((s) => s.position.kind === "abertura").map((s) => slotScene(s)),
  linhaInicio,
  ...presentableEtapas.flatMap(etapaScenes),
  linhaFinal,
  ...fechamento,
  ...slotFor((s) => s.position.kind === "conclusao").map((s) => slotScene(s)),
])

const presentableWeeks = weeks.filter((w) => w.status === "com_material")

const evidence: EvidenceInput[] = clueOrder.map((week) => {
  const w = getWeek(week)!
  return {
    id: weekEvidenceId(week),
    title: `Pista ${clueNumber(week)} do plano`,
    category: "promessa",
    actId: w.actId,
    refs: w.memoryVerse,
    lockedHint: `Abre depois do versículo ${formatRefs(w.memoryVerse, "long")}`,
    connection: { primary: "tema_redentivo", basis: w.memoryVerse },
    showClassification: false,
  }
})

export const overviewEpisode: EpisodeInput = {
  id: OVERVIEW_EPISODE_ID,
  actId: "ato-01",
  kind: "visao_geral",
  status: "esboco_editorial",
  order: 0,
  title: "Visão Geral da Bíblia",
  subtitle: "A partir dos resumos e linhas do tempo do autor",
  period: { label: "± 4000 a.C. em diante", approximate: false, debated: false },
  references: presentableWeeks.flatMap((w) => w.memoryVerse),
  theme: "A história da Bíblia contada por etapas",
  humanQuestion: `Etapas ${presentableEtapas[0]?.n}–${presentableEtapas.at(-1)?.n}`,
  authorSummary: { status: "em_revisao", source: "content/sources/dbs-2026 (resumos e linhas do tempo)" },
  manualRequirement: { status: "em_revisao", note: "Apresentação Visão Geral da Bíblia (Manual 11S): 30–45 min." },
  reviewStatus: "em_revisao",
  scenes,
  evidence,
}
