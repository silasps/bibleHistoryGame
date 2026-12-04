import { getBeat } from "../etapas"
import { getItem, type TimelineItem } from "."

// Pontos da linha do tempo em destaque (Rodada 6): no C&N de cada semana e na
// linha final. A referência é a APRESENTAÇÃO: cada tópico mostrado vira um
// ponto, inclusive os que não estavam na linha do tempo antiga (os momentos
// com slide próprio, como o arco-íris e os momentos de Jesus).
//
// Momento não tem data própria: fica com o período do slide em que entra
// (nunca uma data inventada).

/** Id do ponto de um momento com slide próprio. */
export const pontoDoMomento = (beatId: string) => `m-${beatId}`

/** O ponto como item da linha do tempo (o momento herda o período e a cor do tópico). */
export function pontoItem(id: string): TimelineItem | undefined {
  if (!id.startsWith("m-")) return getItem(id)
  const beat = getBeat(id.slice(2))
  const host = beat ? getItem(beat.afterItemId) : undefined
  if (!beat || !host) return undefined
  return {
    ...host,
    id,
    kind: "evento",
    label: beat.label,
    sub: undefined,
    art: beat.art,
    anchor: undefined,
    characterId: undefined,
    historico: undefined,
    reino: undefined,
  }
}

export function pontosItens(ids: readonly string[]): TimelineItem[] {
  return ids.map(pontoItem).filter((i): i is TimelineItem => i !== undefined)
}
