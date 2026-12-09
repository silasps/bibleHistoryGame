import { z } from "zod"
import { ACTS } from "./acts"
import { cincoMotoristas } from "./analogies/cinco-motoristas"
import { muroTrem } from "./analogies/muro-trem"
import { getBook } from "./books"
import { genesis13 } from "./episodes/genesis-1-3/episode"
import { aplicarOcultos, overviewEpisode, PRESENTATION_SCENE_IDS, SOLO_SCENE_IDS } from "./overview/sequence"
import { OCULTOS_PADRAO } from "./overview/roteiro"
import { filledGameSlots, pauseSceneId, reflectionSlots, soloPauseScene } from "./reflections"
import { scaffolds } from "./scaffolds"
import { Act, Episode, type BibleRef, type EpisodeInput, type Evidence, type Scene } from "./schema"

export const acts: Act[] = z.array(Act).parse(ACTS)

/** No fim de cada bloco, entra a pausa que o autor escreveu (espaço vazio: nada entra). */
export function withAuthorPauses(episode: EpisodeInput, slotsFor = filledGameSlots): EpisodeInput {
  if (!episode.movements?.length || !episode.scenes) return episode
  const scenes = episode.scenes.flatMap((scene) => {
    const movement = episode.movements!.find((m) => m.endsAt === scene.id)
    return movement ? [scene, ...slotsFor(episode.id, movement.id).map(soloPauseScene)] : [scene]
  })
  return { ...episode, scenes }
}

/** Pausas exclusivas do jogo não entram nas sequências de apresentação. */
const gameOnlyScenes = new Set(reflectionSlots.filter((s) => s.scope === "jogo").map(pauseSceneId))
export const episodes: Episode[] = z
  .array(Episode)
  .parse([overviewEpisode, genesis13, muroTrem, cincoMotoristas, ...scaffolds].map((e) => withAuthorPauses(e)))
  .sort((a, b) => a.order - b.order)

type SceneEntry = { scene: Scene; episode: Episode; index: number }

const sceneIndex = new Map<string, SceneEntry>()
const evidenceIndex = new Map<string, Evidence>()
for (const episode of episodes) {
  episode.scenes.forEach((scene, index) => sceneIndex.set(scene.id, { scene, episode, index }))
  for (const ev of episode.evidence) evidenceIndex.set(ev.id, ev)
}

export function getAct(id: string): Act | undefined {
  return acts.find((a) => a.id === id)
}

export function getEpisode(id: string): Episode | undefined {
  return episodes.find((e) => e.id === id)
}

export function getSceneEntry(id: string): SceneEntry | undefined {
  return sceneIndex.get(id)
}

export function getEvidence(id: string): Evidence | undefined {
  return evidenceIndex.get(id)
}

export function allEvidence(): Evidence[] {
  return [...evidenceIndex.values()]
}

export function allScenes(): Scene[] {
  return [...sceneIndex.values()].map((e) => e.scene)
}

export function episodesOfAct(actId: string): Episode[] {
  return episodes.filter((e) => e.actId === actId)
}

export function playableEpisodes(): Episode[] {
  return episodes.filter((e) => e.status === "jogavel" && e.scenes.length > 0)
}

export function sceneHref(sceneId: string): string {
  const entry = sceneIndex.get(sceneId)
  if (!entry) throw new Error(`Cena desconhecida: ${sceneId}`)
  return `/solo/${entry.episode.actId}/${sceneId}`
}

// ─── Sequências de apresentação ──────────────────────────────────────────

/** `presentable`: aparece no lobby do apresentador (só o material do autor). */
export type PresentationSequence = { id: string; title: string; description: string; sceneIds: string[]; presentable: boolean }

const ids = (episodeId: string) => getEpisode(episodeId)?.scenes.map((s) => s.id).filter((id) => !gameOnlyScenes.has(id)) ?? []

export const sequences: PresentationSequence[] = [
  {
    id: "visao-geral",
    title: "Visão Geral da Bíblia",
    description: "Linha do tempo + seus resumos · semanas com material",
    // Rodada 7: por temas (src/content/overview/roteiro.ts). O modo solo usa a ordem por etapas (`soloEtapaScenes`).
    sceneIds: PRESENTATION_SCENE_IDS.filter((id) => !gameOnlyScenes.has(id)),
    presentable: true,
  },
  {
    id: "genesis",
    title: "Gênesis 1–3",
    description: "O jardim e a promessa · cerca de 40 min",
    sceneIds: ids("genesis-1-3"),
    presentable: false,
  },
  {
    id: "genesis-analogias",
    title: "Gênesis 1–3 + analogias",
    description: "Inclui o muro e os cinco motoristas · ensaio estendido",
    sceneIds: [...ids("genesis-1-3"), ...ids("analogia-muro-trem"), ...ids("analogia-cinco-motoristas")],
    presentable: false,
  },
  {
    id: "analogias",
    title: "Só as analogias",
    description: "Muro e trem · cinco motoristas",
    sceneIds: [...ids("analogia-muro-trem"), ...ids("analogia-cinco-motoristas")],
    presentable: false,
  },
]

export function getSequence(id: string): PresentationSequence | undefined {
  return sequences.find((s) => s.id === id)
}

// ─── Integridade ─────────────────────────────────────────────────────────

function refIssues(r: BibleRef, where: string): string[] {
  const book = getBook(r.book)
  const issues: string[] = []
  if (r.chapter > book.chapters) issues.push(`${where}: ${book.name} não tem capítulo ${r.chapter}`)
  if (r.chapterEnd && r.chapterEnd > book.chapters) issues.push(`${where}: ${book.name} não tem capítulo ${r.chapterEnd}`)
  if (r.verseStart && r.verseEnd && r.verseEnd < r.verseStart) issues.push(`${where}: intervalo de versículos invertido`)
  return issues
}

/** Verificações entre módulos que o Zod sozinho não cobre. */
export function validateNarrative(): string[] {
  const issues: string[] = []
  const seen = new Set<string>()
  const actIds = new Set(acts.map((a) => a.id))

  for (const episode of episodes) {
    if (!actIds.has(episode.actId)) issues.push(`${episode.id}: ato inexistente ${episode.actId}`)
    if (episode.status === "jogavel" && episode.scenes.length === 0) issues.push(`${episode.id}: jogável sem cenas`)
    episode.references.forEach((r) => issues.push(...refIssues(r, episode.id)))

    for (const scene of episode.scenes) {
      if (seen.has(scene.id)) issues.push(`cena duplicada: ${scene.id}`)
      seen.add(scene.id)
      for (const b of scene.blocks) b.refs.forEach((r) => issues.push(...refIssues(r, scene.id)))
      for (const evId of scene.unlocks) if (!evidenceIndex.has(evId)) issues.push(`${scene.id}: desbloqueia evidência inexistente ${evId}`)
      if (scene.releases) {
        const ev = evidenceIndex.get(scene.releases)
        if (!ev) issues.push(`${scene.id}: libera evidência inexistente ${scene.releases}`)
        else if (!ev.connection) issues.push(`${scene.id}: libera evidência que não é conexão`)
      }
      if (scene.hypothetical) {
        const origin = sceneIndex.get(scene.hypothetical.choiceSceneId)?.scene
        if (!origin?.choice) issues.push(`${scene.id}: cena de escolha de origem inválida`)
        else {
          const optionIds = origin.choice.options.map((o) => o.id).sort()
          const covered = Object.keys(scene.hypothetical.byOption).sort()
          if (optionIds.join() !== covered.join()) issues.push(`${scene.id}: consequências não cobrem todas as opções`)
        }
      }
      if (scene.poll?.kind === "quiz") {
        const ok = scene.poll.options.some((o) => o.id === scene.poll?.correctOptionId)
        if (!ok) issues.push(`${scene.id}: quiz sem resposta correta válida`)
      }
    }

    for (const ev of episode.evidence) {
      ev.refs.forEach((r) => issues.push(...refIssues(r, ev.id)))
      ev.connection?.basis.forEach((r) => issues.push(...refIssues(r, ev.id)))
      for (const p of [...ev.prerequisites, ...ev.links]) if (!evidenceIndex.has(p)) issues.push(`${ev.id}: referência a evidência inexistente ${p}`)
      const unlocked = episode.scenes.some((s) => s.unlocks.includes(ev.id) || s.releases === ev.id)
      if (!unlocked) issues.push(`${ev.id}: nenhuma cena desbloqueia esta evidência`)
    }
    for (const evId of episode.connectionEvidence) if (!evidenceIndex.get(evId)?.connection) issues.push(`${episode.id}: conexão inválida ${evId}`)
    const sceneIds = new Set(episode.scenes.map((s) => s.id))
    for (const m of episode.movements) if (!sceneIds.has(m.endsAt)) issues.push(`${episode.id}: bloco ${m.id} termina em cena inexistente ${m.endsAt}`)
  }

  for (const slot of reflectionSlots) {
    if (slot.position.kind !== "bloco") continue
    const { episodeId, afterMovementId } = slot.position
    if (!getEpisode(episodeId)?.movements.some((m) => m.id === afterMovementId)) issues.push(`espaço ${slot.id}: bloco inexistente ${episodeId}/${afterMovementId}`)
  }

  for (const seq of sequences) for (const id of seq.sceneIds) if (!sceneIndex.has(id)) issues.push(`sequência ${seq.id}: cena inexistente ${id}`)
  return issues
}

/** Cenas da visão geral na ordem por etapas (modo solo; a apresentação ao vivo vai por temas). */
export function soloEtapaScenes(): Scene[] {
  return SOLO_SCENE_IDS.filter((id) => !gameOnlyScenes.has(id)).map((id) => sceneIndex.get(id)!.scene)
}

/** Todas as cenas de uma sequência, também as ocultas (a lista de "Organizar"). */
export function allSequenceScenes(sequenceId: string): Scene[] {
  return (getSequence(sequenceId)?.sceneIds ?? []).map((id) => sceneIndex.get(id)!.scene)
}

/** Sequência que se organiza (marcar e desmarcar cenas), como ocultar slides no PowerPoint. */
export const isOrganizable = (sequenceId: string) => sequenceId === "visao-geral"

const organized = new Map<string, Scene[]>()
/**
 * Cenas de uma sequência, na ordem da apresentação, sem as ocultas. `ocultos`: as cenas que o
 * apresentador desmarcou para a sala (salas antigas não têm: valem os ocultos por padrão).
 */
export function sequenceScenes(sequenceId: string, ocultos?: readonly string[]): Scene[] {
  const all = allSequenceScenes(sequenceId)
  if (!isOrganizable(sequenceId)) return all
  const key = `${sequenceId}|${ocultos ? [...ocultos].sort().join(",") : "padrao"}`
  let list = organized.get(key)
  if (!list) {
    list = aplicarOcultos(all, ocultos ? new Set(ocultos) : OCULTOS_PADRAO)
    if (organized.size > 20) organized.clear()
    organized.set(key, list)
  }
  return list
}

/** As cenas de uma sala (a sequência dela, sem as cenas que ela oculta). */
export const roomScenes = (state: { sequenceId: string; ocultos?: readonly string[] }) => sequenceScenes(state.sequenceId, state.ocultos)

/** Cenas ocultas por padrão (os cortes dos ensaios do autor). */
export const defaultHidden = (sequenceId: string): string[] => (isOrganizable(sequenceId) ? [...OCULTOS_PADRAO] : [])
