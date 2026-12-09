import "server-only"

import { z } from "zod"
import { excerpts } from "../overview"
import { WeekConnection } from "../overview/schema"

/**
 * Parte de um trecho PÚBLICO do resumo do autor (de `desde` até o fim de `ate`),
 * com a primeira letra maiúscula e ponto final. Falha se o trecho mudar.
 */
function trecho(id: string, desde?: string, ate?: string): string {
  const text = excerpts.find((e) => e.id === id)?.text
  if (!text) throw new Error(`PRD: trecho ${id} não existe`)
  const i = desde ? text.indexOf(desde) : 0
  const j = ate ? text.indexOf(ate, Math.max(0, i)) : -1
  if (i < 0 || (ate && j < 0)) throw new Error(`PRD: marcadores não encontrados em ${id}`)
  const s = text.slice(i, ate ? j + ate.length : text.length).trim()
  const out = s.charAt(0).toUpperCase() + s.slice(1)
  return /[.!?]$/.test(out) ? out : `${out}.`
}

// Autor (08/12/2026): "eu quero que tenha um mistério até a chegada de Jesus, então pode
// falar de redenção, plano redentivo, plano redentor, mas ainda não apresenta ele". Nas
// semanas 1 a 7, o texto dele vai até antes do nome (cortes mínimos, marcados abaixo).
//
// Parágrafo do PRD de cada semana, do resumo do autor. Só sai do servidor
// depois que o apresentador libera a semana (ao vivo) ou que o jogador abre o
// selo da semana (jogo). O versículo para memorizar é público e fica em
// overview/timeline.ts.
const CONNECTIONS = z.array(WeekConnection).parse([
  {
    week: 1,
    blocks: [
      "Aqui Deus promete resolver o problema, mas esta solução ainda é uma promessa, e os próximos capítulos de Gênesis e Êxodo vão trazer um pano de fundo para a entrada triunfal desta solução.",
      "Deus não somente promete resolver o problema: Ele está ensinando um povo como exemplo para que “todas as famílias da terra sejam abençoadas da mesma forma”.",
    ],
  },
  {
    week: 2,
    blocks: [
      "Deus estabeleceu uma série de rituais para que fosse possível Ele se relacionar com o povo e, como lá no jardim o homem havia sido separado de Deus, agora Ele encontra um meio de se relacionar novamente, fazendo um convite através de cada lei, ritual e mandamento.",
      // Era "o que conecta com a vida de Cristo" (mistério até a semana 8).
      "O meio do livro, capítulo 16, vai falar sobre a expiação por todo o povo, o que conecta com o plano redentor.",
    ],
  },
  // Rodada 6 (autor, 03/12/2026): onde não há parágrafo "PRD -", vale a breve explicação
  // que está no corpo do resumo dele. Esse texto já é público (trechos do resumo), então
  // aqui fica só a referência ao trecho, sem cópia. Semana 3: a confirmar com o autor
  // (o resumo não explica 2Sm 7:16; este trecho fala de Js 1:7–8).
  { week: 3, blocks: [trecho("r03-renovacao")] },
  {
    week: 4,
    blocks: [
      "Diante de toda a maldade humana e do desejo insistente de se afastar do Senhor, Deus apresenta um caminho, sua graça, e dá esperança a todo aquele que o buscar de que sua oração será ouvida e sua terra será sarada; e essa graça é derramada de forma abundante.",
    ],
  },
  {
    week: 5,
    blocks: [
      "A mensagem central da maioria dos profetas é a mesma. Ou seja: lembrem-se do que já foi dito. Nada novo está sendo dado. É um chamado a praticar as leis do Senhor, que são justas e cheias de misericórdia, e praticá-las requer humildade, pois é preciso confiar que o Senhor instruiu aquilo que é o melhor para a vida.",
    ],
  },
  { week: 6, blocks: [trecho("r06-ezequiel-restauracao", "Entretanto, entre um juízo", "renovados no seu interior")] },
  // Até "redenção plena necessária" (o resumo segue com "ou seja, a redenção de Cristo").
  { week: 7, blocks: [trecho("r07-purificar", undefined, "redenção plena necessária")] },
  { week: 8, blocks: [trecho("r08-ressurreicao", "Em outras palavras", "está se realizando")] },
  {
    week: 9,
    blocks: [trecho("r09-espera", "os discípulos foram obedientes", "havia sido inaugurado"), trecho("r09-pentecostes", "Em Atos 2 vemos", "estavam sentados")],
  },
  // Semana 10 (06/12/2026): o resumo não tem parágrafo "PRD -"; vale a explicação de Rm 5:10 no corpo dele.
  {
    week: 10,
    blocks: [trecho("r10-romanos", "Paulo vai explicar", "a paz com Deus"), trecho("r10-romanos", "Através desse versículo")],
  },
])

const byWeek = new Map(CONNECTIONS.map((c) => [c.week, c]))

export function getWeekConnection(week: number): WeekConnection | undefined {
  return byWeek.get(week)
}

export function allWeekConnections(): WeekConnection[] {
  return CONNECTIONS
}
