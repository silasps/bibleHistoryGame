import { z } from "zod"
import { ref } from "../refs"
import { ContentBlock } from "../schema"

// FECHAMENTO da apresentação (Rodada 6, pedido do autor em 03/12/2026): a
// resposta para o problema do público, a incerteza do futuro. Ordem, depois do
// Apocalipse: a linha do tempo inteira até hoje → a nossa responsabilidade
// (1Jo 2:15–17) → o que já temos em Cristo (Ef 1:10 e 2:10) → a conclusão do
// autor → o futuro: Cristo voltará (Ap 22:20). Autor, 08/12/2026: "Cristo
// voltará tem que ser o fechamento de tudo porque conclui o livro e aponta para
// uma esperança"; depois, com a imagem de Jesus Rei, a frase dos chefões que ele
// escolheu, a última frase dele, "Se o Cordeiro venceu, a Igreja vencerá", e a
// pergunta de reflexão dele, que é a última tela de tudo.
//
// As frases (`interpretacao`) saem das palavras do autor nesta conversa e são
// RASCUNHO para a revisão dele. As citações (`texto_biblico`) foram conferidas
// na NAA (bible.com, versão 1840) em 03/12/2026, letra por letra.

const FALA = "Sua fala (03/12/2026)"

const Slide = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Rótulo curto no alto do slide. */
  rotulo: z.string().min(1).max(48),
  /** Frase do autor (rascunho). */
  frase: ContentBlock.optional(),
  /** Citações reveladas uma de cada vez com "Aprofundar" (a primeira já aparece). */
  citacoes: z.array(ContentBlock).default([]),
  /** O versículo do plano da semana que este slide retoma (só a referência; o texto vem da linha do tempo). */
  versiculoDaSemana: z.number().int().optional(),
  /** Mostra a pergunta do tema (TEMA_ENFASE) como a pergunta que o slide responde. */
  pergunta: z.boolean().default(false),
  /** Frase no tema de jogo (os chefões), revelada antes do fecho, junto com a imagem. */
  chefoes: ContentBlock.optional(),
  /** A última frase do slide (do autor), revelada com "Aprofundar" depois das citações. */
  fecho: ContentBlock.optional(),
  /** A pergunta de reflexão do autor, revelada por último (depois do fecho), grande no telão. */
  perguntaFinal: ContentBlock.optional(),
  /** Depois da pergunta: "Obrigado", com o QR code e o endereço do site (autor, 09/12/2026). */
  obrigado: z.object({ titulo: z.string().max(20), sub: z.string().max(60), url: z.string().url() }).optional(),
  /** Imagem de fundo (public/art/cenas/<fundo>.webp), quando o autor gerar: fraca no começo, inteira com o fecho. */
  fundo: z.string().regex(/^[a-z0-9-]+$/).optional(),
  /** O slide vem depois da conclusão do autor: é a última tela da apresentação. */
  depoisDaConclusao: z.boolean().default(false),
  seconds: z.number().int().positive(),
})
export type SlideFechamento = z.infer<typeof Slide>

export const FECHAMENTO: SlideFechamento[] = z.array(Slide).parse([
  {
    id: "responsabilidade",
    rotulo: "A nossa responsabilidade",
    frase: {
      kind: "interpretacao",
      text: "Diante desse futuro, temos uma responsabilidade.",
      refs: [ref("1John", 2, 15, 17)],
      label: FALA,
    },
    citacoes: [
      {
        kind: "texto_biblico",
        text: "Não amem o mundo nem as coisas que há no mundo. Se alguém amar o mundo, o amor do Pai não está nele.",
        refs: [ref("1John", 2, 15)],
        quoteVerified: true,
      },
      {
        kind: "texto_biblico",
        text: "Porque tudo o que há no mundo — os desejos da carne, os desejos dos olhos e a soberba da vida — não procede do Pai, mas procede do mundo.",
        refs: [ref("1John", 2, 16)],
        quoteVerified: true,
      },
      {
        kind: "texto_biblico",
        text: "Ora, o mundo passa, bem como os seus desejos; mas aquele que faz a vontade de Deus permanece para sempre.",
        refs: [ref("1John", 2, 17)],
        quoteVerified: true,
      },
    ],
    // 1Jo 2:15 entrou a pedido do autor (03/12/2026): "Não amem o mundo".
    seconds: 30,
  },
  {
    id: "em-cristo",
    rotulo: "O que já temos em Cristo Jesus",
    citacoes: [
      {
        kind: "texto_biblico",
        text: "…de fazer convergir nele, na dispensação da plenitude dos tempos, todas as coisas, tanto as do céu como as da terra.",
        refs: [ref("Eph", 1, 10)],
        quoteVerified: true,
      },
      {
        kind: "texto_biblico",
        text: "Pois somos feitura dele, criados em Cristo Jesus para boas obras, as quais Deus de antemão preparou para que andássemos nelas.",
        refs: [ref("Eph", 2, 10)],
        quoteVerified: true,
      },
    ],
    seconds: 30,
  },
  {
    id: "futuro",
    rotulo: "O futuro",
    pergunta: true,
    frase: {
      kind: "interpretacao",
      text: "Não temos certeza do futuro terreno, mas temos certeza do futuro espiritual.",
      refs: [ref("Rev", 22, 20)],
      label: FALA,
    },
    versiculoDaSemana: 11,
    // Autor, 08/12/2026: "entrando no tema de jogo, todos os chefões ou outros termos que remetem a seres
    // poderosos em games quero que tenha uma outra frase que mostre isso". Ele escolheu esta, com a imagem,
    // antes do Cordeiro. Base: 1Co 15:26 (o último inimigo a ser destruído é a morte) e Ap 20:14.
    chefoes: {
      kind: "interpretacao",
      text: "Até o último chefão, a morte, vai cair.",
      refs: [ref("1Cor", 15, 26), ref("Rev", 20, 14)],
      label: "Sua escolha (08/12/2026)",
    },
    // Autor, 09/12/2026: "no finalzinho fale: se o Cordeiro venceu, então você é mais do que vencedor. E aí
    // coloque na frente a referência" (Rm 8:37). Base também: Ap 17:14. Antes: "…a Igreja vencerá" (08/12).
    fecho: {
      kind: "interpretacao",
      text: "Se o Cordeiro venceu, então você é mais do que vencedor.",
      refs: [ref("Rom", 8, 37), ref("Rev", 17, 14)],
      label: "Sua fala (09/12/2026)",
    },
    // Autor, 08/12/2026: "pergunta de reflexão no fim" (texto dele).
    perguntaFinal: {
      kind: "interpretacao",
      text: "Será que, mesmo sabendo como vai ser o fim, você ainda está com medo do futuro?",
      label: "Sua pergunta (08/12/2026)",
    },
    // Autor, 08/12/2026: "a imagem do Jesus como o rei e todos os inimigos, dragões e outros reis caídos no chão,
    // com a mensagem de que ele venceu, então não precisamos ter medo" (Ap 19:11–21; 20:2, 10; 1Co 15:25).
    // Ele gera a imagem (prompt na página "Imagens para gerar"); sem ela, o slide fica como está.
    fundo: "cristo-vence",
    // Autor (09/12/2026): "depois da pergunta ... um slide falando obrigado, e com o QR Code bem grande e o link",
    // para a pessoa guardar o site (a tela principal: a apresentação e os jogos).
    obrigado: { titulo: "Obrigado!", sub: "Para jogar e rever a história", url: "https://bible-history-game.vercel.app" },
    depoisDaConclusao: true,
    // 20 s do versículo e da frase, 5 s dos chefões, 5 s do fecho, 30 s da pergunta e 5 s do obrigado.
    seconds: 65,
  },
])

export function getFechamento(id: string): SlideFechamento | undefined {
  return FECHAMENTO.find((s) => s.id === id)
}

/** A linha do tempo inteira, no fim (abre o fechamento): o ponto de hoje e as frases do autor. */
export const LINHA_FINAL = {
  hoje: "Hoje · 2026",
  antes: "a.C. · antes de Cristo",
  depois: "d.C. · depois de Cristo",
  seconds: 20,
  /** Frases do autor (rascunho), reveladas com "Aprofundar". */
  passos: [
    { kind: "interpretacao" as const, text: "Nós estamos aqui hoje: podemos viver a palavra hoje e agora.", label: FALA },
    { kind: "interpretacao" as const, text: "Confiar nas promessas do Senhor e andar no caminho da confiança, no caráter dele, porque ele é bom e cuida de nós em todas as coisas.", label: FALA },
    { kind: "interpretacao" as const, text: "Será que ele não pode cuidar também do seu futuro?", label: FALA },
  ],
}

/** A linha vazia, no começo da história (sem texto no telão). */
export const LINHA_INICIO = { seconds: 10 }
