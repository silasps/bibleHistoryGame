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

// Na ordem da história, de Gênesis a Malaquias (autor, 09/12/2026: "quero mais coisas que falem
// sobre ele"). As frases dele ficam como ele escreveu; as minhas são `sugestao`, para ele aprovar.
export const QUEM_E_JESUS = z.array(Ele).parse([
  e("pisa na cabeça da serpente", "Ele é aquele que pisa na cabeça da serpente.", "interpretacao", [ref("Gen", 3, 15)], "1º selo · Gn 3:15"),
  e("o segundo Adão", "Ele é o segundo Adão: pela obediência dele, muitos se tornam justos.", "parafrase", [ref("Rom", 5, 19), ref("1Cor", 15, 45)], undefined, true),
  e("o descendente de Abraão", "Ele é o descendente de Abraão em quem todas as famílias da terra são abençoadas.", "interpretacao", [ref("Gen", 12, 3), ref("Gal", 3, 8), ref("Gal", 3, 16)], "1º selo · Gn 12:3", true),
  e("a nossa Páscoa", "Ele é a nossa Páscoa: o Cordeiro cujo sangue livra da morte.", "interpretacao", [ref("Exod", 12, 13), ref("1Cor", 5, 7)], undefined, true),
  e("o profeta como Moisés", "Ele é o profeta como Moisés, que Deus prometeu levantar no meio do povo.", "parafrase", [ref("Deut", 18, 15), ref("Acts", 3, 22)], undefined, true),
  e("levantado como a serpente", "Ele é como a serpente levantada no deserto: quem olha para ele vive.", "interpretacao", [ref("Num", 21, 8, 9), ref("John", 3, 14, 15)], undefined, true),
  e("Deus no meio do povo", "Ele é Deus no meio do povo, como no tabernáculo: o Emanuel, Deus conosco.", "interpretacao", [ref("Exod", 25, 8), ref("John", 1, 14), ref("Matt", 1, 23)], undefined, true),
  e("o caminho, a verdade e a vida", "No tabernáculo havia o caminho, a verdade e a vida; e ele diz: eu sou o caminho, a verdade e a vida.", "interpretacao", [ref("John", 14, 6), ref("Heb", 10, 19, 20)]),
  e("o sumo sacerdote", "Ele é o sumo sacerdote que entrou no Santo dos Santos de uma vez por todas.", "parafrase", [ref("Lev", 16, 15, 16), ref("Heb", 9, 11, 12)], "2º selo · Levítico", true),
  e("o Cordeiro", "Ele é o Cordeiro que foi entregue para tirar o pecado do povo de uma vez por todas.", "interpretacao", [ref("John", 1, 29), ref("Heb", 10, 10, 14), ref("Lev", 16, 21, 22)], "2º selo · Levítico"),
  e("o judeu perfeito", "Ele é o judeu perfeito.", "interpretacao", [ref("Gal", 4, 4), ref("Matt", 5, 17), ref("Heb", 4, 15)]),
  e("da linhagem de Davi", "Ele é aquele que veio da linhagem de Davi.", "interpretacao", [ref("2Sam", 7, 12, 16), ref("Matt", 1, 1), ref("Luke", 1, 32, 33)], "3º selo · 2Sm 7:16"),
  e("o Rei de um reino sem fim", "Ele é o Rei de um reino que não terá fim.", "parafrase", [ref("2Sam", 7, 16), ref("Luke", 1, 33)], "3º selo · 2Sm 7:16", true),
  e("maior que Salomão", "Ele é maior que Salomão, e o seu corpo é o verdadeiro templo.", "parafrase", [ref("Matt", 12, 42), ref("John", 2, 19, 21)], undefined, true),
  e("maior que Jonas", "Ele é maior que Jonas: três dias, e depois a vida.", "interpretacao", [ref("Jonah", 1, 17), ref("Matt", 12, 40, 41)], undefined, true),
  e("o servo sofredor", "Ele é o servo sofredor de quem Isaías falou.", "interpretacao", [ref("Isa", 53, 3, 5)]),
  e("a redenção completa", "Ele é a redenção completa de que o povo precisava.", "interpretacao", [ref("Gal", 4, 4, 5), ref("Heb", 9, 12)], undefined, true),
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

// 4. "Eu vou vencer!" (autor, 09/12/2026): depois da cruz e da ressurreição, o público repete em
//    coro; depois, a virada: "você só está falando as palavras de Jesus". As frases são dele; as
//    citações, da NAA conferida no bible.com em 09/12/2026 (Jo 16:33; Rm 8:37; Mt 10:39).
//
// 5. "Ser perseguido é vencer?" (autor, 09/12/2026): quando a Igreja começa a ser perseguida.

const Passo = z.object({ text: z.string().max(130), citacao: ContentBlock.optional() })

export const VENCER = {
  coro: "Eu vou vencer!",
  /**
   * Autor (09/12/2026): primeiro só "Eu vou vencer!"; na Próxima, o rosto de Jesus ressuscitado aparece
   * devagar, do fundo (public/art/cenas/cristo-ressurreto.webp; enquanto ela não chega, a imagem da ressurreição (items/ressurreicao)).
   */
  rosto: { passo: "O rosto de Jesus ressuscitado aparece.", arquivo: "cristo-ressurreto", reserva: "ressurreicao" },
  passos: z.array(Passo).parse([
    {
      text: "Na verdade, você só está falando as palavras de Jesus.",
      citacao: { kind: "texto_biblico", text: "No mundo, vocês passam por aflições; mas tenham coragem: eu venci o mundo.", refs: [ref("John", 16, 33)], quoteVerified: true },
    },
    {
      text: "Se ele venceu, você vai vencer, se estiver conectado nele.",
      citacao: { kind: "texto_biblico", text: "Em todas estas coisas, porém, somos mais que vencedores, por meio daquele que nos amou.", refs: [ref("Rom", 8, 37)], quoteVerified: true },
    },
    { text: "Mas vitória, para ele, nem sempre tem o mesmo significado que para nós." },
  ]),
}

export const PERDER = {
  pergunta: "Ser perseguido é vencer?",
  convite: "Você está disposto a perder por Jesus…",
  lista: z.array(z.string().max(50)).parse(["a sua carreira", "o seu plano de ficar rico", "o seu plano de ter um casamento perfeito", "tudo o que você projeta para o futuro?"]),
  citacao: ContentBlock.parse({
    kind: "texto_biblico",
    text: "Quem acha a sua vida a perderá; e quem perde a vida por minha causa, esse a achará.",
    refs: [ref("Matt", 10, 39)],
    quoteVerified: true,
  }),
}

/**
 * O coro embaixo do PRD aberto (autor, 09/12/2026): "Eu vou vencer!" até a cruz; na pista 8
 * (Mt 28:5–6) nada, porque o slide seguinte é o coro grande; depois de Jesus, "Ele venceu!".
 */
export function coroDaPista(n: number): string | undefined {
  if (n < 8) return VENCER.coro
  if (n === 8) return undefined
  return "Ele venceu!"
}

/**
 * O martírio dos apóstolos (autor, 09/12/2026: "um slide que mostra o martírio ... o nome dos
 * discípulos martirizados e qual foi o ano, ou a média de ano"). Fontes que ele autorizou:
 * a Bíblia, a linha do tempo da escola e o Bible Hub (biblehub.com/q/why_did_the_apostles_die.htm;
 * how_did_apostle_peter_die.htm; how_did_apostle_paul_die.htm). Só Tiago, Pedro e Paulo têm data;
 * os outros, só como morreram segundo a tradição (nada de inventar ano).
 */
const Martir = z.object({ nome: z.string().max(26), como: z.string().max(34), quando: z.string().max(16).optional(), refs: z.array(BibleRef).default([]) })
const m = (nome: string, como: string, quando?: string, ...refs: ReturnType<typeof ref>[]): z.input<typeof Martir> => ({ nome, como, quando, refs })
// Autor (09/12/2026): no lugar de onde, como (ou por quem) foram martirizados, sem a etiqueta da
// tradição. Tudo conforme o Bible Hub (why_did_the_apostles_die.htm); onde ele não diz, "não se sabe como".
export const MARTIRIO = {
  comData: z.array(Martir).parse([
    m("Tiago, irmão de João", "À espada, por ordem de Herodes", "± 44 d.C.", ref("Acts", 12, 1, 2)),
    m("Pedro", "Crucificado, no tempo de Nero", "64–68 d.C.", ref("John", 21, 18, 19)),
    m("Paulo", "Decapitado, por ordem de Nero", "64–68 d.C.", ref("2Tim", 4, 6, 7)),
  ]),
  /** Pela tradição da igreja (Bible Hub): como, sem o ano. */
  tradicao: z.array(Martir).parse([
    m("André", "Crucificado numa cruz em X"),
    m("Filipe", "Crucificado ou apedrejado"),
    m("Tomé", "Morto com uma lança"),
    m("Mateus", "As tradições divergem"),
    m("Bartolomeu", "Esfolado e decapitado"),
    m("Tiago, filho de Alfeu", "Apedrejado"),
    m("Judas Tadeu", "Não se sabe como"),
    m("Simão, o zelote", "Serrado ao meio"),
    m("Matias", "As tradições divergem"),
  ]),
  /** Bible Hub: "reliable traditions do not depict John as martyred". */
  joao: "João é o único que não morre mártir.",
}

/**
 * João escreve para a igreja (autor, 09/12/2026): "cuidado com os falsos profetas ... Jesus é
 * Deus, ele veio, eu sou testemunha, eu toquei nele, eu estive com ele". Paráfrases, uma por Próxima.
 */
export const JOAO_ESCREVE = z.array(ContentBlock).parse([
  { kind: "parafrase", text: "Cuidado com os falsos profetas.", refs: [ref("1John", 4, 1)] },
  { kind: "parafrase", text: "Jesus é Deus.", refs: [ref("John", 1, 1), ref("John", 1, 14)] },
  { kind: "parafrase", text: "Eu vi, eu toquei, eu estive com ele.", refs: [ref("1John", 1, 1, 3)] },
])

/**
 * O Apocalipse é a revelação de Jesus (autor, 09/12/2026: "não é revelação do fim dos tempos, mas é
 * uma revelação de quem Jesus é ... ele é o Cordeiro, o único capaz de tirar os selos, o sacrifício
 * perfeito, o Senhor dos senhores, o Rei dos reis ... assim como foi no tempo do dilúvio. Ele é a
 * arca ... Ele venceu. E porque ele venceu, você também é mais do que vencedor nele").
 */
export const REVELACAO = {
  sub: ContentBlock.parse({ kind: "interpretacao", text: "Não é só sobre o fim dos tempos: é sobre quem Jesus é.", refs: [ref("Rev", 1, 1)] }),
  eleE: z.array(ContentBlock).parse([
    { kind: "parafrase", text: "o Cordeiro", refs: [ref("Rev", 5, 6)] },
    { kind: "parafrase", text: "o único digno de abrir os selos", refs: [ref("Rev", 5, 9)] },
    { kind: "interpretacao", text: "o sacrifício perfeito", refs: [ref("Rev", 5, 9), ref("Rev", 5, 12)] },
    { kind: "parafrase", text: "o Rei dos reis e Senhor dos senhores", refs: [ref("Rev", 19, 16)] },
    { kind: "analogia", text: "a arca: quem quer ser salvo precisa entrar nela", refs: [ref("Matt", 24, 37, 39), ref("1Pet", 3, 20, 21)] },
  ]),
  fim: z.array(ContentBlock).parse([
    { kind: "interpretacao", text: "Ele vem com graça para uns e com juízo para outros, como no dilúvio.", refs: [ref("Matt", 24, 37, 39), ref("Rev", 22, 12)] },
    // "Mais do que vencedor" (Rm 8:37) fica para o último slide, como ele pediu depois.
    { kind: "parafrase", text: "Ele venceu.", refs: [ref("Rev", 5, 5), ref("Rev", 17, 14)] },
  ]),
}

/**
 * O Reino chegou: o que Jesus fez (autor, 09/12/2026: "um slide que fale das coisas principais que ele
 * fez... multiplicação de pães e peixes, andou sobre as águas, acalmou a tempestade, ressuscitou Lázaro,
 * etc, os principais"). Rascunho para ele aprovar: paráfrases, uma por Próxima, na ordem dos Evangelhos.
 */
export const OBRAS = z.array(ContentBlock).parse([
  { kind: "parafrase", text: "Transforma água em vinho", refs: [ref("John", 2, 1, 11)] },
  { kind: "parafrase", text: "Acalma a tempestade", refs: [ref("Mark", 4, 35, 41)] },
  { kind: "parafrase", text: "Cura cegos, coxos e leprosos", refs: [ref("Matt", 11, 4, 5)] },
  { kind: "parafrase", text: "Multiplica cinco pães e dois peixes", refs: [ref("John", 6, 1, 14)] },
  { kind: "parafrase", text: "Anda sobre as águas", refs: [ref("Matt", 14, 22, 33)] },
  { kind: "parafrase", text: "Ressuscita Lázaro", refs: [ref("John", 11, 38, 44)] },
])

/** Os destaques como cenas da apresentação. */
export const DESTAQUES = {
  // Autor (09/12/2026): primeiro o jogo do cesto (o menino salvo no Nilo); depois, o encontro na sarça.
  sarca: { title: "Moisés e a sarça ardente", kicker: "Êxodo 3", seconds: 15 },
  // Autor (09/12/2026): depois do mapa dos profetas, já o jogo de Jonas em Nínive (os slides de Amós e Isaías saem).
  ninive: { title: "Jonas e Nínive", kicker: "Jonas 3", seconds: 10 },
  "quem-e-jesus": { title: "Quem é ele", kicker: "Diante da história", seconds: 70 },
  vencer: { title: "Eu vou vencer!", kicker: "Todos juntos", seconds: 45 },
  perder: { title: "Ser perseguido é vencer?", kicker: "A Igreja perseguida", seconds: 35 },
  "eu-sou": { title: "Os “Eu sou” de Jesus", kicker: "Evangelho de João", seconds: 35 },
  obras: { title: "O que Jesus fez", kicker: "Os sinais do Reino", seconds: 30 },
  // Autor (08/12/2026): "pode só mostrar o mapa na tela e eu só pincelo sobre isso". Tudo de uma vez.
  profetas: { title: "Os profetas", kicker: "Para quem e quando", seconds: 20 },
  // Semanas 10 e 11 (autor, 09/12/2026): o martírio no lugar de "Até o fim"; João e o Apocalipse.
  martirio: { title: "O martírio dos apóstolos", kicker: "A Igreja perseguida", seconds: 30 },
  "joao-escreve": { title: "João escreve para a igreja", kicker: "1, 2 e 3 João · Evangelho de João", seconds: 30 },
  revelacao: { title: "A revelação de Jesus", kicker: "Apocalipse", seconds: 45 },
} as const
export type DestaqueId = keyof typeof DESTAQUES
