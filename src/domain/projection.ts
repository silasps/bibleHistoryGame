import type { GameKind } from "@/content/game-kinds"
import { formatRef } from "@/content/refs"
import type {
  ConnectionType,
  ContentBlock,
  Evidence,
  FxCue,
  ReleasedSynthesis,
  SceneType,
  VisualId,
} from "@/content/schema"
import { tally, type PollStatus, type TallyRow } from "./poll"
import { META_PONTOS } from "@/content/etapas/pontos"
import { starsOf, type Stars } from "./progress"
import { gamePoints } from "./score"
import { sealGameId, type CueKind, type MomentKind, type PlayResult, type SessionNarrative, type SessionState } from "./session"

// View-models das superfícies públicas. Os tipos não têm campos editoriais
// privados: telão e celular só conseguem renderizar o que está aqui.

export interface PollView {
  id: string
  question: string
  options: { id: string; label: string }[]
  status: PollStatus
  resultsVisible: boolean
  totalVotes: number
  results?: TallyRow[]
  correctOptionId?: string
  afterResult?: string
}

/** Cena da visão geral no telão/celular: só dados públicos do material do autor. */
export interface OverviewView {
  role: "abertura" | "item" | "jogo" | "beat" | "versiculo" | "pista" | "reflexao" | "conclusao" | "linha" | "fechamento" | "tema"
  /** Rodada 7: o tema no centro do telão e quantos tópicos dele já apareceram. */
  tema?: { id: string; n: number; ocultos?: string[] }
  /** Destaque só da apresentação: os "Eu sou" de Jesus ou o mapa dos profetas. */
  destaque?: "ninive" | "sarca" | "quem-e-jesus" | "eu-sou" | "obras" | "profetas" | "vencer" | "perder" | "martirio" | "joao-escreve" | "revelacao"
  /** Pergunta ao público que o autor está mostrando agora (texto dele). */
  pergunta?: string
  week?: number
  etapa?: number
  itemId?: string
  /** Outros itens do mesmo slide. */
  alsoItemIds?: string[]
  /** Mapa de contexto no lugar da ilustração. */
  mapa?: { id: "exodo" | "reinos" | "exilios" | "imperios" | "ara"; foco?: string }
  slotId?: string
  stageLine?: string
  refIndex?: number
  /** Posição do versículo no fio do plano. */
  knot?: number
  beatId?: string
  /** Linhas de "profundidade" já mostradas pelo apresentador. */
  depth: string[]
  /** Itens da etapa já visitados (a linha do tempo vai se revelando). */
  revealedItemIds: string[]
  /** Objeto da skin em destaque (id dentro da ficha do personagem do item). */
  spotlightSkinId?: string
  /** Linha do tempo em destaque: vazia (começo) ou inteira até hoje (fechamento). */
  linha?: "vazia" | "final"
  /** Pontos da linha em destaque (C&N da semana e linha final): ids de item ou `m-<momento>`. */
  pontos?: string[]
  /** Ênfase para jovens no slide (conteúdo público em src/content/etapas/enfases.ts). */
  enfaseId?: string
  /** Slide do fechamento (src/content/overview/fechamento.ts). */
  fechamentoId?: string
}

/** Um lugar no pódio. Só o apelido (ou "Jogador N"), nunca o id. */
export interface PodiumEntry {
  place: number
  name: string
  value: number
  done: boolean
}

/** Pódio de fim de jogo: aparece por alguns segundos depois que o apresentador sai do minijogo. */
export interface GameResults {
  /** Muda a cada fim de jogo (o cliente mostra uma vez por chave). */
  key: string
  at: number
  title: string
  max: number
  players: number
  top: PodiumEntry[]
  /** Só no celular: a colocação de quem está vendo. */
  me?: { place: number; value: number }
  /** Placar geral: a soma de todos os jogos da apresentação até aqui. */
  overall: PodiumEntry[]
  /** Só no celular: a colocação de quem está vendo no placar geral. */
  meOverall?: JourneyPoints
  /** Depois do fruto: a meta impossível para vencer o jogo. */
  meta?: number
}

/** Pontos somados de todos os jogos até aqui e a colocação no placar geral. */
export interface JourneyPoints {
  total: number
  place: number
  players: number
  /**
   * Ideia do autor (Rodada 6): "infinito" depois da Criação (todos ganham tudo);
   * "zerado" depois do jogo do fruto, até o primeiro ponto da Etapa 2 (o pecado tirou tudo);
   * "restaurado" depois que a pessoa toca na cruz (recebe tudo de volta e alcança a meta).
   */
  estado?: "infinito" | "zerado" | "restaurado"
  /** Depois do fruto: a meta impossível para vencer o jogo (a lei). */
  meta?: number
}

/**
 * Um jogo da soma da jornada (etapas 2–11), na tela de pontos do celular.
 * O nome só aparece quando o jogo chega; os próximos mostram só a etapa.
 */
export interface ProgressGame {
  id: string
  etapa?: number
  /** "feito" (jogou), "agora" (o jogo da cena), "nao-jogado" (passou sem jogar) ou "futuro". */
  status: "feito" | "agora" | "nao-jogado" | "futuro"
  title?: string
  points?: number
  stars?: Stars
  /** Colocação neste jogo (1º, 2º, 3º viram medalha). */
  place?: number
}

/** Minijogo da cena: o telão vê a soma da sala; o celular, o próprio resultado. */
export interface GameView {
  id: string
  kind: GameKind
  max: number
  players: number
  /** Soma dos valores de todos. */
  total: number
  /** Quantos chegaram ao fim. */
  done: number
  mine?: PlayResult
  /** 1º, 2º e 3º lugares ao vivo (só no telão). */
  top?: PodiumEntry[]
  /** Jogo das etapas 2–11: só roda depois do "Jogar agora". */
  startable: boolean
  /** "parado" (ainda não começou), "on" (a sala joga) ou "podio". */
  phase: "parado" | "on" | "podio"
  /** Início do jogo (relógio do painel e do telão). */
  startedAt?: number
  /** Criação (∞ para todos) e fruto (todos perdem tudo). */
  pontos?: "infinito" | "zera" | "restaura"
}

export interface ProjectorView {
  /** Versão do palco: o telão descarta views mais antigas que a que já tem. */
  version: number
  roomCode: string
  status: SessionState["status"]
  paused: boolean
  /** Telão claro: fundo claro e letras escuras (sala iluminada). */
  telaoClaro: boolean
  moment: { kind: MomentKind; startedAt: number } | null
  participantCount: number
  lightsCount: number
  scene: null | {
    id: string
    type: SceneType
    title?: string
    caption?: string
    visual: VisualId
    fxCue?: FxCue
    illumination: number
    poll?: PollView
    /**
     * Selo de uma cena evidence_unlock. "liberado": o apresentador liberou e o
     * público está quebrando no celular; "aberto": quebrou no telão (todos
     * quebraram ou o apresentador abriu).
     */
    seal?: "fechado" | "liberado" | "aberto"
    /** Dados públicos do selo: posição no trilho, dica e quantos já quebraram. */
    sealInfo?: SealInfo
    /** Só a referência, depois da liberação. */
    releasedRefs?: string[]
    /**
     * Pista liberada: o telão busca o texto do PRD do autor quando o selo abre
     * (decisão do autor, 03/12/2026). O texto não vem na view: sai do servidor só depois da liberação.
     */
    releasedEvidenceId?: string
    /** Passos já revelados pelo apresentador (ex.: candidatos). */
    steps?: { id: string; label: string; text: string; value?: number }[]
    totalSteps?: number
    cue: { kind: CueKind; at: number } | null
    overview?: OverviewView
    game?: GameView
  }
  results?: GameResults
}

/** Posição de uma pista no trilho da sequência (1ª, 2ª…). */
export interface TrailPos {
  n: number
  total: number
}

export interface SealInfo {
  trail: TrailPos
  hint: string
  /** Pessoas na sala que já quebraram o selo no celular. */
  opened: number
  players: number
}

export interface ClueView {
  evidenceId: string
  trail: TrailPos
  /** Esta pessoa já quebrou o selo no celular (só faz sentido depois da liberação). */
  broken: boolean
  status: "selada" | "aberta" | "futura"
  /** Antes da liberação o título é genérico, para não antecipar a conexão. */
  title: string
  lockedHint: string
  refs?: string[]
  synthesis?: ContentBlock[]
  classification?: { primary: ConnectionType; secondary: ConnectionType[]; note: string }
}

export interface AudienceView {
  roomCode: string
  status: SessionState["status"]
  paused: boolean
  moment: { kind: MomentKind; startedAt: number; myOrder: number; total: number } | null
  me: { id: string; nickname?: string; lit: boolean; points?: JourneyPoints; progress: ProgressGame[] } | null
  scene: null | {
    id: string
    type: SceneType
    title?: string
    prompt?: string
    poll?: PollView & { myVote?: string }
    overview?: OverviewView
    game?: GameView
    /** Pista (evidência) desta cena, quando ela entrega um selo. */
    clueId?: string
  }
  clues: ClueView[]
  results?: GameResults
}

type EvidenceLookup = (id: string) => Evidence | undefined

/** Ordem das pistas no trilho: as cenas que liberam algo, na ordem da sequência. */
function trailOf(narrative: SessionNarrative, evidenceId: string): TrailPos {
  const ids = [...new Set(narrative.scenes.flatMap((s) => (s.releases ? [s.releases] : [])))]
  return { n: ids.indexOf(evidenceId) + 1, total: ids.length }
}

/** Quantas pessoas presentes já quebraram o selo da pista. */
function sealOpened(state: SessionState, evidenceId: string): number {
  return Object.entries(state.plays?.[sealGameId(evidenceId)] ?? {}).filter(([pid, r]) => r.done && state.participants[pid]).length
}

function overviewView(state: SessionState, narrative: SessionNarrative): OverviewView | undefined {
  const scene = narrative.scenes[state.index]
  const o = scene?.overview
  if (!o) return undefined
  const revealedItemIds = narrative.scenes
    .slice(0, state.index + 1)
    .flatMap((s) => (s.overview?.role === "item" && s.overview.etapa === o.etapa && s.overview.itemId ? [s.overview.itemId, ...(s.overview.alsoItemIds ?? [])] : []))
  return {
    role: o.role,
    week: o.week,
    etapa: o.etapa,
    itemId: o.itemId,
    alsoItemIds: o.alsoItemIds,
    mapa: o.mapa,
    slotId: o.slotId,
    stageLine: o.stageLine,
    refIndex: o.refIndex,
    knot: o.knot,
    beatId: o.beatId,
    depth: (scene.steps ?? []).slice(0, state.step).map((st) => st.text),
    revealedItemIds,
    spotlightSkinId: state.spotlight ?? undefined,
    tema: o.tema,
    destaque: o.destaque,
    pergunta: state.pergunta ?? undefined,
    linha: o.linha,
    pontos: o.pontos,
    enfaseId: o.enfaseId,
    fechamentoId: o.fechamentoId,
  }
}

/** Classificação de um jogo: maior resultado; no empate, quem chegou antes. */
function ranking(state: SessionState, gameId: string) {
  return Object.entries(state.plays?.[gameId] ?? {})
    .filter(([pid, r]) => state.participants[pid] && r.value > 0)
    .sort(([a, x], [b, y]) => y.value - x.value || Number(y.done) - Number(x.done) || (x.at ?? Infinity) - (y.at ?? Infinity) || state.participants[a].order - state.participants[b].order)
    .map(([pid, r], i) => ({ pid, place: i + 1, value: r.value, done: r.done }))
}

function top3(state: SessionState, ranked: ReturnType<typeof ranking>): PodiumEntry[] {
  return ranked.slice(0, 3).map(({ pid, place, value, done }) => {
    const p = state.participants[pid]
    return { place, name: p.nickname || `Jogador ${p.order + 1}`, value, done }
  })
}

/** Onde ficam, na sequência, o jogo que dá ∞ (Criação), o que zera (fruto) e o que restaura (cruz). */
function fallMarks(narrative: SessionNarrative) {
  const at = (p: "infinito" | "zera" | "restaura") => {
    const i = narrative.scenes.findIndex((s) => s.game?.pontos === p)
    return i < 0 ? undefined : { index: i, gameId: narrative.scenes[i].game!.id }
  }
  return { inf: at("infinito"), zera: at("zera"), cruz: at("restaura") }
}

/**
 * Placar geral: cada pessoa soma os pontos de todos os jogos da sequência
 * (os da Etapa 1 viram a proporção de 1000). Empate: quem entrou primeiro.
 * Rodada 6: o que se ganhou até o jogo do fruto se perde nele; a soma recomeça depois.
 */
export function journeyRanking(state: SessionState, narrative: SessionNarrative) {
  const games = new Map<string, number>()
  const from = fallMarks(narrative).zera?.index ?? -1
  narrative.scenes.forEach((sc, i) => {
    // A cruz não soma pontos por desempenho: ela restaura (veja journeyPointsFor).
    if (i > from && sc.game && sc.game.max > 0 && sc.game.pontos !== "restaura") games.set(sc.game.id, sc.game.max)
  })
  const totals = new Map<string, number>()
  for (const [gid, max] of games)
    for (const [pid, r] of Object.entries(state.plays?.[gid] ?? {})) if (state.participants[pid]) totals.set(pid, (totals.get(pid) ?? 0) + gamePoints(r.value, max))
  return [...totals.entries()]
    .filter(([, t]) => t > 0)
    .sort(([a, x], [b, y]) => y - x || state.participants[a].order - state.participants[b].order)
    .map(([pid, total], i) => ({ pid, place: i + 1, total }))
}

function journeyOf(ranked: ReturnType<typeof journeyRanking>, pid: string): JourneyPoints | undefined {
  const r = ranked.find((x) => x.pid === pid)
  return r ? { total: r.total, place: r.place, players: ranked.length } : undefined
}

/**
 * Pontos da pessoa, com o ∞ e o 0 da Etapa 1: ∞ quando termina a Criação (ou a
 * sala passa dela); 0 quando termina o jogo do fruto (ou a sala passa dele),
 * até a pessoa marcar o primeiro ponto depois disso.
 */
function journeyPointsFor(state: SessionState, narrative: SessionNarrative, pid: string): JourneyPoints | undefined {
  const ranked = journeyRanking(state, narrative)
  const mine = journeyOf(ranked, pid)
  const { inf, zera, cruz } = fallMarks(narrative)
  const players = Object.keys(state.participants).length
  const tapped = (m?: { index: number; gameId: string }) => !!m && !!state.plays?.[m.gameId]?.[pid]?.done
  const done = (m?: { index: number; gameId: string }) => !!m && (state.index > m.index || tapped(m))
  // Na cruz, só quem toca recebe: tudo de volta (∞) e a meta alcançada.
  if (tapped(cruz)) return { total: mine?.total ?? 0, place: mine?.place ?? 0, players, estado: "restaurado", meta: META_PONTOS }
  if (mine) return done(zera) ? { ...mine, meta: META_PONTOS } : mine
  if (done(zera)) return { total: 0, place: 0, players, estado: "zerado", meta: META_PONTOS }
  if (done(inf)) return { total: 0, place: 0, players, estado: "infinito" }
  return undefined
}

/**
 * Os jogos que entram na soma da jornada (depois do fruto, sem a cruz), com o
 * resultado da pessoa em cada um: a lista de conquistas da tela de pontos.
 */
function progressFor(state: SessionState, narrative: SessionNarrative, pid: string): ProgressGame[] {
  const from = fallMarks(narrative).zera?.index ?? -1
  return narrative.scenes.flatMap((sc, i): ProgressGame[] => {
    const g = sc.game
    if (i <= from || !g || g.max <= 0 || g.pontos === "restaura") return []
    const base = { id: g.id, etapa: sc.overview?.etapa }
    const title = g.title ?? sc.title
    const r = state.plays?.[g.id]?.[pid]
    const now = state.status === "running" && i === state.index
    if (r && (r.done || !now)) {
      const points = gamePoints(r.value, g.max)
      return [{ ...base, status: "feito", title, points, stars: starsOf(points), place: ranking(state, g.id).find((x) => x.pid === pid)?.place }]
    }
    if (now) return [{ ...base, status: "agora", title }]
    if (state.status !== "lobby" && i < state.index) return [{ ...base, status: "nao-jogado", title }]
    return [{ ...base, status: "futuro" }]
  })
}

/** Pódio do jogo do slide atual: aparece quando o apresentador aperta Próximo e fica até ele avançar. */
function resultsView(state: SessionState, narrative: SessionNarrative, participantId?: string | null): GameResults | undefined {
  const live = state.gameLive
  const scene = narrative.scenes[state.index]
  if (live?.phase !== "podio" || !scene?.game || scene.game.id !== live.id) return undefined
  // A cruz não tem pódio: ela não é disputa.
  if (scene.game.pontos === "restaura") return undefined
  const ranked = ranking(state, live.id)
  const mine = participantId ? ranked.find((r) => r.pid === participantId) : undefined
  const at = live.podiumAt ?? live.startedAt
  const overall = journeyRanking(state, narrative)
  return {
    key: `${live.id}-${at}`,
    at,
    title: scene.title,
    max: scene.game.max,
    players: ranked.length,
    top: top3(state, ranked),
    me: mine ? { place: mine.place, value: mine.value } : undefined,
    overall: overall.slice(0, 3).map(({ pid, place, total }) => {
      const p = state.participants[pid]
      return { place, name: p.nickname || `Jogador ${p.order + 1}`, value: total, done: true }
    }),
    meOverall: participantId ? journeyPointsFor(state, narrative, participantId) : undefined,
    meta: (fallMarks(narrative).zera?.index ?? Infinity) < state.index ? META_PONTOS : undefined,
  }
}

function gameView(state: SessionState, narrative: SessionNarrative, participantId?: string | null, withTop = false): GameView | undefined {
  const game = narrative.scenes[state.index]?.game
  if (!game) return undefined
  const live = state.gameLive?.id === game.id ? state.gameLive : null
  const results = Object.entries(state.plays?.[game.id] ?? {}).filter(([pid]) => state.participants[pid])
  return {
    id: game.id,
    kind: game.kind,
    max: game.max,
    players: results.length,
    total: results.reduce((n, [, r]) => n + r.value, 0),
    done: results.filter(([, r]) => r.done).length,
    mine: participantId ? state.plays?.[game.id]?.[participantId] : undefined,
    top: withTop && game.max > 0 && game.pontos !== "restaura" ? top3(state, ranking(state, game.id)) : undefined,
    startable: game.startable ?? false,
    // Jogos da Etapa 1 (sem "Jogar agora") estão sempre rodando até o pódio.
    phase: live ? live.phase : game.startable ? "parado" : "on",
    startedAt: live?.startedAt,
    pontos: game.pontos,
  }
}

function pollView(state: SessionState, narrative: SessionNarrative, sceneIndex: number): PollView | undefined {
  const def = narrative.scenes[sceneIndex]?.poll
  if (!def) return undefined
  const poll = state.polls[def.id]
  const status = poll?.status ?? "idle"
  const resultsVisible = poll?.resultsVisible ?? false
  const { rows, total } = tally(poll?.votes ?? {}, def)
  return {
    id: def.id,
    question: def.question,
    options: def.options.map((o) => ({ id: o.id, label: o.label })),
    status,
    resultsVisible,
    totalVotes: total,
    results: resultsVisible ? rows : undefined,
    correctOptionId: resultsVisible && def.kind === "quiz" ? def.correctOptionId : undefined,
    afterResult: resultsVisible ? def.afterResult : undefined,
  }
}

export function toProjectorView(
  state: SessionState,
  narrative: SessionNarrative,
  lookup: EvidenceLookup,
): ProjectorView {
  const base = {
    version: state.version,
    roomCode: state.roomCode,
    status: state.status,
    paused: state.paused,
    telaoClaro: state.telaoClaro ?? false,
    moment: state.moment,
    participantCount: Object.keys(state.participants).length,
    lightsCount: Object.keys(state.lights).length,
  }
  const scene = state.status === "running" ? narrative.scenes[state.index] : undefined
  if (!scene) return { ...base, scene: null, results: resultsView(state, narrative) }

  // No momento de conexão o telão mostra só a imagem: nada de título nem legenda.
  // Na visão geral, a própria cena desenha rótulos; título/legenda genéricos ficam de fora.
  const overview = overviewView(state, narrative)
  const silent = scene.type === "presenter_pause" || (!!overview && overview.role !== "pista")
  const released = scene.releases ? state.released.includes(scene.releases) : false
  const ev = scene.releases ? lookup(scene.releases) : undefined
  const players = base.participantCount
  const opened = scene.releases ? sealOpened(state, scene.releases) : 0
  // O selo do telão quebra quando todos quebraram o seu ou quando o apresentador abre.
  const stageOpen = released && (state.cue?.kind === "selo" || (players > 0 && opened >= players))

  return {
    ...base,
    scene: {
      id: scene.id,
      type: scene.type,
      title: silent ? undefined : scene.title,
      caption: silent ? undefined : scene.stage.caption,
      visual: scene.visual,
      fxCue: scene.fxCue,
      illumination: scene.illumination,
      poll: pollView(state, narrative, state.index),
      seal: scene.releases ? (stageOpen ? "aberto" : released ? "liberado" : "fechado") : undefined,
      sealInfo:
        scene.releases && ev ? { trail: trailOf(narrative, ev.id), hint: ev.lockedHint, opened, players } : undefined,
      releasedRefs:
        released && ev && scene.stage.showRefsAfterRelease ? ev.refs.map((r) => formatRef(r)) : undefined,
      releasedEvidenceId: released && ev ? ev.id : undefined,
      steps: overview ? undefined : scene.steps?.slice(0, state.step).map((s) => ({ id: s.id, label: s.label, text: s.text, value: s.value })),
      totalSteps: scene.steps?.length,
      cue: state.cue,
      overview,
      game: gameView(state, narrative, null, true),
    },
    results: resultsView(state, narrative),
  }
}

/**
 * `syntheses` pode conter mais do que o liberado (ex.: cache do host);
 * esta função só inclui o que está em `state.released`.
 */
export function toAudienceView(
  state: SessionState,
  narrative: SessionNarrative,
  lookup: EvidenceLookup,
  participantId: string | null,
  syntheses: Record<string, ReleasedSynthesis>,
): AudienceView {
  const participant = participantId ? state.participants[participantId] : undefined
  const scene = state.status === "running" ? narrative.scenes[state.index] : undefined

  const clueIds: string[] = []
  narrative.scenes.slice(0, state.status === "lobby" ? 0 : state.index + 1).forEach((s) => {
    for (const id of [s.releases, ...s.unlocks]) {
      const ev = id ? lookup(id) : undefined
      if (ev?.connection && !clueIds.includes(ev.id)) clueIds.push(ev.id)
    }
  })

  const clues: ClueView[] = clueIds.flatMap((id): ClueView[] => {
    const ev = lookup(id)
    if (!ev?.connection) return []
    const isReleased = state.released.includes(id)
    const synthesis = isReleased ? syntheses[id] : undefined
    if (isReleased && synthesis) {
      return [
        {
          evidenceId: id,
          trail: trailOf(narrative, id),
          broken: !!(participantId && state.plays?.[sealGameId(id)]?.[participantId]?.done),
          status: "aberta" as const,
          title: ev.title,
          lockedHint: ev.lockedHint,
          refs: ev.refs.map((r) => formatRef(r)),
          synthesis: synthesis.blocks,
          classification: ev.showClassification
            ? { primary: ev.connection.primary, secondary: ev.connection.secondary, note: synthesis.classificationNote ?? "" }
            : undefined,
        },
      ]
    }
    return [
      {
        evidenceId: id,
        trail: trailOf(narrative, id),
        broken: false,
        status: ev.availability === "futura" ? ("futura" as const) : ("selada" as const),
        title: "Pista selada",
        lockedHint: ev.lockedHint,
      },
    ]
  })

  const poll = scene ? pollView(state, narrative, state.index) : undefined
  const myVote = poll && participantId ? state.polls[poll.id]?.votes[participantId] : undefined
  const total = Object.keys(state.participants).length

  return {
    roomCode: state.roomCode,
    status: state.status,
    paused: state.paused,
    moment: state.moment ? { ...state.moment, myOrder: participant?.order ?? 0, total } : null,
    me: participant
      ? {
          id: participant.id,
          nickname: participant.nickname,
          lit: !!state.lights[participant.id],
          points: journeyPointsFor(state, narrative, participant.id),
          progress: progressFor(state, narrative, participant.id),
        }
      : null,
    scene: scene
      ? {
          id: scene.id,
          type: scene.type,
          title: scene.type === "presenter_pause" || (scene.overview && scene.overview.role !== "abertura") ? undefined : scene.title,
          prompt: scene.audiencePrompt,
          poll: poll ? { ...poll, myVote } : undefined,
          overview: overviewView(state, narrative),
          game: gameView(state, narrative, participantId),
          clueId: scene.releases,
        }
      : null,
    clues,
    results: resultsView(state, narrative, participantId),
  }
}
