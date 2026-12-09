import { z } from "zod"
import { BibleRef, ContentBlock } from "../schema"
import { ref } from "../refs"

// DESTAQUES da apresentação (autor, 08/12/2026), dois slides só da apresentação ao vivo:
//
// 1. Os "Eu sou" de Jesus: "pode colocar todos os eu sou de Jesus, pode ser no
//    mesmo slide, mas vai aparecendo gradativamente". Citações da NAA conferidas
//    no bible.com (versão 1840) em 08/12/2026: só a frase que começa em "Eu sou".
//
// 3. Quem é Jesus diante da história (autor, 08/12/2026: "um slide mostrando
//    quem ele é frente à história conectando os prds que são diretos sobre sua
//    vinda"). As frases são as dele, na ordem dele; "selo" liga a frase à pista
//    da semana (só o número do selo e a referência do versículo, nunca o texto
//    do PRD). A do descendente de Abraão é sugestão minha ("pode trazer mais
//    alguns que são relevantes"): está no texto do 1º selo dele. O último passo
//    mostra os profetas da vinda; as frases curtas são paráfrases, com as refs
//    (Zacarias pelo resumo dele da semana 7). Rascunho para a revisão do autor.
//
// 2. Os profetas: "para quem que Naum profetizou, para quem que Amós profetizou
//    ... tem profeta que profetiza no exílio, tem profeta que profetiza antes do
//    exílio, tem profeta que vive a entrada do exílio". Para quem e quando: o
//    primeiro versículo de cada livro (refs). A mensagem: a etiqueta do slide de
//    cada profeta ou a frase do resumo do autor (`src/content/overview/resumos`).
//    Rascunho para a revisão do autor.

const Dito = ContentBlock.and(z.object({ kind: z.literal("texto_biblico"), quoteVerified: z.literal(true) }))

export const EU_SOU = z.array(Dito).length(7).parse([
  { kind: "texto_biblico", text: "Eu sou o pão da vida", refs: [ref("John", 6, 35)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou a luz do mundo", refs: [ref("John", 8, 12)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou a porta", refs: [ref("John", 10, 9)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou o bom pastor", refs: [ref("John", 10, 11)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou a ressurreição e a vida", refs: [ref("John", 11, 25)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou o caminho, a verdade e a vida", refs: [ref("John", 14, 6)], quoteVerified: true },
  { kind: "texto_biblico", text: "Eu sou a videira verdadeira", refs: [ref("John", 15, 1)], quoteVerified: true },
])

const Profeta = z.object({
  /** Item da linha do tempo (o mesmo do slide do profeta). */
  itemId: z.string(),
  nome: z.string().max(14),
  /** Para quem ele falou. */
  para: z.string().max(34),
  /** Quando, em relação ao exílio. */
  quando: z.enum(["antes do exílio", "na queda de Jerusalém", "no exílio", "depois do exílio"]),
  /** A mensagem, em poucas palavras (do slide ou do resumo do autor). */
  msg: z.string().max(28),
  refs: z.array(BibleRef).min(1),
})
export type Profeta = z.infer<typeof Profeta>

const Grupo = z.object({ titulo: z.string().max(30), sub: z.string().max(30), profetas: z.array(Profeta).min(1).max(5) })

const p = (itemId: string, nome: string, para: string, quando: Profeta["quando"], msg: string, ...refs: ReturnType<typeof ref>[]): z.input<typeof Profeta> => ({ itemId, nome, para, quando, msg, refs })

export const MAPA_PROFETAS = z.array(Grupo).length(5).parse([
  {
    titulo: "Para Israel, o norte",
    sub: "antes do exílio",
    profetas: [
      p("elias", "Elias", "Israel, o reino do norte", "antes do exílio", "fogo do céu no Carmelo", ref("1Kgs", 18, 36, 39)),
      p("eliseu", "Eliseu", "Israel, o reino do norte", "antes do exílio", "luz para as nações", ref("2Kgs", 2, 13, 15)),
      p("amos", "Amós", "Israel, o reino do norte", "antes do exílio", "justiça", ref("Amos", 1, 1), ref("Amos", 7, 15)),
      p("oseias", "Oseias", "Israel, o reino do norte", "antes do exílio", "amor fiel", ref("Hos", 1, 1, 2)),
    ],
  },
  {
    titulo: "Para Judá, o sul",
    sub: "antes do exílio",
    profetas: [
      p("isaias", "Isaías", "Judá e Jerusalém", "antes do exílio", "Yahweh é salvação", ref("Isa", 1, 1)),
      p("joel", "Joel", "Judá e Jerusalém", "antes do exílio", "o Espírito", ref("Joel", 2, 28, 32)),
      p("miqueias", "Miqueias", "Samaria e Jerusalém", "antes do exílio", "Belém", ref("Mic", 1, 1), ref("Mic", 5, 2)),
      p("sofonias", "Sofonias", "Judá, nos dias de Josias", "antes do exílio", "juízo e remanescente", ref("Zeph", 1, 1)),
      p("habacuque", "Habacuque", "Judá, antes da Babilônia", "antes do exílio", "o justo pela fé", ref("Hab", 1, 6), ref("Hab", 2, 4)),
    ],
  },
  {
    titulo: "Para outras nações",
    sub: "antes do exílio",
    profetas: [
      p("jonas", "Jonas", "Nínive, a capital da Assíria", "antes do exílio", "Nínive se arrepende", ref("Jonah", 1, 2), ref("Jonah", 3, 5)),
      p("naum", "Naum", "Nínive, a capital da Assíria", "antes do exílio", "juízo da Assíria", ref("Nah", 1, 1)),
      p("obadias", "Obadias", "Edom", "na queda de Jerusalém", "juízo de Edom", ref("Obad", 1, 1), ref("Obad", 1, 11)),
    ],
  },
  {
    titulo: "A queda e o exílio",
    sub: "Judá cai; o povo é levado",
    profetas: [
      p("jeremias", "Jeremias", "Judá, até a queda", "na queda de Jerusalém", "o profeta chorão", ref("Jer", 1, 1, 3)),
      p("lamentacoes", "Lamentações", "o povo destruído", "na queda de Jerusalém", "o choro do exílio", ref("Lam", 1, 1)),
      p("ezequiel", "Ezequiel", "os exilados na Babilônia", "no exílio", "fala aos exilados", ref("Ezek", 1, 1, 3)),
      p("daniel", "Daniel", "na corte da Babilônia", "no exílio", "um reino eterno", ref("Dan", 1, 1, 6), ref("Dan", 2, 44)),
    ],
  },
  {
    titulo: "Para os que voltaram",
    sub: "depois do exílio",
    profetas: [
      p("ageu", "Ageu", "os que voltaram do exílio", "depois do exílio", "a casa de Deus primeiro", ref("Hag", 1, 1, 4)),
      p("zacarias", "Zacarias", "os que voltaram do exílio", "depois do exílio", "o Rei que virá", ref("Zech", 1, 1, 3), ref("Zech", 9, 9)),
      p("malaquias", "Malaquias", "os que voltaram do exílio", "depois do exílio", "o último profeta do AT", ref("Mal", 1, 1), ref("Mal", 3, 1)),
    ],
  },
])

/** Para quem e quando, para a linha embaixo do título no slide de cada profeta. */
export function profetaDoItem(itemId: string): Profeta | undefined {
  for (const g of MAPA_PROFETAS) for (const pr of g.profetas) if (pr.itemId === itemId) return pr
  return undefined
}

const Ele = z.object({
  /** Etiqueta curta (fica no alto quando vem a próxima frase). */
  curto: z.string().max(30),
  text: z.string().max(120),
  kind: z.enum(["interpretacao", "parafrase"]),
  refs: z.array(BibleRef).min(1),
  /** A pista da semana que a frase retoma (número do selo e referência). */
  selo: z.string().max(28).optional(),
  /** Sugestão minha, para o autor aprovar. */
  sugestao: z.boolean().default(false),
})
const e = (curto: string, text: string, kind: "interpretacao" | "parafrase", refs: ReturnType<typeof ref>[], selo?: string, sugestao = false): z.input<typeof Ele> => ({ curto, text, kind, refs, selo, sugestao })

export const QUEM_E_JESUS = z.array(Ele).parse([
  e("da linhagem de Davi", "Ele é aquele que veio da linhagem de Davi.", "interpretacao", [ref("2Sam", 7, 12, 16), ref("Matt", 1, 1), ref("Luke", 1, 32, 33)], "3º selo · 2Sm 7:16"),
  e("pisa na cabeça da serpente", "Ele é aquele que pisa na cabeça da serpente.", "interpretacao", [ref("Gen", 3, 15)], "1º selo · Gn 3:15"),
  e("o Cordeiro", "Ele é o Cordeiro que foi entregue para tirar o pecado do povo de uma vez por todas.", "interpretacao", [ref("John", 1, 29), ref("Heb", 10, 10, 14), ref("Lev", 16, 21, 22)], "2º selo · Levítico"),
  e("o judeu perfeito", "Ele é o judeu perfeito.", "interpretacao", [ref("Gal", 4, 4), ref("Matt", 5, 17), ref("Heb", 4, 15)]),
  e("o caminho, a verdade e a vida", "No tabernáculo havia o caminho, a verdade e a vida; e ele diz: eu sou o caminho, a verdade e a vida.", "interpretacao", [ref("John", 14, 6), ref("Heb", 10, 19, 20)]),
  e("o servo sofredor", "Ele é o servo sofredor de quem Isaías falou.", "interpretacao", [ref("Isa", 53, 3, 5)]),
  e("o descendente de Abraão", "Ele é o descendente de Abraão em quem todas as famílias da terra são abençoadas.", "interpretacao", [ref("Gen", 12, 3), ref("Gal", 3, 8), ref("Gal", 3, 16)], "1º selo · Gn 12:3", true),
  e("de quem os profetas falaram", "Ele é aquele de quem os profetas falaram.", "interpretacao", [ref("Luke", 24, 27), ref("Acts", 3, 18)]),
])

const DaVinda = z.object({ nome: z.string().max(12), msg: z.string().max(40), refs: z.array(BibleRef).min(1) })
const v = (nome: string, msg: string, ...refs: ReturnType<typeof ref>[]): z.input<typeof DaVinda> => ({ nome, msg, refs })

/** Os profetas que falaram da vinda dele (último passo de "Quem é ele"). Paráfrases, com as refs. */
export const PROFETAS_DA_VINDA = z.array(DaVinda).parse([
  v("Isaías", "nasce de uma virgem; o servo sofredor", ref("Isa", 7, 14), ref("Isa", 9, 6), ref("Isa", 53, 5)),
  v("Miqueias", "nasce em Belém", ref("Mic", 5, 2)),
  v("Jeremias", "o Renovo justo de Davi", ref("Jer", 23, 5)),
  v("Daniel", "o Filho do Homem e o reino eterno", ref("Dan", 7, 13, 14)),
  v("Oseias", "chamado do Egito", ref("Hos", 11, 1), ref("Matt", 2, 15)),
  v("Zacarias", "o Rei humilde; o transpassado", ref("Zech", 9, 9), ref("Zech", 12, 10)),
  v("Malaquias", "o mensageiro prepara o caminho", ref("Mal", 3, 1)),
])

/** Os destaques como cenas da apresentação. */
export const DESTAQUES = {
  "quem-e-jesus": { title: "Quem é ele", kicker: "Diante da história", seconds: 45 },
  "eu-sou": { title: "Os “Eu sou” de Jesus", kicker: "Evangelho de João", seconds: 35 },
  // Autor (08/12/2026): "pode só mostrar o mapa na tela e eu só pincelo sobre isso". Tudo de uma vez.
  profetas: { title: "Os profetas", kicker: "Para quem e quando", seconds: 20 },
} as const
export type DestaqueId = keyof typeof DESTAQUES
