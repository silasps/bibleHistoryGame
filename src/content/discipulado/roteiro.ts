import { z } from "zod"

// DISCIPULADO: uma apresentação para a igreja, separada da apresentação da
// escola (autor, 16/12/2026). A história bíblica contada pelas histórias mais
// conhecidas, de Gênesis até as igrejas, mostrando que os apóstolos
// discipulavam lembrando o que foi escrito e que tudo aponta para Cristo.
// Sem jogos e sem celular do público: telão + painel do pregador.
//
// Este arquivo é só o que vai ao telão (títulos, imagens e versículos). O que
// o pregador fala fica em ./fala.ts (server-only), que nunca vai ao telão.
//
// Versículos: NAA, conferidos palavra por palavra na Bíblia Online
// (bibliaonline.com.br/naa) em 16/12/2026. Onde o versículo começa com o
// travessão de diálogo, a citação começa depois dele; "…" marca o corte.
// Títulos, frases e a ordem são RASCUNHO para a revisão do autor.

const Verso = z.object({ ref: z.string().min(3), texto: z.string().min(5) })
export type Verso = z.infer<typeof Verso>

export const ROTULOS = {
  escrito: "Está escrito",
  lembra: "O Novo Testamento lembra",
  cristo: "Aponta para Cristo",
  discipulado: "Discipulado",
  jesus: "Jesus lembra",
} as const
export type Rotulo = keyof typeof ROTULOS

const Item = z.object({
  rotulo: z.string().min(1).max(28),
  /** Imagem em public/art/items (a mesma da apresentação da escola). */
  arte: z.string().optional(),
  nota: z.string().max(24).optional(),
})
export type ItemGaleria = z.infer<typeof Item>

/** Cada passo é um clique de "Próxima" dentro do slide. */
const Passo = z.union([
  z.object({ v: Verso, rotulo: z.enum(Object.keys(ROTULOS) as [Rotulo, ...Rotulo[]]).optional() }),
  z.object({ frase: z.string().min(3).max(140), rotulo: z.enum(Object.keys(ROTULOS) as [Rotulo, ...Rotulo[]]).optional() }),
  z.object({ itens: z.array(Item).min(1).max(10) }),
])
export type Passo = z.infer<typeof Passo>

const Slide = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Em que parte da história estamos (aparece pequeno no telão). */
  parte: z.string().max(24),
  tipo: z.enum(["abertura", "historia", "verso", "galeria"]),
  titulo: z.string().min(2).max(40),
  sub: z.string().max(48).optional(),
  arte: z.string().optional(),
  /** Abertura: imagens do fundo. */
  colagem: z.array(z.string()).optional(),
  /** Galeria: como os itens aparecem. */
  estilo: z.enum(["caminho", "trilha", "nuvem"]).optional(),
  /** Nuvem: imagem que ocupa o centro no último passo. */
  centro: z.string().optional(),
  passos: z.array(Passo).max(9),
  /** Tempo de fala estimado. */
  segundos: z.number().int().min(15).max(300),
  /** Extra: fica oculto por padrão; o pregador marca no painel se quiser usar. */
  extra: z.boolean().default(false),
})
export type SlideDiscipulado = z.infer<typeof Slide>

const v = (ref: string, texto: string) => ({ ref, texto })

export const ROTEIRO: SlideDiscipulado[] = z.array(Slide).parse([
  // ─── Abertura ────────────────────────────────────────────────────────────
  {
    id: "abertura",
    parte: "Discipulado",
    tipo: "abertura",
    titulo: "De volta às bases",
    sub: "A história que forma discípulos",
    colagem: ["criacao", "noe", "abraao", "exodo", "davi", "daniel", "jesus", "pentecostes"],
    passos: [],
    segundos: 30,
  },
  {
    id: "caminhada",
    parte: "Abertura",
    tipo: "galeria",
    estilo: "caminho",
    titulo: "A nossa caminhada",
    passos: [
      { itens: [{ rotulo: "Discipulado", nota: "o ano passado" }] },
      { itens: [{ rotulo: "Vida do discipulado", nota: "este ano" }] },
      { itens: [{ rotulo: "Restauração", nota: "o ano que vem" }] },
      { frase: "Receber pelo discipulado, ser usado como discípulo e cumprir o Ide, onde estiver." },
    ],
    segundos: 75,
  },
  {
    id: "metodo",
    parte: "Abertura",
    tipo: "galeria",
    estilo: "caminho",
    titulo: "O jeito de Jesus",
    sub: "No caminho de Emaús",
    passos: [
      { v: v("Lc 24:27", "E, começando por Moisés e todos os Profetas, explicou-lhes o que constava a respeito dele em todas as Escrituras."), rotulo: "escrito" },
      { itens: [{ rotulo: "O que aconteceu?" }] },
      { itens: [{ rotulo: "O que ficou escrito?" }] },
      { itens: [{ rotulo: "Como aponta para Cristo?" }] },
    ],
    segundos: 75,
  },

  // ─── O começo ────────────────────────────────────────────────────────────
  {
    id: "principio",
    parte: "O começo",
    tipo: "historia",
    titulo: "No princípio",
    sub: "Gênesis 1–3",
    arte: "criacao",
    passos: [
      { v: v("Gn 1:1", "No princípio, Deus criou os céus e a terra."), rotulo: "escrito" },
      { v: v("Gn 3:15", "Porei inimizade entre você e a mulher, entre a sua descendência e o descendente dela. Este lhe ferirá a cabeça, e você lhe ferirá o calcanhar."), rotulo: "escrito" },
      { v: v("Gl 4:4", "Mas, quando chegou a plenitude do tempo, Deus enviou o seu Filho, nascido de mulher, nascido sob a lei…"), rotulo: "cristo" },
    ],
    segundos: 90,
  },

  // ─── Noé ─────────────────────────────────────────────────────────────────
  {
    id: "noe",
    parte: "Noé",
    tipo: "historia",
    titulo: "Noé e a arca",
    sub: "Gênesis 6–9",
    arte: "noe",
    passos: [
      { v: v("Gn 6:22", "Foi o que Noé fez. Conforme tudo o que Deus lhe havia ordenado, assim ele fez."), rotulo: "escrito" },
      { v: v("Hb 11:7", "Pela fé, Noé, divinamente instruído a respeito de acontecimentos que ainda não se viam e sendo temente a Deus, construiu uma arca para a salvação de sua família…"), rotulo: "lembra" },
      { v: v("Mt 24:37", "Pois assim como foi nos dias de Noé, assim será também a vinda do Filho do Homem."), rotulo: "cristo" },
    ],
    segundos: 120,
  },

  // ─── Abraão ──────────────────────────────────────────────────────────────
  {
    id: "abraao",
    parte: "Abraão",
    tipo: "historia",
    titulo: "O chamado de Abraão",
    sub: "Gênesis 12–18",
    arte: "abraao",
    passos: [
      { v: v("Gn 12:1", "Saia da sua terra, da sua parentela e da casa do seu pai e vá para a terra que lhe mostrarei."), rotulo: "escrito" },
      { v: v("Hb 11:8", "Pela fé, Abraão, quando chamado, obedeceu, a fim de ir para um lugar que devia receber como herança; e partiu sem saber para onde ia."), rotulo: "lembra" },
      { v: v("Gn 18:19", "Porque eu o escolhi para que ordene aos seus filhos e a sua casa depois dele, a fim de que guardem o caminho do Senhor…"), rotulo: "discipulado" },
      { v: v("Jo 8:56", "Abraão, o pai de vocês, alegrou-se por ver o meu dia; e ele viu esse dia e ficou alegre."), rotulo: "cristo" },
    ],
    segundos: 120,
  },
  {
    id: "moria",
    parte: "Abraão",
    tipo: "historia",
    titulo: "Deus proverá",
    sub: "Gênesis 22",
    arte: "sacrificio-isaque",
    passos: [
      { v: v("Gn 22:8", "Deus proverá para si o cordeiro para o holocausto, meu filho. E os dois seguiam juntos."), rotulo: "escrito" },
      { v: v("Hb 11:19", "Abraão considerou que Deus era poderoso até para ressuscitar Isaque dentre os mortos, de onde também figuradamente o recebeu de volta."), rotulo: "lembra" },
      { v: v("Jo 1:29", "Eis o Cordeiro de Deus, que tira o pecado do mundo!"), rotulo: "cristo" },
    ],
    segundos: 120,
  },

  // ─── José ────────────────────────────────────────────────────────────────
  {
    id: "jose",
    parte: "José",
    tipo: "historia",
    titulo: "José no Egito",
    sub: "Gênesis 37–50",
    arte: "migracao-egito",
    passos: [
      { v: v("Gn 50:20", "Vocês, na verdade, planejaram o mal contra mim; porém Deus o tornou em bem, para fazer, como estão vendo agora, que se conserve a vida de muita gente."), rotulo: "escrito" },
      { v: v("Hb 11:22", "Pela fé, José, próximo do seu fim, fez menção do êxodo dos filhos de Israel, bem como deu ordens a respeito de seus próprios ossos."), rotulo: "lembra" },
    ],
    segundos: 90,
    extra: true,
  },

  // ─── Moisés ──────────────────────────────────────────────────────────────
  {
    id: "pascoa",
    parte: "Moisés",
    tipo: "historia",
    titulo: "A Páscoa e o mar",
    sub: "Êxodo 12–14",
    arte: "exodo",
    passos: [
      { v: v("Êx 12:13", "O sangue será um sinal para indicar as casas em que vocês se encontram. Quando eu vir o sangue, passarei por vocês…"), rotulo: "escrito" },
      { v: v("Êx 12:26–27", "Quando os seus filhos perguntarem: \"Que rito é este?\", respondam: \"É o sacrifício da Páscoa ao Senhor, que passou por cima das casas dos filhos de Israel no Egito…\""), rotulo: "discipulado" },
      { v: v("1Co 5:7", "Pois também Cristo, nosso Cordeiro pascal, foi sacrificado."), rotulo: "cristo" },
    ],
    segundos: 150,
  },
  {
    id: "shema",
    parte: "Moisés",
    tipo: "historia",
    titulo: "Escute, Israel",
    sub: "Deuteronômio 6",
    arte: "alianca-sinai",
    passos: [
      { v: v("Dt 6:4–5", "Escute, Israel, o Senhor, nosso Deus, é o único Senhor. Portanto, ame o Senhor, seu Deus, de todo o seu coração, de toda a sua alma e com toda a sua força."), rotulo: "escrito" },
      { v: v("Dt 6:6–7", "Estas palavras que hoje lhe ordeno estarão no seu coração. Você as inculcará a seus filhos, e delas falará quando estiver sentado em sua casa, andando pelo caminho, ao deitar-se e ao levantar-se."), rotulo: "discipulado" },
      { v: v("Mt 22:37–38", "\"Ame o Senhor, seu Deus, de todo o seu coração, de toda a sua alma e de todo o seu entendimento.\" Este é o grande e primeiro mandamento."), rotulo: "jesus" },
    ],
    segundos: 120,
  },
  {
    id: "deserto",
    parte: "Moisés",
    tipo: "historia",
    titulo: "No deserto",
    sub: "Êxodo 16; Números 21",
    arte: "peregrinacao",
    passos: [
      { v: v("Jo 6:35", "Eu sou o pão da vida. Quem vem a mim jamais terá fome, e quem crê em mim jamais terá sede."), rotulo: "cristo" },
      { v: v("Jo 3:14", "E assim como Moisés levantou a serpente no deserto, assim também é necessário que o Filho do Homem seja levantado…"), rotulo: "cristo" },
    ],
    segundos: 90,
    extra: true,
  },

  // ─── Josué ───────────────────────────────────────────────────────────────
  {
    id: "josue",
    parte: "Josué",
    tipo: "historia",
    titulo: "As pedras e as muralhas",
    sub: "Josué 4; 6; 24",
    arte: "josue",
    passos: [
      { v: v("Js 4:6–7", "E, no futuro, quando os seus filhos perguntarem: \"O que significam estas pedras para vocês?\", respondam que as águas do Jordão foram cortadas diante da arca da aliança do Senhor…"), rotulo: "discipulado" },
      { v: v("Hb 11:30", "Pela fé, ruíram as muralhas de Jericó, depois de rodeadas por sete dias."), rotulo: "lembra" },
      { v: v("Js 24:15", "…escolham hoje a quem vão servir… Eu e a minha casa serviremos o Senhor."), rotulo: "escrito" },
    ],
    segundos: 120,
  },

  // ─── Juízes ──────────────────────────────────────────────────────────────
  {
    id: "geracao",
    parte: "Juízes",
    tipo: "verso",
    titulo: "Uma nova geração",
    sub: "Juízes 2",
    passos: [
      { v: v("Jz 2:10", "Toda aquela geração também morreu e foi reunida aos seus pais. E, depois dela, se levantou uma nova geração, que não conhecia o Senhor, nem as obras que ele havia feito por Israel."), rotulo: "escrito" },
      { v: v("Jz 21:25", "Naqueles dias, não havia rei em Israel; cada um fazia o que achava mais certo."), rotulo: "escrito" },
    ],
    segundos: 90,
  },
  {
    id: "gideao",
    parte: "Juízes",
    tipo: "historia",
    titulo: "Gideão e os 300",
    sub: "Juízes 6–7",
    arte: "gideao",
    passos: [
      { v: v("Jz 6:15", "Ah! Meu Senhor! Como livrarei Israel? Eis que a minha família é a mais pobre em Manassés, e eu sou o menor na casa de meu pai."), rotulo: "escrito" },
      { v: v("Jz 7:2", "É demais o povo que está com você, para eu entregar os midianitas nas suas mãos. Israel poderia se gloriar contra mim, dizendo: \"A minha própria mão me livrou.\""), rotulo: "escrito" },
      { v: v("Hb 11:32–34", "E que mais direi? Certamente me faltará o tempo necessário para falar de Gideão, de Baraque, de Sansão, de Jefté, de Davi, de Samuel e dos profetas… da fraqueza tiraram força…"), rotulo: "lembra" },
    ],
    segundos: 120,
  },
  {
    id: "sansao",
    parte: "Juízes",
    tipo: "historia",
    titulo: "Sansão",
    sub: "Juízes 13–16",
    arte: "sansao",
    passos: [{ v: v("Jz 16:28", "Senhor Deus, peço-te que te lembres de mim. Dá-me força só mais esta vez, ó Deus…"), rotulo: "escrito" }],
    segundos: 120,
  },
  {
    id: "rute",
    parte: "Juízes",
    tipo: "historia",
    titulo: "Rute e Noemi",
    sub: "Rute 1–4",
    arte: "rute-boaz",
    passos: [
      { v: v("Rt 1:16", "…aonde quer que você for, irei eu; e onde quer que pousar, ali pousarei eu. O seu povo é o meu povo, e o seu Deus é o meu Deus."), rotulo: "discipulado" },
      { v: v("Mt 1:5", "Salmom gerou Boaz, cuja mãe foi Raabe; Boaz gerou Obede, cuja mãe foi Rute; e Obede gerou Jessé…"), rotulo: "cristo" },
    ],
    segundos: 90,
    extra: true,
  },
  {
    id: "samuel",
    parte: "Juízes",
    tipo: "historia",
    titulo: "Fala, Senhor",
    sub: "1 Samuel 3",
    arte: "samuel",
    passos: [
      { v: v("1Sm 3:10", "Fala, porque o teu servo ouve."), rotulo: "escrito" },
      { v: v("1Sm 3:19", "Samuel crescia, e o Senhor estava com ele e não deixou que nenhuma de suas palavras caísse por terra."), rotulo: "escrito" },
    ],
    segundos: 90,
    extra: true,
  },

  // ─── Os reis e os profetas ───────────────────────────────────────────────
  {
    id: "davi",
    parte: "Os reis",
    tipo: "historia",
    titulo: "Davi e Golias",
    sub: "1 Samuel 17",
    arte: "davi",
    passos: [
      { v: v("1Sm 17:45", "Você vem contra mim com espada, com lança e com escudo. Eu, porém, vou contra você em nome do Senhor dos Exércitos…"), rotulo: "escrito" },
      { v: v("1Sm 17:47", "Toda esta multidão saberá que o Senhor salva, não com espada, nem com lança. Porque do Senhor é a guerra…"), rotulo: "escrito" },
      { v: v("Lc 1:32", "Este será grande e será chamado Filho do Altíssimo. Deus, o Senhor, lhe dará o trono de Davi, seu pai."), rotulo: "cristo" },
    ],
    segundos: 120,
  },
  {
    id: "elias",
    parte: "Os profetas",
    tipo: "historia",
    titulo: "Elias e Eliseu",
    sub: "1 Reis 18–19; 2 Reis 2",
    arte: "elias",
    passos: [
      { v: v("1Rs 18:21", "Até quando vocês ficarão pulando de um lado para outro? Se o Senhor é Deus, sigam-no; se é Baal, sigam-no."), rotulo: "escrito" },
      { v: v("2Rs 2:9", "Quero receber por herança porção dobrada do seu espírito."), rotulo: "discipulado" },
    ],
    segundos: 120,
  },
  {
    id: "jonas",
    parte: "Os profetas",
    tipo: "historia",
    titulo: "Jonas e Nínive",
    sub: "Jonas 1–4",
    arte: "jonas",
    passos: [
      { v: v("Jn 4:11", "E você não acha que eu deveria ter muito mais compaixão da grande cidade de Nínive…?"), rotulo: "escrito" },
      { v: v("Mt 12:40", "Porque assim como Jonas esteve três dias e três noites no ventre do grande peixe, assim o Filho do Homem estará três dias e três noites no coração da terra."), rotulo: "cristo" },
    ],
    segundos: 120,
    extra: true,
  },
  {
    id: "josias",
    parte: "Os reis",
    tipo: "historia",
    titulo: "O livro encontrado",
    sub: "2 Reis 22–23",
    arte: "josias",
    passos: [
      { v: v("2Rs 22:8", "Achei o Livro da Lei na Casa do Senhor."), rotulo: "escrito" },
      { v: v("2Rs 22:11", "Quando ouviu as palavras do Livro da Lei, o rei rasgou as suas roupas."), rotulo: "escrito" },
      { v: v("2Rs 23:3", "O rei se pôs em pé junto à coluna e fez aliança diante do Senhor, para o seguir, guardar os seus mandamentos… de todo o coração e de toda a alma…"), rotulo: "escrito" },
    ],
    segundos: 90,
    extra: true,
  },

  // ─── O exílio e a volta ──────────────────────────────────────────────────
  {
    id: "daniel",
    parte: "O exílio",
    tipo: "historia",
    titulo: "Daniel na Babilônia",
    sub: "Daniel 1–7",
    arte: "daniel",
    passos: [
      { v: v("Dn 1:8", "Daniel resolveu não se contaminar com as finas iguarias do rei, nem com o vinho que ele bebia…"), rotulo: "escrito" },
      { v: v("Dn 3:17–18", "Se o nosso Deus, a quem servimos, quiser livrar-nos, ele nos livrará… E mesmo que ele não nos livre, fique sabendo, ó rei, que não prestaremos culto aos seus deuses…"), rotulo: "escrito" },
      { v: v("Hb 11:33–34", "…os quais, por meio da fé, conquistaram reinos, praticaram a justiça, obtiveram promessas, fecharam a boca de leões, extinguiram a violência do fogo…"), rotulo: "lembra" },
      { v: v("Mc 14:62", "Eu sou, e vocês verão o Filho do Homem sentado à direita do Todo-Poderoso e vindo com as nuvens do céu."), rotulo: "cristo" },
    ],
    segundos: 150,
  },
  {
    id: "esdras",
    parte: "A volta",
    tipo: "historia",
    titulo: "De volta ao livro",
    sub: "Esdras 7; Neemias 8",
    arte: "esdras",
    passos: [
      { v: v("Ed 7:10", "Porque Esdras pôs no coração o propósito de buscar a Lei do Senhor, cumpri-la e ensinar em Israel os seus estatutos e os seus juízos."), rotulo: "discipulado" },
      { v: v("Ne 8:8", "Eles iam lendo o Livro da Lei de Deus, claramente, dando explicações, de maneira que o povo entendesse o que se lia."), rotulo: "escrito" },
    ],
    segundos: 120,
  },
  {
    id: "malaquias",
    parte: "A espera",
    tipo: "verso",
    titulo: "Pais e filhos",
    sub: "Malaquias 4; Lucas 1",
    passos: [
      { v: v("Ml 4:5–6", "Eis que eu lhes enviarei o profeta Elias, antes que venha o grande e terrível Dia do Senhor. Ele converterá o coração dos pais aos seus filhos e o coração dos filhos aos seus pais…"), rotulo: "escrito" },
      { v: v("Lc 1:17", "E irá adiante do Senhor no espírito e poder de Elias, para converter o coração dos pais aos filhos… e habilitar para o Senhor um povo preparado."), rotulo: "lembra" },
    ],
    segundos: 75,
  },

  // ─── Jesus ───────────────────────────────────────────────────────────────
  {
    id: "chegou",
    parte: "Jesus",
    tipo: "historia",
    titulo: "Ele chegou",
    sub: "João 1",
    arte: "nascimento-jesus",
    passos: [{ v: v("Jo 1:14", "E o Verbo se fez carne e habitou entre nós, cheio de graça e de verdade, e vimos a sua glória, glória como do unigênito do Pai."), rotulo: "cristo" }],
    segundos: 60,
  },
  {
    id: "venham",
    parte: "Jesus",
    tipo: "historia",
    titulo: "Venham comigo",
    sub: "Marcos 1; 3",
    arte: "ministerio-jesus",
    passos: [
      { v: v("Mc 1:17", "Venham comigo, e eu farei com que sejam pescadores de gente."), rotulo: "discipulado" },
      { v: v("Mc 3:14", "Então designou doze, aos quais chamou de apóstolos, para estarem com ele e para os enviar a pregar…"), rotulo: "discipulado" },
    ],
    segundos: 120,
  },
  {
    id: "cruz",
    parte: "Jesus",
    tipo: "historia",
    titulo: "Segundo as Escrituras",
    sub: "1 Coríntios 15",
    arte: "ressurreicao",
    passos: [
      { v: v("1Co 15:3–4", "…que Cristo morreu pelos nossos pecados, segundo as Escrituras, e que foi sepultado e ressuscitou ao terceiro dia, segundo as Escrituras."), rotulo: "cristo" },
    ],
    segundos: 90,
  },
  {
    id: "emaus",
    parte: "Jesus",
    tipo: "verso",
    titulo: "O coração ardia",
    sub: "Lucas 24",
    passos: [
      { v: v("Lc 24:32", "Não é verdade que o coração nos ardia no peito, quando ele nos falava pelo caminho, quando nos explicava as Escrituras?"), rotulo: "escrito" },
      { v: v("Lc 24:44–45", "…era necessário que se cumprisse tudo o que está escrito a respeito de mim na Lei de Moisés, nos Profetas e nos Salmos. Então lhes abriu o entendimento para compreenderem as Escrituras."), rotulo: "cristo" },
    ],
    segundos: 90,
  },
  {
    id: "ide",
    parte: "Jesus",
    tipo: "historia",
    titulo: "Vão e façam discípulos",
    sub: "Mateus 28; Atos 1",
    arte: "ascensao",
    passos: [
      { v: v("Mt 28:19–20", "Portanto, vão e façam discípulos de todas as nações… ensinando-os a guardar todas as coisas que tenho ordenado a vocês. E eis que estou com vocês todos os dias até o fim dos tempos."), rotulo: "discipulado" },
      { v: v("At 1:8", "…e serão minhas testemunhas tanto em Jerusalém como em toda a Judeia e Samaria e até os confins da terra."), rotulo: "discipulado" },
    ],
    segundos: 120,
  },

  // ─── A igreja: como os apóstolos discipularam ────────────────────────────
  {
    id: "igreja",
    parte: "A igreja",
    tipo: "historia",
    titulo: "As bases da igreja",
    sub: "Atos 2",
    arte: "pentecostes",
    passos: [
      { v: v("At 2:16–17", "Mas o que está acontecendo é o que foi dito por meio do profeta Joel: \"E acontecerá nos últimos dias, diz Deus, que derramarei o meu Espírito sobre toda a humanidade…\""), rotulo: "lembra" },
      { v: v("At 2:42", "E perseveravam na doutrina dos apóstolos e na comunhão, no partir do pão e nas orações."), rotulo: "discipulado" },
    ],
    segundos: 120,
  },
  {
    id: "estevao",
    parte: "A igreja",
    tipo: "historia",
    titulo: "Estêvão conta a história",
    sub: "Atos 7",
    arte: "estevao",
    passos: [{ v: v("At 7:2", "Irmãos e pais, escutem. O Deus da glória apareceu a Abraão, nosso pai, quando este estava na Mesopotâmia…"), rotulo: "lembra" }],
    segundos: 90,
    extra: true,
  },
  {
    id: "filipe",
    parte: "A igreja",
    tipo: "verso",
    titulo: "Como poderei entender?",
    sub: "Atos 8",
    passos: [
      { v: v("At 8:31", "Como poderei entender, se ninguém me explicar?"), rotulo: "escrito" },
      { v: v("At 8:35", "Então Filipe explicou. E, começando com esta passagem da Escritura, anunciou-lhe a mensagem de Jesus."), rotulo: "discipulado" },
    ],
    segundos: 90,
  },
  {
    id: "barnabe",
    parte: "A igreja",
    tipo: "historia",
    titulo: "Barnabé e Saulo",
    sub: "Atos 9; 11",
    arte: "conversao-paulo",
    passos: [
      { v: v("At 9:27", "Mas Barnabé, tomando-o consigo, levou-o aos apóstolos…"), rotulo: "discipulado" },
      { v: v("At 11:26", "…durante um ano inteiro, se reuniram naquela igreja e ensinaram numerosa multidão. Em Antioquia, os discípulos foram, pela primeira vez, chamados de cristãos."), rotulo: "discipulado" },
    ],
    segundos: 90,
    extra: true,
  },
  {
    id: "paulo",
    parte: "A igreja",
    tipo: "galeria",
    estilo: "trilha",
    titulo: "Paulo conta a história",
    sub: "Atos 13; 17",
    passos: [
      { itens: [{ rotulo: "Egito", arte: "exodo", nota: "At 13:17" }] },
      { itens: [{ rotulo: "Deserto", arte: "peregrinacao", nota: "At 13:18" }] },
      { itens: [{ rotulo: "Canaã", arte: "conquista", nota: "At 13:19" }] },
      { itens: [{ rotulo: "Juízes e Samuel", arte: "juizes", nota: "At 13:20" }] },
      { itens: [{ rotulo: "Saul", arte: "saul", nota: "At 13:21" }] },
      { itens: [{ rotulo: "Davi", arte: "davi", nota: "At 13:22" }] },
      { v: v("At 13:23", "Da descendência deste, conforme a promessa, Deus trouxe a Israel o Salvador, que é Jesus."), rotulo: "cristo" },
      { v: v("At 17:11", "…examinando as Escrituras todos os dias para ver se as coisas eram, de fato, assim."), rotulo: "discipulado" },
    ],
    segundos: 150,
  },
  {
    id: "nuvem",
    parte: "A igreja",
    tipo: "galeria",
    estilo: "nuvem",
    titulo: "Uma grande nuvem de testemunhas",
    sub: "Hebreus 11–12",
    centro: "jesus",
    passos: [
      {
        itens: [
          { rotulo: "Noé", arte: "noe", nota: "Hb 11:7" },
          { rotulo: "Abraão", arte: "abraao", nota: "Hb 11:8" },
          { rotulo: "José", arte: "migracao-egito", nota: "Hb 11:22" },
          { rotulo: "Moisés", arte: "exodo", nota: "Hb 11:24" },
          { rotulo: "Jericó", arte: "conquista", nota: "Hb 11:30" },
          { rotulo: "Gideão", arte: "gideao", nota: "Hb 11:32" },
          { rotulo: "Sansão", arte: "sansao", nota: "Hb 11:32" },
          { rotulo: "Davi", arte: "davi", nota: "Hb 11:32" },
          { rotulo: "Samuel", arte: "samuel", nota: "Hb 11:32" },
        ],
      },
      { v: v("Hb 12:1", "Portanto, também nós, visto que temos a rodear-nos tão grande nuvem de testemunhas… corramos com perseverança a carreira que nos está proposta…"), rotulo: "lembra" },
      { v: v("Hb 12:2", "…olhando firmemente para o Autor e Consumador da fé, Jesus…"), rotulo: "cristo" },
    ],
    segundos: 120,
  },
  {
    id: "corrente",
    parte: "A igreja",
    tipo: "galeria",
    estilo: "caminho",
    titulo: "De geração em geração",
    sub: "2 Timóteo",
    passos: [
      { v: v("2Tm 1:5", "Lembro da sua fé sem fingimento, a mesma que, primeiramente, habitou em sua avó Loide e em sua mãe Eunice, e estou certo de que habita também em você."), rotulo: "discipulado" },
      { v: v("2Tm 3:14–15", "…permaneça naquilo que aprendeu… sabendo de quem você o aprendeu e que, desde a infância, você conhece as sagradas letras, que podem torná-lo sábio para a salvação pela fé em Cristo Jesus."), rotulo: "escrito" },
      { v: v("2Tm 2:2", "E o que você ouviu de mim na presença de muitas testemunhas, isso mesmo transmita a homens fiéis, idôneos para instruir a outros."), rotulo: "discipulado" },
      { itens: [{ rotulo: "Paulo" }, { rotulo: "Timóteo" }, { rotulo: "Homens fiéis" }, { rotulo: "Outros" }] },
    ],
    segundos: 120,
  },

  // ─── Para terminar ───────────────────────────────────────────────────────
  {
    id: "lembrem",
    parte: "Para terminar",
    tipo: "verso",
    titulo: "Lembrem-se",
    sub: "Romanos 15; 2 Pedro 3; 2 Timóteo 2",
    passos: [
      { v: v("Rm 15:4", "Pois tudo o que no passado foi escrito, para o nosso ensino foi escrito, a fim de que, pela paciência e pela consolação das Escrituras, tenhamos esperança."), rotulo: "escrito" },
      { v: v("2Pe 3:1–2", "…procuro, com lembranças, despertar a mente esclarecida de vocês, para que se lembrem das palavras que, anteriormente, foram ditas pelos santos profetas, e também se lembrem do mandamento do Senhor e Salvador, que os apóstolos de vocês lhes ensinaram."), rotulo: "escrito" },
      { v: v("2Tm 2:8", "Lembre-se de Jesus Cristo, ressuscitado dentre os mortos, descendente de Davi…"), rotulo: "cristo" },
    ],
    segundos: 120,
  },
  {
    id: "envio",
    parte: "Para terminar",
    tipo: "galeria",
    estilo: "caminho",
    titulo: "O Ide, onde estiver",
    passos: [
      { itens: [{ rotulo: "Receber pelo discipulado" }] },
      { itens: [{ rotulo: "Ser usado como discípulo" }] },
      { itens: [{ rotulo: "Cumprir o Ide" }] },
      { v: v("Mt 28:20", "E eis que estou com vocês todos os dias até o fim dos tempos."), rotulo: "cristo" },
    ],
    segundos: 120,
  },
])

export const ROTEIRO_IDS = ROTEIRO.map((s) => s.id)

export function getSlide(id: string): SlideDiscipulado | undefined {
  return ROTEIRO.find((s) => s.id === id)
}

/** Os extras ficam ocultos até o pregador marcar. */
export const OCULTOS_PADRAO_DISCIPULADO = ROTEIRO.filter((s) => s.extra).map((s) => s.id)
