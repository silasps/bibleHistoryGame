import { etapaOfItem, getBeat, guestsOf, presentableEtapas, prdMoments, slideItemsOfEtapa, type Etapa } from "../etapas"
import { artFile } from "@/components/art/art-files"
import { beatContent } from "../etapas/beat-content"
import { enfaseDoItem, enfaseDoMomento, enfaseSeconds, getEnfase } from "../etapas/enfases"
import { FALAS } from "../etapas/falas"
import { isFilled, reflectionSlots, type ReflectionSlot } from "../reflections"
import { formatRef, formatRefs } from "../refs"
import type { EpisodeInput, EvidenceInput, SceneInput } from "../schema"
import { excerpts, excerptsForItem, formatSpan, getItem, getWeek, stageLineForItem, weeks, type ResumoExcerpt } from "."
import { aprofundarDe } from "./aprofundar"
import { DESTAQUES, EU_SOU, OBRAS, JOAO_ESCREVE, PERDER, profetaDoItem, QUEM_E_JESUS, REVELACAO, VENCER, type DestaqueId } from "./destaques"
import { LINHAS_AO_VIVO } from "./linhas-ao-vivo"
import { FECHAMENTO, LINHA_FINAL, LINHA_INICIO } from "./fechamento"
import { mapaDoItem } from "./mapas"
import { CARTAO_JUNTO, isMarco, OCULTOS_PADRAO, TEMAS, TEMPO_TEMA, type Tema } from "./roteiro"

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

/**
 * Fechamento: a nossa responsabilidade e o que já temos em Cristo (Rodada 6); depois da
 * conclusão, o futuro: Cristo voltará (Ap 22:20) fecha tudo (autor, 08/12/2026).
 */
const fechamentoScene = (f: (typeof FECHAMENTO)[number]): SceneInput => ({
  id: `fechamento-${f.id}`,
  type: "presenter_pause",
  title: f.rotulo,
  perspective: "investigator",
  visual: "seed-thread",
  illumination: 0.4,
  overview: { role: "fechamento", fechamentoId: f.id, stageLine: f.frase?.text },
  // A primeira citação já aparece; as outras, com "Aprofundar". No painel, só a referência (o texto está na prévia).
  // Depois, a frase dos chefões, a frase final do autor (o fecho) e a pergunta de reflexão dele, também com "Aprofundar".
  steps: [
    ...f.citacoes.slice(1).map((c, i) => ({ id: `fechamento-${f.id}-${i + 2}`, label: "Aprofundar", text: formatRefs(c.refs, "long") })),
    ...(f.chefoes ? [{ id: `fechamento-${f.id}-chefoes`, label: "Da sua fala", text: f.chefoes.text }] : []),
    ...(f.fecho ? [{ id: `fechamento-${f.id}-fecho`, label: "Da sua fala", text: f.fecho.text }] : []),
    ...(f.perguntaFinal ? [{ id: `fechamento-${f.id}-pergunta`, label: "Pergunta de reflexão", text: f.perguntaFinal.text }] : []),
    ...(f.obrigado ? [{ id: `fechamento-${f.id}-obrigado`, label: "Obrigado", text: `${f.obrigado.titulo} · QR code e ${f.obrigado.url.replace(/^https?:\/\//, "")}` }] : []),
  ],
  presenterCue: "conexao",
  estimatedSeconds: f.seconds,
})
const fechamento = FECHAMENTO.filter((f) => !f.depoisDaConclusao).map(fechamentoScene)
const fechoFinal = FECHAMENTO.filter((f) => f.depoisDaConclusao).map(fechamentoScene)

/**
 * Pontos da linha em destaque no C&N de cada semana: os tópicos apresentados
 * desde o C&N anterior (a referência é a apresentação, não a linha do tempo
 * antiga). Quando dois C&N vêm juntos, o trecho se divide na pista de cada semana.
 */
type ComPontos = Pick<SceneInput, "id" | "overview">
function withPontos<T extends ComPontos>(list: T[]): T[] {
  const out = list.map((s) => ({ ...s, overview: s.overview && { ...s.overview } }))
  const all: string[] = []
  let pending: string[] = []
  const cut = new Map<number, number>()
  const isCn = (s?: ComPontos) => s?.overview?.role === "reflexao" && /-carater-natureza$/.test(s.overview.slotId ?? "")
  out.forEach((s, i) => {
    const o = s.overview
    const add = (...ids: string[]) => ids.forEach((id) => !pending.includes(id) && pending.push(id))
    if (o?.role === "item" && o.itemId) add(o.itemId, ...(o.alsoItemIds ?? []))
    if (o?.role === "beat" && o.beatId) add(`m-${o.beatId}`)
    if (o?.role === "pista" && o.week) cut.set(o.week, pending.length)
    if (!isCn(s) || isCn(out[i - 1])) return
    // Bloco de C&N seguidos: cada um fica com o trecho até a pista da sua semana; o último, com o resto.
    const block: T[] = []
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

// A ordem por etapas (a de antes da Rodada 7): é a do modo solo, que continua igual.
const etapaOrder: SceneInput[] = [
  ...slotFor((s) => s.position.kind === "abertura").map((s) => slotScene(s)),
  linhaInicio,
  ...presentableEtapas.flatMap(etapaScenes),
  linhaFinal,
  ...fechamento,
  ...slotFor((s) => s.position.kind === "conclusao").map((s) => slotScene(s)),
  ...fechoFinal,
]

// ─── Rodada 7: a apresentação por temas (src/content/overview/roteiro.ts) ───

/** Cartão de um tópico no telão: imagem, título pequeno e data. Só conteúdo público. */
export interface TemaCard {
  /** Imagem de outra pasta (ex.: a cena do Nilo), no lugar da imagem do item. */
  arquivo?: string
  /** Só a imagem, sem ponto na faixa do tema (ex.: Josias junto de Ezequias, fora da ordem das datas). */
  semPonto?: boolean
  key: string
  label: string
  sub: string
  art: string
  color: NonNullable<ReturnType<typeof getItem>>["color"]
  marco: boolean
  /** Profetas: para quem e quando (src/content/overview/destaques.ts). */
  para?: string
}
/** Um tópico do tema: a cena dele, os cartões que aparecem e o que o painel precisa saber. */
export interface TemaTopico {
  sceneId: string
  cards: TemaCard[]
  /** Frase do resumo do autor (só no painel). */
  line?: string
  enfaseId?: string
  /** Jogo do tópico (o da cena ou o da cena que vem logo depois). */
  game?: string
  /** Versículo logo depois da imagem. */
  verse?: string
}

function itemCard(id: string): TemaCard | undefined {
  const i = getItem(id)
  if (!i) return undefined
  const pr = profetaDoItem(i.id)
  return { key: i.id, label: i.label, sub: formatSpan(i) || i.sub || "", art: i.art, color: i.color, marco: isMarco(i.id), para: pr ? `Para ${pr.para} · ${pr.quando}` : undefined }
}

/** Cartão dos destaques: a imagem de um item do mesmo tema. */
const DESTAQUE_ART: Record<DestaqueId, string> = {
  ninive: "jonas",
  sarca: "moises",
  "quem-e-jesus": "nascimento-jesus",
  "eu-sou": "ministerio-jesus",
  obras: "jesus",
  profetas: "isaias",
  vencer: "morte-ressurreicao",
  perder: "estevao",
  martirio: "martirio-paulo-pedro",
  // A imagem de João idoso (a mesma da Morte de João, quando ela chegar).
  "joao-escreve": "morte-joao",
  revelacao: "fim-nt",
}
function destaqueCard(id: DestaqueId): TemaCard {
  const host = getItem(DESTAQUE_ART[id])!
  const sub = id === "sarca" || id === "ninive" ? formatSpan(host) || host.sub || DESTAQUES[id].kicker : DESTAQUES[id].kicker
  return { key: `destaque-${id}`, label: DESTAQUES[id].title, sub, art: host.art, color: host.color, marco: false }
}

/** Cena de um destaque (só na apresentação): os passos do "Aprofundar" vão aparecendo um a um no telão. */
function destaqueScene(id: DestaqueId): SceneInput {
  const host = getItem(DESTAQUE_ART[id])!
  // O mapa dos profetas aparece inteiro (o autor só pincela); os outros, um passo por vez.
  const steps =
    id === "eu-sou"
      ? EU_SOU.map((d, k) => ({ id: `destaque-eu-sou-${k + 1}`, label: "Aprofundar", text: `“${d.text}” · ${formatRefs(d.refs, "short")}` }))
      : id === "obras"
        ? OBRAS.map((d, k) => ({ id: `destaque-obras-${k + 1}`, label: "Aprofundar", text: `${d.text} · ${formatRefs(d.refs, "short")}` }))
      : id === "quem-e-jesus"
        ? QUEM_E_JESUS.map((d, k) => ({ id: `destaque-quem-e-jesus-${k + 1}`, label: "Aprofundar", text: d.text }))
        : id === "vencer"
          ? [{ id: "destaque-vencer-rosto", label: "Aprofundar", text: VENCER.rosto.passo }, ...VENCER.passos.map((d, k) => ({ id: `destaque-vencer-${k + 1}`, label: "Aprofundar", text: d.text }))]
          : id === "perder"
            ? [
                { id: "destaque-perder-1", label: "Aprofundar", text: `${PERDER.convite} ${PERDER.lista.join(", ")}` },
                { id: "destaque-perder-2", label: "Aprofundar", text: `“${PERDER.citacao.text}” · ${formatRefs(PERDER.citacao.refs, "short")}` },
              ]
            : id === "joao-escreve"
              ? JOAO_ESCREVE.map((d, k) => ({ id: `destaque-joao-escreve-${k + 1}`, label: "Aprofundar", text: `${d.text} · ${formatRefs(d.refs, "short")}` }))
              : id === "revelacao"
                ? [...REVELACAO.eleE.map((d) => ({ ...d, text: `Ele é ${d.text}.` })), ...REVELACAO.fim].map((d, k) => ({ id: `destaque-revelacao-${k + 1}`, label: "Aprofundar", text: d.text }))
                : undefined
  return {
    id: `destaque-${id}`,
    type: "historical_context",
    title: DESTAQUES[id].title,
    perspective: "historical_observer",
    visual: "timeline",
    illumination: 0.5,
    overview: {
      role: "item",
      week: host.week,
      etapa: etapaOfItem(host.id)?.n,
      destaque: id,
      stageLine: id === "sarca" ? slideLineFor("moises") : id === "ninive" ? slideLineFor("jonas") : undefined,
      // Os pontos da linha do C&N: Jonas no jogo; no mapa, os profetas da semana 5 (os slides deles saíram).
      ...(id === "ninive"
        ? { itemId: "jonas" }
        : id === "profetas"
          ? { itemId: "amos", alsoItemIds: ["oseias", "isaias", "joel", "miqueias"] }
          : // O martírio é o ponto "Paulo e Pedro martirizados" na linha do C&N da semana 10.
            id === "martirio"
            ? { itemId: "martirio-paulo-pedro" }
            : {}),
    },
    // O jogo de Nínive vem com o destaque (antes ficava no slide de Amós, que saiu da apresentação).
    game: id === "ninive" ? etapaOrder.find((s) => s.game?.id === "ninive")?.game : undefined,
    steps,
    presenterCue: "historia",
    estimatedSeconds: DESTAQUES[id].seconds,
  }
}

function cardsOf(scene: SceneInput): TemaCard[] {
  const o = scene.overview!
  if (o.destaque) return [destaqueCard(o.destaque)]
  if (o.role === "beat" && o.beatId) {
    const b = getBeat(o.beatId)!
    const host = getItem(b.afterItemId)!
    return [{ key: `m-${b.id}`, label: b.label, sub: "", art: b.art, color: host.color, marco: false }]
  }
  const ids = [o.itemId, ...(o.alsoItemIds ?? [])].filter((id): id is string => !!id)
  // Na ordem da história quando todos têm data (ex.: Alexandre antes do Império Grego).
  const from = (id: string) => getItem(id)?.from
  const sorted = ids.every((id) => from(id) !== undefined) ? [...ids].sort((a, b) => from(a)! - from(b)!) : ids
  return sorted.map(itemCard).filter((c): c is TemaCard => !!c)
}

/** Os cartões do slide mais os dos itens que entram junto (ex.: Domiciano com João em Patmos). */
function comJuntos(scene: SceneInput): TemaCard[] {
  const own = cardsOf(scene)
  const juntos = Object.entries(CARTAO_JUNTO)
    .filter(([, host]) => scene.overview?.itemId === host)
    .map(([id]) => itemCard(id))
    .filter((c): c is TemaCard => !!c)
    // Sem ponto na faixa: a data dele fica fora da ordem do tema (Domiciano 81–96 antes de Patmos 97).
    .map((c) => ({ ...c, semPonto: true }))
  // A imagem do slide fica na frente (a maior); a que entra junto vem ao lado.
  return [...own, ...juntos]
}

/** Tempo do tópico (Rodada 7): de forma corrida; mais nos marcos e nas ênfases. */
function topicoSeconds(scene: SceneInput): number {
  const o = scene.overview!
  if (o.destaque) return DESTAQUES[o.destaque].seconds
  const cards = cardsOf(scene)
  const enfase = o.enfaseId ? getEnfase(o.enfaseId) : undefined
  if (enfase) {
    const main = enfase.nivel === "forte" ? TEMPO_TEMA.enfaseForte : TEMPO_TEMA.enfaseCurta
    return main + (cards[0]?.marco ? TEMPO_TEMA.marcoComEnfase : 0) + TEMPO_TEMA.comum * (cards.length - 1)
  }
  return cards.reduce((n, c) => n + (c.marco ? TEMPO_TEMA.marco : TEMPO_TEMA.comum), 0) || TEMPO_TEMA.comum
}

/** Só a imagem do tópico, antes da cena do jogo da Etapa 1 (ou da cruz): a Próxima seguinte abre o jogo. */
function topicoScene(itemId: string): SceneInput {
  const item = getItem(itemId)!
  return {
    id: `topico-${itemId}`,
    type: "historical_context",
    title: item.label,
    perspective: "historical_observer",
    visual: "timeline",
    illumination: 0.55,
    // Só a imagem, o título e a data (autor, 09/12/2026): a frase do resumo vem na cena seguinte, a do jogo.
    overview: { role: "item", week: item.week, etapa: etapaOfItem(itemId)?.n, itemId },
    presenterCue: "historia",
    estimatedSeconds: TEMPO_TEMA.comum,
  }
}

/** Etapa da história de um tópico do roteiro (para o clima da música e o tempo por etapa). */
function etapaDoTopico(cena: string): number | undefined {
  if (cena.startsWith("destaque-")) return etapaOfItem(DESTAQUE_ART[cena.slice("destaque-".length) as DestaqueId])?.n
  if (cena.startsWith("momento-")) return getBeat(cena.slice("momento-".length))?.etapa
  return etapaOfItem(cena.replace(/^(topico|item)-/, ""))?.n
}

/** O título do tema sozinho no centro do telão. */
function temaScene(tema: Tema): SceneInput {
  const intro = tema.intro ? excerpts.find((e) => e.id === tema.intro) : undefined
  return {
    id: `tema-${tema.id}`,
    type: "cinematic_intro",
    title: tema.title,
    perspective: "historical_observer",
    visual: "timeline",
    fxCue: "stars",
    illumination: 0.4,
    overview: { role: "tema", week: tema.week, etapa: tema.etapa ?? (tema.topicos[0] && etapaDoTopico(tema.topicos[0].cena)), tema: { id: tema.id, n: 0 }, stageLine: tema.introTexto ?? intro?.stageLine },
    presenterCue: "historia",
    estimatedSeconds: TEMPO_TEMA.titulo,
  }
}

/** A redenção de Manassés, na fala do autor (09/12/2026), no Aprofundar do slide dele. */
const MANASSES_REDENCAO = "Mas Manassés se arrepende, e o Senhor o perdoa."

const oldById = new Map([...etapaOrder, ...(Object.keys(DESTAQUES) as DestaqueId[]).map(destaqueScene)].map((s) => [s.id, s]))
const take = (id: string) => {
  const s = oldById.get(id)
  if (!s) throw new Error(`roteiro: cena inexistente ${id}`)
  return s
}
const temaTopicos = new Map<string, TemaTopico[]>()
const presentation: SceneInput[] = [...etapaOrder.slice(0, 2)]
for (const tema of TEMAS) {
  presentation.push(temaScene(tema))
  const list: TemaTopico[] = []
  tema.topicos.forEach((tp, k) => {
    const scene = tp.cena.startsWith("topico-") ? topicoScene(tp.cena.slice("topico-".length)) : take(tp.cena)
    // Autor (09/12/2026): o jogo do cesto vem antes da sarça. Nesta cena, o menino salvo no Nilo.
    if (scene.id === "item-moises") scene.overview = { ...scene.overview!, stageLine: FALAS["moises-protegido"].stageLine }
    // Autor (09/12/2026): "quero focar no Manassés: ele se arrepende e o Senhor perdoa" (2Cr 33:12–13).
    if (scene.id === "item-manasses" && !scene.steps?.some((s) => s.id === "manasses-redencao"))
      scene.steps = [{ id: "manasses-redencao", label: "Da sua fala", text: MANASSES_REDENCAO }, ...(scene.steps ?? [])]
    // A frase do slide na fala do autor, só ao vivo (semanas 9 a 11, 09/12/2026).
    const aoVivo = LINHAS_AO_VIVO[scene.id]
    if (aoVivo) scene.overview = { ...scene.overview!, stageLine: aoVivo.text }
    scene.overview = { ...scene.overview!, tema: { id: tema.id, n: k + 1 } }
    scene.estimatedSeconds = topicoSeconds(scene)
    const after = tp.depois.map(take)
    const game = scene.game ?? after.find((a) => a.game)?.game
    const verse = after.find((a) => a.overview?.role === "versiculo")
    list.push({
      sceneId: scene.id,
      cards:
        scene.id === "item-moises"
          ? cardsOf(scene).map((c) => ({ ...c, arquivo: artFile("cenas", "nilo") }))
          : // Autor (09/12/2026): Ezequias e Josias juntos, os dois reis que fazem reforma religiosa.
            scene.id === "item-ezequias"
            ? [...cardsOf(scene), { ...itemCard("josias")!, semPonto: true }]
            : comJuntos(scene),
      // A imagem antes do jogo não tem a frase no telão; no painel, ela continua.
      line: scene.overview.stageLine ?? (tp.cena.startsWith("topico-") ? slideLineFor(tp.cena.slice("topico-".length)) : undefined),
      enfaseId: scene.overview.enfaseId,
      game: game ? (game.title ?? game.id) : undefined,
      verse: verse?.title.replace(/^Versículo do plano · /, ""),
    })
    presentation.push(scene, ...after)
  })
  temaTopicos.set(tema.id, list)
  presentation.push(...tema.fim.map(take))
}
presentation.push(...etapaOrder.slice(etapaOrder.indexOf(linhaFinal)))
/**
 * Os tópicos de um tema, na ordem (cartões do telão e panorama do painel), sem os ocultos da sala
 * (`ocultos`: as cenas desmarcadas em "Organizar"; sem ela, os ocultos por padrão).
 */
export function topicosDoTema(temaId: string, ocultos?: readonly string[]): TemaTopico[] {
  const fora = ocultos ? new Set(ocultos) : OCULTOS_PADRAO
  return (temaTopicos.get(temaId) ?? []).filter((tp) => !fora.has(tp.sceneId))
}

type CenaDoRoteiro = Pick<SceneInput, "id" | "overview" | "game">
/**
 * A apresentação de uma sala: a história completa sem as cenas ocultas. Renumera os tópicos de
 * cada tema (o telão conta só os que aparecem), anota no tema quais tópicos dele estão ocultos e
 * refaz os pontos das linhas do C&N e da linha final com o que a sala mostra.
 */
export function aplicarOcultos<T extends CenaDoRoteiro>(list: T[], ocultos: ReadonlySet<string>): T[] {
  const porTema = new Map<string, string[]>()
  for (const s of list) {
    const t = s.overview?.tema
    if (t && t.n > 0 && ocultos.has(s.id)) porTema.set(t.id, [...(porTema.get(t.id) ?? []), s.id])
  }
  const n = new Map<string, number>()
  const visiveis = list.filter((s) => !ocultos.has(s.id))
  // Um jogo que mudou de slide (ex.: Nínive, de Amós para o destaque) roda uma vez só: no slide que
  // não é oculto por padrão (o do roteiro de hoje).
  const dono = new Map<string, string>()
  for (const s of visiveis) if (s.game && (!dono.has(s.game.id) || !OCULTOS_PADRAO.has(s.id))) dono.set(s.game.id, s.id)
  const out = visiveis
    .map((s) => (s.game && dono.get(s.game.id) !== s.id ? { ...s, game: undefined } : s))
    .map((s) => {
      const t = s.overview?.tema
      if (!t) return s
      const k = t.n > 0 ? (n.get(t.id) ?? 0) + 1 : 0
      if (t.n > 0) n.set(t.id, k)
      return { ...s, overview: { ...s.overview!, tema: { id: t.id, n: k, ocultos: porTema.get(t.id) ?? [] } } }
    })
  return withPontos(out)
}

const finalScenes = withPontos(presentation)
const finalIds = new Set(finalScenes.map((s) => s.id))
/** Semana de cada cena da apresentação: a do último tema (o C&N, o versículo e a pista ficam na semana do bloco). */
const semanaPorCena = new Map<string, number>()
{
  let week: number | undefined
  for (const s of finalScenes) {
    if (s.overview?.role === "tema") week = s.overview.week
    if (s.id === linhaFinal.id) week = undefined
    if (week !== undefined) semanaPorCena.set(s.id, week)
  }
}
/** Semana do bloco da apresentação em que a cena está (undefined na abertura e no fechamento). */
export const semanaDaCena = (sceneId: string) => semanaPorCena.get(sceneId)

/** Ordem da apresentação ao vivo (Rodada 7: por temas). */
export const PRESENTATION_SCENE_IDS = finalScenes.map((s) => s.id)
/** Ordem do modo solo (por etapas, como antes). */
export const SOLO_SCENE_IDS = etapaOrder.map((s) => s.id)
// As cenas que só o solo usa (as aberturas de etapa) ficam no episódio, depois das da apresentação.
const scenes: SceneInput[] = [...finalScenes, ...etapaOrder.filter((s) => !finalIds.has(s.id))]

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
