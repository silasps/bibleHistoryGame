import { describe, expect, it } from "vitest"
import { getEvidence, getSequence, sequenceScenes } from "@/content"
import { toAudienceView, toProjectorView } from "./projection"
import { createSession, reduceAudience, reduceHost, type SessionState } from "./session"

const seq = getSequence("visao-geral")!
const scenes = sequenceScenes(seq.id)
const ctx = { now: 1000, narrative: { scenes } }
const at = (id: string) => scenes.findIndex((s) => s.id === id)

function roomAt(sceneId: string): SessionState {
  let s = createSession({ roomCode: "ABCDEF", sequenceId: seq.id, sceneIds: seq.sceneIds, now: 0 })
  s = reduceHost(s, { type: "start" }, ctx).state
  s = reduceHost(s, { type: "goto", index: at(sceneId) }, ctx).state
  for (const id of ["p1", "p2"]) s = reduceAudience(s, { type: "join", participantId: id }, ctx).state
  return s
}

describe("minijogos na sala", () => {
  it("aceita o jogo da cena atual, limita ao máximo e nunca volta atrás", () => {
    let s = roomAt("item-criacao")
    let r = reduceAudience(s, { type: "play", participantId: "p1", gameId: "criacao", value: 3, done: false }, ctx)
    expect(r.result).toBe("accepted")
    s = r.state
    r = reduceAudience(s, { type: "play", participantId: "p1", gameId: "criacao", value: 1, done: false }, ctx)
    expect(r.result).toBe("unchanged")
    s = reduceAudience(s, { type: "play", participantId: "p2", gameId: "criacao", value: 99, done: true }, ctx).state
    expect(s.plays?.criacao.p2).toMatchObject({ value: 8, done: true })

    const projector = toProjectorView(s, { scenes }, getEvidence).scene?.game
    expect(projector).toMatchObject({ kind: "criacao", players: 2, total: 11, done: 1 })
    expect(projector?.mine).toBeUndefined()
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).scene?.game?.mine).toMatchObject({ value: 3, done: false })
  })

  it("recusa jogo de outra cena, quem não entrou, jogos só de assistir e sala encerrada", () => {
    const s = roomAt("item-criacao")
    expect(reduceAudience(s, { type: "play", participantId: "p1", gameId: "arvore", value: 1, done: false }, ctx).result).toBe("rejected")
    expect(reduceAudience(s, { type: "play", participantId: "intruso", gameId: "criacao", value: 1, done: false }, ctx).result).toBe("rejected")
    const garden = roomAt("item-adao-eva")
    expect(reduceAudience(garden, { type: "play", participantId: "p1", gameId: "jardim", value: 1, done: false }, ctx).result).toBe("rejected")
    const ended = reduceHost(s, { type: "end" }, ctx).state
    expect(reduceAudience(ended, { type: "play", participantId: "p1", gameId: "criacao", value: 1, done: false }, ctx).result).toBe("rejected")
  })

  it("salas antigas, sem `plays`, continuam funcionando", () => {
    const old: SessionState = { ...roomAt("jogo-arvore"), plays: undefined }
    const r = reduceAudience(old, { type: "play", participantId: "p1", gameId: "arvore", value: 2, done: true }, ctx)
    expect(r.state.plays?.arvore.p1).toMatchObject({ value: 2, done: true })
  })
})

describe("pódio dos minijogos", () => {
  const playAt = (s: SessionState, pid: string, value: number, done: boolean, now: number) =>
    reduceAudience(s, { type: "play", participantId: pid, gameId: "criacao", value, done }, { now, narrative: { scenes } }).state

  it("ordena por resultado e, no empate, por quem chegou antes; usa apelido ou 'Jogador N'", () => {
    let s = roomAt("item-criacao")
    s = reduceAudience(s, { type: "join", participantId: "p3", nickname: "Ana" }, ctx).state
    s = playAt(s, "p1", 8, true, 5000)
    s = playAt(s, "p3", 8, true, 3000)
    s = playAt(s, "p2", 5, false, 1000)
    const top = toProjectorView(s, { scenes }, getEvidence).scene?.game?.top
    expect(top?.map((e) => [e.place, e.name, e.value])).toEqual([
      [1, "Ana", 8],
      [2, "Jogador 1", 8],
      [3, "Jogador 2", 5],
    ])
    // Reenviar o mesmo resultado depois não muda quem chegou antes.
    s = playAt(s, "p3", 8, true, 9000)
    expect(toProjectorView(s, { scenes }, getEvidence).scene?.game?.top?.[0].name).toBe("Ana")
    // O celular não recebe o pódio ao vivo, nem ids.
    const phone = toAudienceView(s, { scenes }, getEvidence, "p1", {})
    expect(phone.scene?.game?.top).toBeUndefined()
  })

  it("o pódio é opcional: Próximo segue direto; Mostrar pódio põe o pódio no próprio slide e o Próximo segue", () => {
    let s = roomAt("item-criacao")
    s = playAt(s, "p1", 3, false, 2000)
    s = playAt(s, "p2", 8, true, 3000)
    expect(toProjectorView(s, { scenes }, getEvidence).results).toBeUndefined()
    expect(reduceHost(s, { type: "next" }, { now: 9000, narrative: { scenes } }).state.index).toBe(at("item-criacao") + 1)
    s = reduceHost(s, { type: "podium" }, { now: 9000, narrative: { scenes } }).state
    expect(s.index).toBe(at("item-criacao"))
    const results = toProjectorView(s, { scenes }, getEvidence).results
    expect(results).toMatchObject({ at: 9000, max: 8, players: 2, top: [{ place: 1, name: "Jogador 2" }, { place: 2, name: "Jogador 1" }] })
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).results?.me).toEqual({ place: 2, value: 3 })
    expect(JSON.stringify(toAudienceView(s, { scenes }, getEvidence, "p1", {}).results)).not.toContain('"p2"')
    s = reduceHost(s, { type: "next" }, { now: 20000, narrative: { scenes } }).state
    expect(s.index).toBe(at("item-criacao") + 1)
    expect(toProjectorView(s, { scenes }, getEvidence).results).toBeUndefined()
  })

  it("sem ninguém pontuar, não há pódio para mostrar", () => {
    expect(reduceHost(roomAt("item-criacao"), { type: "podium" }, ctx).error).toBeTruthy()
    const s = reduceHost(roomAt("item-criacao"), { type: "next" }, ctx).state
    expect(toProjectorView(s, { scenes }, getEvidence).results).toBeUndefined()
  })
})

describe("jogo ao vivo no slide do tópico (etapas 2–11)", () => {
  const playArca = (s: SessionState, pid: string, value: number, now: number) =>
    reduceAudience(s, { type: "play", participantId: pid, gameId: "arca", value, done: false }, { now, narrative: { scenes } })

  it("o slide de Noé tem o jogo da arca, que só roda depois do Jogar agora", () => {
    let s = roomAt("item-noe")
    expect(toProjectorView(s, { scenes }, getEvidence).scene?.game).toMatchObject({ id: "arca", startable: true, phase: "parado" })
    expect(playArca(s, "p1", 100, 1000).result).toBe("rejected")
    s = reduceHost(s, { type: "game_start" }, { now: 2000, narrative: { scenes } }).state
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).scene?.game).toMatchObject({ phase: "on", startedAt: 2000 })
    const r = playArca(s, "p1", 5000, 3000)
    expect(r.result).toBe("accepted")
    expect(r.state.plays?.arca.p1.value).toBe(1000)
  })

  it("Próximo segue direto mesmo com pontos; Mostrar pódio aceita a pontuação final por alguns instantes", () => {
    const quiet = reduceHost(reduceHost(roomAt("item-noe"), { type: "game_start" }, ctx).state, { type: "next" }, ctx).state
    expect(quiet.index).toBe(at("item-noe") + 1)

    let s = reduceHost(roomAt("item-noe"), { type: "game_start" }, { now: 1000, narrative: { scenes } }).state
    s = playArca(s, "p1", 300, 2000).state
    expect(reduceHost(s, { type: "next" }, { now: 10_000, narrative: { scenes } }).state.index).toBe(at("item-noe") + 1)
    s = reduceHost(s, { type: "podium" }, { now: 10_000, narrative: { scenes } }).state
    expect(s.gameLive).toMatchObject({ id: "arca", phase: "podio" })
    const late = playArca(s, "p2", 400, 11_000)
    expect(late.result).toBe("accepted")
    s = late.state
    expect(playArca(s, "p2", 500, 20_000).result).toBe("rejected")
    expect(toProjectorView(s, { scenes }, getEvidence).results?.top.map((e) => e.value)).toEqual([400, 300])
  })

  it("Jogar agora não vale em slide sem jogo; voltar ou avançar limpa o jogo", () => {
    expect(reduceHost(roomAt("item-babel"), { type: "game_start" }, ctx).error).toBeTruthy()
    let s = reduceHost(roomAt("item-noe"), { type: "game_start" }, ctx).state
    s = reduceHost(s, { type: "prev" }, ctx).state
    expect(s.gameLive).toBeNull()
  })
})

describe("placar geral da apresentação", () => {
  const play = (s: SessionState, pid: string, gameId: string, value: number, done: boolean, now: number) =>
    reduceAudience(s, { type: "play", participantId: pid, gameId, value, done }, { now, narrative: { scenes } }).state

  it("Rodada 6: ∞ ao terminar a Criação, 0 ao terminar o fruto; a soma recomeça nos jogos da Etapa 2", () => {
    let s = roomAt("item-criacao")
    s = play(s, "p1", "criacao", 3, false, 2000)
    s = play(s, "p2", "criacao", 8, true, 3000)
    // Quem terminou a Criação já tem ∞; quem ainda raspa, ainda não.
    expect(toAudienceView(s, { scenes }, getEvidence, "p2", {}).me?.points).toEqual({ total: 0, place: 0, players: 2, estado: "infinito" })
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).me?.points).toBeUndefined()
    // A sala passa da Criação: todos com ∞ (só no celular; o telão não mostra a etiqueta).
    s = reduceHost(s, { type: "goto", index: at("item-adao-eva") }, ctx).state
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).me?.points?.estado).toBe("infinito")
    // O jogo do fruto: quem termina perde tudo.
    s = reduceHost(s, { type: "goto", index: at("jogo-arvore") }, ctx).state
    s = play(s, "p1", "arvore", 4, true, 3500)
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).me?.points).toEqual({ total: 0, place: 0, players: 2, estado: "zerado", meta: 1_000_000 })
    expect(toAudienceView(s, { scenes }, getEvidence, "p2", {}).me?.points?.estado).toBe("infinito")
    s = play(s, "p2", "arvore", 6, true, 3600)
    // Os pontos da Etapa 1 não contam: a soma recomeça na arca.
    s = reduceHost(s, { type: "goto", index: at("item-noe") }, ctx).state
    expect(toAudienceView(s, { scenes }, getEvidence, "p2", {}).me?.points?.estado).toBe("zerado")
    s = reduceHost(s, { type: "game_start" }, { now: 4000, narrative: { scenes } }).state
    s = play(s, "p1", "arca", 900, false, 5000)
    s = reduceHost(s, { type: "podium" }, { now: 9000, narrative: { scenes } }).state
    const results = toProjectorView(s, { scenes }, getEvidence).results
    expect(results?.overall.map((e) => [e.place, e.name, e.value])).toEqual([[1, "Jogador 1", 900]])
    // Depois do fruto, a meta impossível (a lei) aparece no pódio e no celular.
    expect(results?.meta).toBe(1_000_000)
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).me?.points).toEqual({ total: 900, place: 1, players: 1, meta: 1_000_000 })
    // Na cruz, quem toca recebe tudo de volta e alcança a meta; quem não tocou continua com os seus pontos e a meta.
    s = reduceHost(s, { type: "goto", index: at("item-morte-ressurreicao") }, ctx).state
    expect(toProjectorView(s, { scenes }, getEvidence).scene?.game).toMatchObject({ kind: "cruz", top: undefined })
    s = play(s, "p2", "cruz", 1, true, 20_000)
    expect(toAudienceView(s, { scenes }, getEvidence, "p2", {}).me?.points).toMatchObject({ estado: "restaurado" })
    expect(toAudienceView(s, { scenes }, getEvidence, "p1", {}).me?.points).toEqual({ total: 900, place: 1, players: 1, meta: 1_000_000 })
    // A cruz não vale pontos no placar e não tem pódio.
    s = reduceHost(s, { type: "podium" }, { now: 21_000, narrative: { scenes } }).state
    expect(toProjectorView(s, { scenes }, getEvidence).results).toBeUndefined()
  })

  it("a tela de pontos do celular lista os 10 jogos: nome, estrelas e medalha só depois que o jogo chega", () => {
    const play = (st: SessionState, pid: string, gameId: string, value: number, done: boolean, now: number) =>
      reduceAudience(st, { type: "play", participantId: pid, gameId, value, done }, { now, narrative: { scenes } }).state
    const progress = (st: SessionState, pid: string) => toAudienceView(st, { scenes }, getEvidence, pid, {}).me!.progress
    let s = roomAt("item-noe")
    // Antes: só a etapa de cada jogo, sem o nome (para não antecipar); sem os jogos da Etapa 1 e sem a cruz.
    const before = progress(s, "p1")
    expect(before).toHaveLength(10)
    expect(before.map((g) => g.id)).not.toContain("criacao")
    expect(before.map((g) => g.id)).not.toContain("cruz")
    expect(before[0]).toEqual({ id: "arca", etapa: 2, status: "agora", title: "Para dentro da arca" })
    expect(before[1]).toEqual({ id: "estrelas", etapa: 3, status: "futuro" })
    s = reduceHost(s, { type: "game_start" }, { now: 4000, narrative: { scenes } }).state
    s = play(s, "p1", "arca", 900, true, 5000)
    expect(progress(s, "p1")[0]).toMatchObject({ status: "feito", points: 900, stars: 3, place: 1 })
    // A sala segue: quem não jogou vê "não jogado".
    s = reduceHost(s, { type: "goto", index: at("item-noe") + 1 }, ctx).state
    expect(progress(s, "p2")[0]).toEqual({ id: "arca", etapa: 2, status: "nao-jogado", title: "Para dentro da arca" })
  })
})
