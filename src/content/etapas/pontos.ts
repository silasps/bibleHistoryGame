import { ref } from "../refs"

// A história dos PONTOS ao longo da apresentação (ideia do autor, Rodada 6):
// - na Criação, todos ganham pontos infinitos;
// - no fruto, todos perdem tudo, e a meta para vencer fica impossível de
//   alcançar (a lei: por mais esforço que se faça, não se chega lá);
// - na cruz, só quem toca (aceita) recebe tudo de volta e alcança a meta;
//   quem não toca continua com os seus pontos e a meta (autor, 03/12/2026).
// Todas as frases foram ditadas ou aprovadas pelo autor (03/12/2026).

/** A meta impossível: os 10 jogos somam no máximo 10.000 pontos. */
export const META_PONTOS = 1_000_000

const fmt = (n: number) => n.toLocaleString("pt-BR")

export const PONTOS_TEXTOS = {
  /** Celular, ao terminar a Criação (autor). */
  infinito: "Você tem pontos infinitos!",
  /** Celular, em repouso no jardim, junto do ∞ (autor, 03/12/2026). */
  tudo: "Você tem tudo por aqui.",
  /** Celular, na hora em que a pessoa acerta o fruto, junto do 0 (autor). */
  perdeu: "Você perdeu todos os pontos.",
  /** Celular, logo depois (autor, 03/12/2026). */
  trabalhar: "Você precisa trabalhar para conquistar seus pontos agora.",
  /** A meta, logo depois do fruto (autor). */
  meta: `Para vencer o jogo, você precisa alcançar ${fmt(META_PONTOS)} pontos.`,
  /** A meta, curta (selo de pontos, pódio e telão). */
  metaCurta: `Para vencer: ${fmt(META_PONTOS)} pontos`,
  /** Depois da cruz (aprovado pelo autor). */
  recuperou: "Você recuperou todos os pontos!",
  /** Depois da cruz, a meta (aprovado pelo autor). */
  metaAlcancada: "Meta alcançada pela cruz",
} as const

/**
 * Tela de pontos do celular (pedido do autor, 05/12/2026): o botão "Pontos",
 * a barra de nível ("quase chegando") e as conquistas de cada jogo. Só rótulos
 * de jogo, sem conteúdo bíblico; o autor pode trocar qualquer um.
 */
export const PROGRESSO = {
  botao: "Pontos",
  titulo: "Seus pontos",
  /** Antes do primeiro jogo. */
  antes: "Seus pontos aparecem depois do primeiro jogo.",
  nivel: (n: number) => `Nível ${n}`,
  falta: (pontos: number, nivel: number) => `Faltam ${fmt(pontos)} pontos para o nível ${nivel}`,
  nivelMaximo: "Nível máximo!",
  placar: (place: number, players: number) => `${place}º de ${players} no placar geral`,
  jogos: "Jogos",
  estrelas: "Estrelas",
  podios: "Pódios",
  conquistas: "Seus jogos",
  reliquias: "Relíquias",
  agora: "Agora",
  naoJogado: "Não jogado",
  etapa: (n: number) => `Etapa ${n}`,
  meta: (total: number) => `${fmt(total)} de ${fmt(META_PONTOS)}`,
} as const

/** O convite da cruz, no celular (autor) e o versículo (NAA conferida em 03/12/2026). */
export const CRUZ = {
  convite: "Você quer a salvação que Jesus conquistou por você?",
  acao: "Toque na cruz para receber",
  /** Telão: quantos já receberam. */
  receberam: (n: number, total: number) => `${n} de ${total} ${n === 1 ? "recebeu" : "receberam"}`,
  versiculo: {
    text: "Cancelando o escrito de dívida que era contra nós e que constava de ordenanças, o qual nos era prejudicial, removeu-o inteiramente, cravando-o na cruz.",
    ref: ref("Col", 2, 14),
    quoteVerified: true,
  },
} as const

/** "1.240 de 1.000.000" em porcentagem, para a barra da meta (sempre quase vazia). */
export function metaShare(total: number): number {
  return Math.max(0, Math.min(1, total / META_PONTOS))
}
