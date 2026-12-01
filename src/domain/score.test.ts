import { describe, expect, it } from "vitest"
import {
  announceConta,
  announceScore,
  arcaConta,
  arcaScore,
  gamePoints,
  heartConta,
  heartScore,
  lapsConta,
  lapsScore,
  manaConta,
  manaScore,
  seaConta,
  seaScore,
  stagedConta,
  stagedScore,
  starsConta,
  starsScore,
  withBonus,
  type ScoreLine,
} from "./score"

const soma = (lines: ScoreLine[]) => lines.reduce((n, l) => n + l.points, 0)
const T = 75_000

describe("a conta do fim do jogo sempre bate com o total", () => {
  it("arca: pares, erros e o tempo que sobrou", () => {
    const total = arcaScore(7, 2, 7, 12_000, T)
    const conta = withBonus(arcaConta(7, 2), total, 12_000)
    expect(soma(conta)).toBe(total)
    expect(conta.map((l) => l.label)).toEqual(["7 pares na arca", "2 objetos errados", "12 s sobrando"])
  })

  it("arca sem terminar nunca fica negativa", () => {
    const conta = withBonus(arcaConta(1, 3), arcaScore(1, 3, 7, 0, T))
    expect(soma(conta)).toBe(0)
    expect(conta.at(-1)?.label).toBe("Sem pontos negativos")
  })

  it("estrelas passam do teto de 1000", () => {
    const conta = withBonus(starsConta(1200), starsScore(1200))
    expect(soma(conta)).toBe(1000)
    expect(conta.at(-1)?.label).toBe("Teto de 1000 pontos")
  })

  it("jogos em partes, mar, maná, Jericó, Nínive e coração", () => {
    const casos: [ScoreLine[], number][] = [
      [stagedConta(2.5, 4, 400, { count: 3, each: 10 }), stagedScore(2.5, 4, 0, T, 30)],
      [stagedConta(4, 4, 400, { count: 1, each: 10 }), stagedScore(4, 4, 30_000, T, 10)],
      [stagedConta(1 / 3, 3), stagedScore(1 / 3, 3, 0, T)],
      [seaConta(6, true, 2), seaScore(6, 6, true, 8_000, 20_000, 2)],
      [manaConta(20, 2), manaScore(20, 2, true, 5_000, 30_000, 20)],
      [lapsConta(7), lapsScore(7, 7, 9_000, T)],
      [announceConta(6), announceScore(6, 6, 20_000, T)],
      [heartConta(13, 30), heartScore(13, 30, 0, T)],
      [heartConta(30, 30), heartScore(30, 30, 40_000, T)],
    ]
    for (const [linhas, total] of casos) expect(soma(withBonus(linhas, total))).toBe(total)
  })
})

describe("pontos da jornada", () => {
  it("jogos de 1000 valem o que fizeram; os da Etapa 1, a proporção", () => {
    expect(gamePoints(640, 1000)).toBe(640)
    expect(gamePoints(6, 8)).toBe(750)
    expect(gamePoints(100, 100)).toBe(1000)
    expect(gamePoints(5, 0)).toBe(0)
  })
})
