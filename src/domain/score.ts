// Pontuação dos minijogos das etapas 2–11 (até 1000, o teto da tabela `plays`).
// Funções puras: o celular calcula e manda; o pódio só ordena.

export const POINTS_MAX = 1000

const clamp = (n: number) => Math.max(0, Math.min(POINTS_MAX, Math.round(n)))

/** Bônus proporcional ao tempo que sobrou (0 a `max`). */
export function timeBonus(leftMs: number, totalMs: number, max: number): number {
  if (totalMs <= 0) return 0
  return Math.round(max * Math.max(0, Math.min(1, leftMs / totalMs)))
}

/** Arca: +100 por par, −50 por objeto errado; o bônus de tempo só vale com todos os pares. */
export function arcaScore(pairs: number, errors: number, total: number, leftMs: number, totalMs: number): number {
  const done = pairs >= total
  return clamp(pairs * 100 - errors * 50 + (done ? timeBonus(leftMs, totalMs, POINTS_MAX - total * 100) : 0))
}

/** Estrelas: uma estrela contada, um ponto. */
export const starsScore = (counted: number) => clamp(counted)

/** Jogos em partes (cesto, altar): cada parte vale o seu peso; terminar dá bônus de tempo. */
export function stagedScore(partsDone: number, parts: number, leftMs: number, totalMs: number, penalty = 0, bonusMax = 400): number {
  const base = ((POINTS_MAX - bonusMax) * partsDone) / parts
  return clamp(base - penalty + (partsDone >= parts ? timeBonus(leftMs, totalMs, bonusMax) : 0))
}

/** Mar: +60 por grupo; vencer dá 300 e o bônus da travessia; cada nova tentativa custa 100. */
export function seaScore(crossed: number, groups: number, won: boolean, crossLeftMs: number, crossMs: number, attempts: number): number {
  const base = crossed * 60 + (won ? 300 + timeBonus(crossLeftMs, crossMs, POINTS_MAX - 300 - groups * 60) : 0)
  return clamp(base - Math.max(0, attempts - 1) * 100)
}

/** Maná: +20 por porção do dia, −20 por porção que estragou; bônus de tempo ao fim dos seis dias. */
export function manaScore(portions: number, spoiled: number, finished: boolean, leftMs: number, totalMs: number, totalPortions: number): number {
  return clamp(portions * 20 - spoiled * 20 + (finished ? timeBonus(leftMs, totalMs, POINTS_MAX - totalPortions * 20) : 0))
}

/** Jericó: +100 por volta do sétimo dia (sete voltas), mais o bônus de tempo. */
export function lapsScore(laps: number, total: number, leftMs: number, totalMs: number): number {
  return clamp(laps * 100 + (laps >= total ? timeBonus(leftMs, totalMs, POINTS_MAX - total * 100) : 0))
}

/** Funda: quanto mais longe (mais alto na tela) o acerto, mais pontos: de 20 a 100. */
export function slingHitPoints(heightFromBottom: number): number {
  const h = Math.max(0, Math.min(1, heightFromBottom))
  return Math.round(20 + 80 * h)
}

/** Nínive: +80 por lugar alcançado; terminar dá bônus de tempo. */
export function announceScore(places: number, total: number, leftMs: number, totalMs: number): number {
  return clamp(places * 80 + (places >= total ? timeBonus(leftMs, totalMs, POINTS_MAX - total * 80) : 0))
}

/** Coração: os toques valem até 400; quebrar dá 200 e o bônus de quem quebrou mais rápido. */
export function heartScore(taps: number, needed: number, leftMs: number, totalMs: number): number {
  const done = taps >= needed
  return clamp((400 * Math.min(taps, needed)) / needed + (done ? 200 + timeBonus(leftMs, totalMs, 400) : 0))
}

// ── A conta do fim do jogo e a soma da jornada ────────────────────────────

/** Uma linha da conta: "7 pares na arca · +700". */
export interface ScoreLine {
  label: string
  points: number
}

const qtd = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

/**
 * Pontos de um jogo na soma da jornada: os jogos das etapas 2–11 já vão até
 * 1000; os da Etapa 1 (contagens ou porcentagem) viram a proporção de 1000.
 */
export function gamePoints(value: number, max: number): number {
  if (max <= 0) return 0
  return max === POINTS_MAX ? clamp(value) : clamp((POINTS_MAX * Math.min(value, max)) / max)
}

/**
 * Fecha a conta: o que faltar para o total é o bônus do tempo que sobrou
 * (ou o teto de 1000, ou o piso de zero). Assim a conta sempre bate.
 */
export function withBonus(lines: ScoreLine[], total: number, leftMs?: number): ScoreLine[] {
  const sum = lines.reduce((n, l) => n + l.points, 0)
  const diff = total - sum
  if (diff === 0) return lines
  if (sum < 0) return [...lines, { label: "Sem pontos negativos", points: diff }]
  if (diff > 0) return [...lines, { label: leftMs !== undefined && leftMs >= 1000 ? `${Math.round(leftMs / 1000)} s sobrando` : "Bônus de tempo", points: diff }]
  return [...lines, { label: "Teto de 1000 pontos", points: diff }]
}

export const arcaConta = (pairs: number, errors: number): ScoreLine[] => [
  { label: qtd(pairs, "par na arca", "pares na arca"), points: pairs * 100 },
  ...(errors > 0 ? [{ label: qtd(errors, "objeto errado", "objetos errados"), points: -errors * 50 }] : []),
]

export const starsConta = (counted: number): ScoreLine[] => [{ label: qtd(counted, "estrela contada", "estrelas contadas"), points: counted }]

/** Jogos em partes: as partes feitas e, no altar, as peças fora do lugar. */
export function stagedConta(partsDone: number, parts: number, bonusMax = 400, misses?: { count: number; each: number }): ScoreLine[] {
  const done = Math.min(parts, Math.floor(partsDone + 1e-9))
  return [
    { label: `${done} de ${parts} etapas`, points: Math.round(((POINTS_MAX - bonusMax) * partsDone) / parts) },
    ...(misses && misses.count > 0 ? [{ label: qtd(misses.count, "peça fora do lugar", "peças fora do lugar"), points: -misses.count * misses.each }] : []),
  ]
}

export const seaConta = (crossed: number, won: boolean, attempts: number): ScoreLine[] => [
  { label: qtd(crossed, "grupo atravessou", "grupos atravessaram"), points: crossed * 60 },
  ...(won ? [{ label: "Travessia completa", points: 300 }] : []),
  ...(attempts > 1 ? [{ label: qtd(attempts - 1, "tentativa a mais", "tentativas a mais"), points: -(attempts - 1) * 100 }] : []),
]

export const manaConta = (portions: number, spoiled: number): ScoreLine[] => [
  { label: qtd(portions, "porção colhida", "porções colhidas"), points: portions * 20 },
  ...(spoiled > 0 ? [{ label: qtd(spoiled, "porção estragou", "porções estragaram"), points: -spoiled * 20 }] : []),
]

export const lapsConta = (laps: number): ScoreLine[] => [{ label: qtd(laps, "volta no sétimo dia", "voltas no sétimo dia"), points: laps * 100 }]

export const slingConta = (hits: number, points: number): ScoreLine[] => [{ label: qtd(hits, "gigante atingido", "gigantes atingidos"), points }]

export const announceConta = (places: number): ScoreLine[] => [{ label: qtd(places, "lugar alcançado", "lugares alcançados"), points: places * 80 }]

export function heartConta(taps: number, needed: number): ScoreLine[] {
  const t = Math.min(taps, needed)
  return [{ label: `${t} de ${needed} toques`, points: Math.round((400 * t) / needed) }, ...(t >= needed ? [{ label: "Coração quebrado", points: 200 }] : [])]
}
