import { POINTS_MAX } from "./score"

// Barra de pontos do celular (pedido do autor, 05/12/2026): como num jogo, a
// pessoa vê em que nível está e quanto falta para o próximo ("quase chegando").
// Os 10 jogos das etapas 2–11 valem até 1000 cada (10.000 no total). Os níveis
// começam curtos e vão ficando mais longos, para o primeiro jogo já subir de nível.

/** Pontos que abrem cada nível (o nível 1 começa no zero; o último é o teto dos 10 jogos). */
export const LEVELS = [0, 500, 1200, 2000, 3000, 4200, 5500, 7000, 8500, 10000] as const

export interface Level {
  /** 1, 2, 3… */
  n: number
  /** Pontos onde este nível começa. */
  from: number
  /** Pontos onde começa o próximo (ausente no último nível). */
  to?: number
  /** Quanto da barra deste nível já foi preenchido (0 a 1). */
  share: number
  /** Pontos que faltam para o próximo nível (0 no último). */
  missing: number
}

export function levelOf(total: number): Level {
  const t = Math.max(0, Math.floor(total))
  let i = 0
  while (i + 1 < LEVELS.length && t >= LEVELS[i + 1]) i++
  const from = LEVELS[i]
  const to = LEVELS[i + 1]
  if (to === undefined) return { n: i + 1, from, share: 1, missing: 0 }
  return { n: i + 1, from, to, share: (t - from) / (to - from), missing: to - t }
}

export type Stars = 0 | 1 | 2 | 3

/** Pontos de um jogo (até 1000) que valem 1, 2 e 3 estrelas. */
export const STAR_POINTS = [250, 550, 850] as const

export function starsOf(points: number): Stars {
  const p = Math.min(points, POINTS_MAX)
  return STAR_POINTS.filter((s) => p >= s).length as Stars
}
