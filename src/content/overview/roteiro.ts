import { z } from "zod"

// Rodada 7 (autor, 08/12/2026): a apresentação por TEMAS. O telão mostra o título
// do tema no centro e, a cada "Próxima", a imagem do tópico de que o autor está
// falando, com um título pequeno. O painel mostra o panorama do tema inteiro.
//
// Cada tópico é uma cena que já existe (item-<id> ou momento-<id>): assim as
// "Minhas notas", os passos do "Aprofundar", as ênfases e os jogos continuam
// presos aos mesmos ids. `depois` são as cenas que vêm logo depois do tópico
// (jogo da Etapa 1, versículo); `fim` são as que fecham o tema (versículo e
// pista, C&N da semana). Os títulos dos temas são rascunhos para o autor aprovar.

const Id = z.string().regex(/^[a-z0-9-]+$/)

const Topico = z.object({
  /** Cena do tópico (a imagem aparece nela). `topico-<item>`: cena só com a imagem, antes da cena do jogo. */
  cena: Id,
  depois: z.array(Id).default([]),
})

export const Tema = z.object({
  id: Id,
  week: z.number().int().min(1).max(11),
  /** Título no centro do telão (rascunho, para o autor aprovar). */
  title: z.string().min(1).max(34),
  /** Trecho do resumo do autor que abre a semana (só no 1º tema dela). */
  intro: Id.optional(),
  /** A frase de abertura dita pelo autor, no lugar da do trecho (ex.: Salomão, 09/12/2026). */
  introTexto: z.string().max(140).optional(),
  /** Tema só com o título (sem tópicos): a etapa da história, para o clima da música. */
  etapa: z.number().int().optional(),
  /** A história completa; os ocultos por padrão (OCULTOS_PADRAO) e os que o autor desmarcar em "Organizar" saem da sala. */
  topicos: z.array(Topico).max(12),
  fim: z.array(Id).default([]),
})
export type Tema = z.infer<typeof Tema>

const t = (cena: string, ...depois: string[]) => ({ cena, depois })

/**
 * Itens da linha da escola que o autor tirou da apresentação (09/12/2026: a escola orientou que a
 * lista é só um direcionador; ficam os eventos ligados aos PRDs). Continuam no modo solo.
 * Autor (09/12/2026): "não quero que remova completamente ... só que ele fique oculto", como no
 * PowerPoint. Eles continuam no roteiro (em "Organizar", desmarcados) e voltam se ele marcar.
 */
export const FORA_DA_APRESENTACAO = new Set<string>([
  "aram", // Aram/Síria: "pode tirar esse slide, não conecta na história"
  // Semana 5 (09/12/2026): Amós e Isaías ficam no mapa dos profetas; a Assíria, na fala ("a Assíria invade Samaria").
  "amos",
  "isaias",
  "assiria",
  "concilio", // Semana 9 (09/12/2026): "Pode tirar o slide Concílio de Jerusalém."
  "templo-artemis", // Semana 10 (09/12/2026): "tirar o slide de Artemis."
  // Semanas 9 e 10 (09/12/2026): "a maior ênfase tem que ser em Jesus". De Paulo, um slide só
  // (o Ministério de Paulo); o martírio vira o slide "O martírio dos apóstolos".
  "primeira-viagem",
  "nero",
  "segunda-viagem",
  "timoteo",
  "terceira-viagem",
  "prisao-roma",
  "martirio-paulo-pedro",
  "domiciano", // a imagem dele fica junto da de João em Patmos (CARTAO_JUNTO)
  // Semana 7 (09/12/2026): do período entre os Testamentos, "só o título": tudo sendo preparado
  // para a plenitude dos tempos. Saem Alexandre (Império Grego), Antíoco IV (Macabeus), Pompeu,
  // o Império Romano e Herodes, o Grande.
  "imperio-grego",
  "macabeus",
  "pompeu",
  "imperio-romano",
  "herodes",
  // Semana 8 (09/12/2026): "Eu não quero o slide Imperador Augusto", nem Herodes Antipas e Pôncio Pilatos.
  "augusto",
  "herodes-antipas",
  "pilatos",
])

/** Itens sem slide próprio cuja imagem entra no slide de outro (autor, 09/12/2026). */
/**
 * Cenas ocultas por padrão (as que o autor tirou nos ensaios). Em "Organizar", ele marca ou desmarca
 * qualquer cena da história para a sala que vai criar.
 */
export const OCULTOS_PADRAO: ReadonlySet<string> = new Set([
  ...[...FORA_DA_APRESENTACAO].filter((id) => id !== "domiciano").map((id) => `item-${id}`),
  // Semana 8 (09/12/2026): "pode remover esses" (Quem é ele) e o menino dos cinco pães, no lugar de "O que Jesus fez".
  "destaque-quem-e-jesus",
  "momento-cinco-paes",
])

export const CARTAO_JUNTO: Record<string, string> = { domiciano: "patmos" }

/** Imagens que aparecem em dois slides de propósito (ex.: Josias junto de Ezequias e no slide dele). */
export const CARTOES_REPETIDOS = new Set<string>(["josias"])

export const TEMAS: Tema[] = z.array(Tema).parse([
  // ── Semana 1 · Origens e Cosmovisão ─────────────────────────────────────
  // Etapa 1: a imagem aparece primeiro; a Próxima seguinte abre o jogo da cena de hoje.
  // Gn 3:15 logo depois da Queda, antes das vestes (3:21) e da expulsão (3:23).
  {
    id: "o-comeco", week: 1, title: "O começo", intro: "r01-intro",
    topicos: [t("topico-criacao", "item-criacao"), t("topico-adao-eva", "item-adao-eva", "jogo-arvore"), t("topico-queda", "item-queda", "versiculo-01", "jogo-vestes", "jogo-fora")],
    fim: ["pista-01"],
  },
  { id: "o-mundo-se-afasta", week: 1, title: "O mundo se afasta", topicos: [t("item-noe"), t("item-diluvio"), t("momento-arco-iris"), t("item-babel")] },
  { id: "a-promessa", week: 1, title: "A promessa", topicos: [t("item-abraao"), t("item-alianca-abraamica"), t("item-isaque"), t("item-jaco")] },
  {
    id: "o-povo-no-egito", week: 1, title: "O povo no Egito e a libertação",
    // Moisés: o cesto (com o jogo) e, depois, a sarça (autor, 09/12/2026).
    topicos: [t("item-migracao-egito"), t("item-tempo-egito"), t("item-moises"), t("destaque-sarca"), t("item-exodo")],
    fim: ["pausa-s1-carater-natureza"],
  },

  // ── Semana 2 · Pentateuco ───────────────────────────────────────────────
  {
    id: "deus-no-meio-do-povo", week: 2, title: "Deus no meio do povo", intro: "r02-intro",
    topicos: [t("item-alianca-sinai"), t("item-tabernaculo"), t("item-arao")],
    fim: ["versiculo-02", "pista-02"],
  },
  {
    id: "quarenta-anos-no-deserto", week: 2, title: "Quarenta anos no deserto",
    topicos: [t("item-espioes"), t("item-peregrinacao"), t("item-alianca-deuteronomica"), t("item-uncao-josue"), t("item-morte-moises")],
    fim: ["pausa-s2-carater-natureza"],
  },

  // ── Semana 3 · Tribos e Davi ────────────────────────────────────────────
  { id: "a-terra-prometida", week: 3, title: "A terra prometida", intro: "r03-intro", topicos: [t("item-josue", "versiculo-03-1"), t("item-conquista-canaa")] },
  {
    id: "dos-juizes-ao-primeiro-rei", week: 3, title: "Dos juízes ao primeiro rei",
    topicos: [t("item-periodo-juizes"), t("item-gideao"), t("item-sansao"), t("item-rute-boaz"), t("item-samuel"), t("item-saul")],
  },
  {
    id: "o-reino-de-davi", week: 3, title: "O reino de Davi",
    topicos: [t("item-davi-ungido"), t("item-davi"), t("item-alianca-davidica")],
    fim: ["versiculo-03-2", "pista-03", "pausa-s3-carater-natureza"],
  },

  // ── Semana 4 · Reis ─────────────────────────────────────────────────────
  { id: "salomao-e-o-templo", week: 4, title: "Salomão e o templo", intro: "r04-intro", introTexto: "Deus abençoa o seu povo com um tempo de paz.", topicos: [t("item-salomao"), t("item-templo")], fim: ["versiculo-04", "pista-04"] },
  { id: "o-reino-dividido", week: 4, title: "O reino dividido", topicos: [t("item-roboao"), t("item-divisao-reino"), t("item-jeroboao")] },
  {
    id: "israel-no-norte", week: 4, title: "Israel, no norte",
    topicos: [t("item-acabe"), t("item-elias"), t("item-aram"), t("item-eliseu")],
    fim: ["pausa-s4-carater-natureza"],
  },

  // ── Semana 5 · Primeiros Profetas ───────────────────────────────────────
  // Amós, Oseias e Jonas (Israel) e Isaías, Joel e Miqueias (Judá) já dividem um slide cada: as imagens entram juntas.
  // O mapa dos profetas abre a semana dos profetas (autor, 08/12/2026): para quem e quando, até Malaquias.
  { id: "os-profetas-avisam", week: 5, title: "Os profetas avisam", intro: "r05-intro", topicos: [t("destaque-profetas"), t("item-amos"), t("item-isaias"), t("destaque-ninive")], fim: ["versiculo-05", "pista-05"] },
  {
    id: "a-assiria-e-os-reis-de-juda", week: 5, title: "A Assíria e os reis de Judá",
    // Autor (09/12/2026): Samaria cai; no reino do sul, o cerco, Ezequias (com Josias), Manassés e Naum.
    topicos: [t("item-assiria"), t("item-queda-samaria"), t("item-cerco-jerusalem"), t("item-ezequias"), t("item-manasses")],
    fim: ["pausa-s5-carater-natureza"],
  },

  // ── Semana 6 · Últimos Profetas ─────────────────────────────────────────
  { id: "os-ultimos-avisos", week: 6, title: "Os últimos avisos", intro: "r06-intro", topicos: [t("item-josias"), t("item-babilonia"), t("item-jeremias")] },
  { id: "jerusalem-cai", week: 6, title: "Jerusalém cai", topicos: [t("item-queda-jerusalem"), t("item-inicio-exilio")] },
  { id: "deus-fala-no-exilio", week: 6, title: "Deus continua falando no exílio", topicos: [t("item-daniel"), t("item-ezequiel")], fim: ["versiculo-06", "pista-06"] },
  { id: "deus-levanta-ciro", week: 6, title: "Deus levanta Ciro", topicos: [t("item-persia"), t("item-ciro")], fim: ["pausa-s6-carater-natureza"] },

  // ── Semana 7 · Pós-exílio e Intertestamentário ──────────────────────────
  { id: "a-volta-para-casa", week: 7, title: "A volta para casa", intro: "r07-intro", topicos: [t("item-primeiro-retorno")], fim: ["versiculo-07", "pista-07"] },
  { id: "a-casa-de-deus-primeiro", week: 7, title: "A casa de Deus primeiro", topicos: [t("item-reconstrucao-templo"), t("item-segundo-retorno"), t("item-ester")] },
  { id: "o-fim-do-antigo-testamento", week: 7, title: "O fim do Antigo Testamento", topicos: [t("item-terceiro-retorno"), t("item-fim-at")] },
  {
    // Por padrão, só o título com a frase do autor (09/12/2026); os tópicos ficam ocultos em "Organizar".
    id: "entre-os-testamentos", week: 7, title: "Entre os Testamentos", etapa: 13,
    introTexto: "Tudo sendo preparado para a plenitude dos tempos.",
    topicos: [t("item-imperio-grego"), t("item-macabeus"), t("item-pompeu"), t("item-imperio-romano"), t("item-herodes")],
    fim: ["pausa-s7-carater-natureza"],
  },

  // ── Semana 8 · Jesus ────────────────────────────────────────────────────
  // "Jesus" por extenso só a partir daqui, depois do título "Entre os Testamentos" (a plenitude dos tempos).
  {
    id: "a-plenitude-dos-tempos", week: 8, title: "A plenitude dos tempos", intro: "r08-chegou",
    // Logo depois do nascimento, quem é ele diante da história (autor, 08/12/2026).
    topicos: [t("item-augusto"), t("item-nascimento-jesus"), t("destaque-quem-e-jesus"), t("momento-simeao"), t("item-jesus"), t("item-herodes-antipas")],
  },
  {
    id: "o-reino-chegou", week: 8, title: "O Reino chegou",
    // Os "Eu sou" de Jesus logo depois do Ministério (autor, 08/12/2026: "vai aparecendo gradativamente").
    topicos: [t("item-pilatos"), t("item-ministerio-jesus"), t("destaque-eu-sou"), t("momento-nao-se-preocupem"), t("momento-cinco-paes"), t("destaque-obras"), t("momento-jovem-rico")],
  },
  // A cruz: a imagem primeiro; a Próxima seguinte abre a cruz no celular. At 1:8 vem antes da ascensão (At 1:9).
  // Depois da cruz e da ressurreição (Mt 28:5–6 e a pista), o coro "Eu vou vencer!" (autor, 09/12/2026).
  {
    id: "a-cruz-e-a-ressurreicao", week: 8, title: "A cruz e a ressurreição",
    topicos: [t("topico-morte-ressurreicao", "item-morte-ressurreicao", "versiculo-08", "pista-08"), t("destaque-vencer")],
    // Autor (09/12/2026): o selo 9 logo depois de At 1:8, como no resto da apresentação.
    fim: ["versiculo-09", "pista-09"],
  },
  { id: "a-ascensao", week: 8, title: "A ascensão", topicos: [t("item-ascensao")], fim: ["pausa-s8-carater-natureza"] },

  // ── Semana 9 · Igreja ───────────────────────────────────────────────────
  { id: "a-igreja-nasce", week: 9, title: "A Igreja nasce", intro: "r09-ordenanca", topicos: [t("item-pentecostes")] },
  // Autor (09/12/2026): Pedro, Estêvão (a perseguição começa), a conversão de Paulo e a visão de Pedro
  // (a promessa se expande para os gentios). Os slides de Paulo saem: "a maior ênfase tem que ser em Jesus".
  {
    id: "o-evangelho-se-espalha", week: 9, title: "O evangelho se espalha",
    topicos: [t("item-ministerio-pedro"), t("item-estevao"), t("destaque-perder"), t("item-conversao-paulo"), t("item-visao-pedro")],
    fim: ["pausa-s9-carater-natureza"],
  },

  // ── Semana 10 · Paulo ───────────────────────────────────────────────────
  // Paulo num slide só (o título traz "inimigo declarado"; o slide, as viagens) e o PRD (Rm 5:10).
  {
    id: "paulo", week: 10, title: "Paulo", intro: "r10-inimigo",
    // As viagens ficam ocultas por padrão; Rm 5:10 e a pista vêm depois de Ártemis (At 19), antes da prisão.
    topicos: [t("item-ministerio-paulo"), t("item-primeira-viagem"), t("item-concilio"), t("item-segunda-viagem"), t("item-timoteo"), t("item-terceira-viagem"), t("item-templo-artemis", "versiculo-10", "pista-10")],
  },
  // Roma queimada explica a perseguição; depois, o martírio dos apóstolos (no lugar de "Até o fim").
  { id: "o-martirio-da-igreja", week: 10, title: "O martírio da Igreja", topicos: [t("item-prisao-roma"), t("item-nero"), t("item-roma-queimada"), t("item-martirio-paulo-pedro"), t("destaque-martirio")], fim: ["pausa-s10-carater-natureza"] },

  // ── Semana 11 · João ────────────────────────────────────────────────────
  // Autor (09/12/2026): a queda de Jerusalém; sob Domiciano, João exilado em Patmos; João escreve para a
  // igreja; o Apocalipse, a revelação de Jesus. Depois, o versículo e a pista.
  {
    id: "o-apocalipse", week: 11, title: "O Apocalipse",
    topicos: [t("item-queda-jerusalem-70"), t("item-patmos"), t("destaque-joao-escreve"), t("destaque-revelacao")],
    fim: ["versiculo-11", "pista-11"],
  },
  { id: "o-fim-do-novo-testamento", week: 11, title: "O fim do Novo Testamento", topicos: [t("item-morte-joao"), t("item-fim-nt")], fim: ["pausa-s11-carater-natureza"] },
])

/**
 * Os grandes marcos (autor, 08/12/2026: "Saul, Davi, Salomão, o templo etc."):
 * selo ★, ponto grande na linha do tempo e mais tempo de fala. Lista para ele ajustar.
 */
export const MARCOS: ReadonlySet<string> = new Set([
  "criacao", "queda", "diluvio", "babel", "alianca-abraamica", "exodo",
  "alianca-sinai", "conquista-canaa",
  "saul", "davi", "salomao", "templo", "divisao-reino",
  "queda-jerusalem", "primeiro-retorno",
  "nascimento-jesus", "morte-ressurreicao", "pentecostes",
])
export const isMarco = (itemId: string | undefined) => !!itemId && MARCOS.has(itemId)

/** Tempos de referência da Rodada 7 (o ensaio decide; o painel só guia). */
export const TEMPO_TEMA = {
  titulo: 5,
  /** Tópico comum, de forma corrida (por imagem). */
  comum: 5,
  marco: 15,
  enfaseForte: 40,
  enfaseCurta: 20,
  /** Ênfase que também é marco. */
  marcoComEnfase: 8,
  /** Cada pergunta ao público que o autor escrever. */
  pergunta: 30,
} as const

export const getTema = (id: string) => TEMAS.find((t) => t.id === id)
/** Chave da pergunta ao público do tema nas notas do apresentador (nuvem). */
export const perguntaKey = (temaId: string) => `pergunta-${temaId}`
