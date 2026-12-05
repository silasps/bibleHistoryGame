import { describe, expect, it } from "vitest"
import { LEVELS, levelOf, starsOf } from "./progress"

describe("barra de pontos do celular", () => {
  it("o nível 1 começa no zero e mostra quanto falta para o próximo", () => {
    expect(levelOf(0)).toEqual({ n: 1, from: 0, to: 500, share: 0, missing: 500 })
    expect(levelOf(380)).toMatchObject({ n: 1, missing: 120 })
    expect(levelOf(500)).toMatchObject({ n: 2, from: 500, to: 1200, share: 0 })
    expect(levelOf(1240)).toMatchObject({ n: 3, from: 1200, to: 2000, missing: 760 })
  })

  it("os 10 jogos (10.000 pontos) chegam ao último nível", () => {
    expect(LEVELS.at(-1)).toBe(10_000)
    expect(levelOf(10_000)).toEqual({ n: LEVELS.length, from: 10_000, share: 1, missing: 0 })
    expect(levelOf(9_999).to).toBe(10_000)
  })

  it("cada jogo vale até 3 estrelas", () => {
    expect([0, 249, 250, 549, 550, 849, 850, 1000].map(starsOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
  })
})
