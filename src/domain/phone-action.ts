import type { AudienceView, ProjectorView } from "./projection"

/**
 * Ações do público no celular. Fora delas, o celular fica em repouso ("olhe
 * para o telão") e o telão avisa quando é hora de pegar o celular.
 */
export type PhoneAction = "jogo" | "votar" | "selo" | "luz" | "reliquia"

/**
 * Cenas de jogo que são só para assistir no telão: o celular fica em repouso
 * (o jardim ainda não é a hora do jogo, pedido do autor em 03/12/2026).
 */
const SO_TELAO = new Set<string>(["jardim"])
const isAcao = (game?: { kind: string } | null) => !!game && !SO_TELAO.has(game.kind)
/**
 * Momentos sem nada para jogar (autor, 09/12/2026: "não vi começando"): a queda e fora do jardim
 * aparecem no celular sem chamar ninguém; nas vestes, o celular recebe a relíquia ("Hora da relíquia").
 */
const SO_VER = new Set<string>(["queda", "fora"])
const RELIQUIA = new Set<string>(["vestes"])
const temJogo = (game?: { kind: string } | null) => isAcao(game) && !SO_VER.has(game!.kind) && !RELIQUIA.has(game!.kind)
const temReliquia = (game?: { kind: string } | null) => !!game && RELIQUIA.has(game.kind)

/** O telão avisa "olhe o seu celular" enquanto houver uma destas ações abertas. */
export function stagePhoneAction(view: ProjectorView | null): PhoneAction | null {
  if (!view || view.status !== "running" || view.paused) return null
  if (view.moment?.kind === "luzes") return "luz"
  if (view.moment) return null
  const s = view.scene
  if (!s) return null
  if (temReliquia(s.game)) return "reliquia"
  if (temJogo(s.game) && (!s.game!.startable || s.game!.phase === "on")) return "jogo"
  if (s.poll?.status === "open") return "votar"
  if (s.seal === "liberado") return "selo"
  return null
}

/** O que o celular mostra agora. Tudo `false`: tela de repouso. */
export interface PhoneFocus {
  /** Jogo da cena (ou o pódio dele). */
  game: boolean
  /** Pista desta cena, já liberada pelo apresentador (para quebrar ou ler). */
  clue: boolean
  /** Votação aberta ou resultado revelado. */
  poll: boolean
  /** "Acenda a sua luz". */
  light: boolean
  /** Há algo para a pessoa fazer agora: o celular vibra e destaca. */
  todo: PhoneAction | null
}

export function phoneFocus(view: AudienceView | null, brokenHere: string[] = []): PhoneFocus {
  const none: PhoneFocus = { game: false, clue: false, poll: false, light: false, todo: null }
  if (!view || view.status !== "running" || !view.scene) return none
  const s = view.scene
  const featured = s.clueId ? view.clues.find((c) => c.evidenceId === s.clueId) : undefined
  const game = isAcao(s.game) && !(s.game!.startable && s.game!.phase === "parado")
  const clue = featured?.status === "aberta"
  const poll = !!s.poll && s.poll.status !== "idle"
  const light = view.moment?.kind === "luzes"
  let todo: PhoneAction | null = null
  if (!view.paused) {
    if (light && !view.me?.lit) todo = "luz"
    else if (game && temReliquia(s.game)) todo = "reliquia"
    else if (game && temJogo(s.game) && s.game!.phase !== "podio") todo = "jogo"
    else if (poll && s.poll!.status === "open" && !s.poll!.myVote) todo = "votar"
    else if (clue && !featured!.broken && !brokenHere.includes(featured!.evidenceId)) todo = "selo"
  }
  return { game, clue, poll, light, todo }
}
