import { z } from "zod"
import { GAME_KINDS } from "../game-kinds"
import { compareItems, excerpts, getItem, getWeek, items, weeks, type TimelineItem } from "../overview"
import { ItemColor } from "../overview/schema"
import { weekBudgetMinutes } from "../rubric"
import { FALAS, type FalaId } from "./falas"
import { gameMax, gameSecondsOf, ROOM_GAMES } from "./jogos"
import { AUTHOR_SLIDES, isSchoolItem, isSlideItem, schoolHostOf } from "./escola"
import { MOMENTOS } from "./momentos"

// A história contada por ETAPAS (não por semanas). As semanas continuam nos
// arquivos do autor e na folha de notas; na tela só aparecem as etapas.
// Cada etapa reúne itens das linhas do tempo do autor; os versículos para
// memorizar (o PRD de cada semana) entram logo depois do item em que o texto
// acontece. Os nomes das etapas são rótulos de estrutura, não conteúdo.

export const PrdAnchor = z.object({
  week: z.number().int(),
  /** Índice em `memoryVerse` da semana (a semana 3 tem dois versículos). */
  refIndex: z.number().int().min(0).default(0),
  /** O versículo entra logo depois deste item (antes dos jogos "depois" dele), na hora em que é dito na história. */
  afterItemId: z.string(),
  /**
   * Só no último versículo da semana: a pista entra depois deste item (pode ser
   * de uma etapa seguinte). Sem ele, a pista fecha o bloco do item do versículo.
   */
  clueAfterItemId: z.string().optional(),
})
export type PrdAnchor = z.infer<typeof PrdAnchor>

/** Minijogo preso a um item da etapa: na própria cena do item, ou numa cena logo depois dele. */
export const EtapaGame = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(GAME_KINDS),
  max: z.number().int().min(0).default(0),
  itemId: z.string(),
  on: z.enum(["item", "depois"]),
  title: z.string().optional(),
  /** Cena que o apresentador pode pular quando faltar tempo. */
  optional: z.boolean().default(false),
  /** Fala do autor que acompanha o momento (src/content/etapas/falas.ts). */
  fala: z.enum(Object.keys(FALAS) as [FalaId, ...FalaId[]]).optional(),
  /** Jogo das etapas 2–11: roda no slide do tópico só quando o apresentador aperta "Jogar agora". */
  aoVivo: z.boolean().default(false),
  seconds: z.number().int().positive(),
  /**
   * Ideia do autor (Rodada 6): ao terminar a Criação, todos ganham ∞ pontos;
   * ao terminar o jogo do fruto, perdem tudo (o pecado tirou tudo do homem).
   * A soma da jornada recomeça do zero depois do jogo que zera, com uma meta
   * impossível (a lei). Na cruz ("restaura"), quem toca recebe tudo de volta.
   */
  pontos: z.enum(["infinito", "zera", "restaura"]).optional(),
})
export type EtapaGame = z.infer<typeof EtapaGame>

/** Gatilho visual da fala do autor, depois de um item da etapa. */
export const EtapaBeat = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  afterItemId: z.string(),
  label: z.string().min(1).max(48),
  /** Fala do autor (falas.ts) OU momento novo em rascunho (momentos.ts). */
  fala: z.enum(Object.keys(FALAS) as [FalaId, ...FalaId[]]).optional(),
  momento: z.string().optional(),
  /** Ilustração da biblioteca; uma imagem em public/art/items/<id do momento> substitui. */
  art: z.string(),
  /** Ponto de reflexão: pausa mais longa, com visual de pausa. */
  pause: z.boolean().default(false),
  /**
   * Fica como slide próprio, logo depois do tópico, mesmo no roteiro de 45 min
   * (pedido do autor). Os momentos seguintes do mesmo tópico viram linhas dele.
   */
  slide: z.boolean().default(false),
})
export type EtapaBeat = z.infer<typeof EtapaBeat>

export const Etapa = z.object({
  n: z.number().int().min(1),
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(40),
  color: ItemColor,
  status: z.enum(["com_material", "aguardando_material"]),
  itemIds: z.array(z.string()).default([]),
  /** true: a ordem dos slides é a de `itemIds` (e não a cronológica). */
  ordemManual: z.boolean().default(false),
  /** Itens que ficam na faixa da linha do tempo, mas sem slide próprio. */
  semSlide: z.array(z.string()).default([]),
  /** Trechos de abertura do resumo (sem item) que abrem esta etapa. */
  intros: z.array(z.string()).default([]),
  prd: z.array(PrdAnchor).default([]),
  games: z.array(EtapaGame).default([]),
  beats: z.array(EtapaBeat).default([]),
  /** Semana do Manual de onde vem a etapa, só para as etapas ainda sem material. */
  week: z.number().int().optional(),
})
export type Etapa = z.infer<typeof Etapa>

/** Tempo de um minijogo ao vivo (60–90 s), quando o apresentador decide jogar. */
export const GAME_LIVE_SECONDS = 75

const ETAPAS = z.array(Etapa).parse([
  {
    n: 1, id: "o-comeco", title: "O começo", color: "lilas", status: "com_material",
    itemIds: ["criacao", "adao-eva", "queda"],
    intros: ["r01-intro"],
    // Gn 3:15 é dito antes das vestes (3:21) e da expulsão (3:23): vem logo depois da Queda (autor, 26/11/2026).
    prd: [{ week: 1, afterItemId: "queda" }],
    games: [
      // Rodada 6: cada jogo é uma parada de ~20 s (no teste, quem jogava não ouvia a fala); as cenas da Queda, ~10 s.
      { id: "criacao", kind: "criacao", max: 8, itemId: "criacao", on: "item", seconds: 20, pontos: "infinito" },
      { id: "jardim", kind: "jardim", itemId: "adao-eva", on: "item", seconds: 20 },
      { id: "arvore", kind: "arvore", max: 6, itemId: "adao-eva", on: "depois", title: "Diante da árvore", seconds: 20, pontos: "zera" },
      { id: "queda", kind: "queda", itemId: "queda", on: "item", seconds: 10 },
      { id: "vestes", kind: "vestes", itemId: "queda", on: "depois", title: "Deus veste o homem", fala: "vestes", seconds: 10 },
      { id: "fora", kind: "fora", itemId: "queda", on: "depois", title: "Fora do jardim", fala: "fora", seconds: 10 },
    ],
  },
  {
    n: 2, id: "o-mundo-se-afasta", title: "O mundo se afasta", color: "ceu", status: "com_material",
    itemIds: ["noe", "diluvio", "babel"],
    beats: [
      { id: "bondade-juizo", afterItemId: "diluvio", label: "A bondade de Deus no juízo", fala: "bondade-juizo", art: "diluvio" },
      // Pedido do autor (26/11/2026): depois do Dilúvio, o arco-íris, sinal da aliança com Noé.
      { id: "arco-iris", afterItemId: "diluvio", label: "O arco-íris", fala: "arco-iris", art: "arco-iris", slide: true },
      { id: "noe-caido", afterItemId: "diluvio", label: "Noé também erra", fala: "noe-caido", art: "noe" },
    ],
  },
  {
    n: 3, id: "a-promessa", title: "A promessa", color: "verde", status: "com_material",
    itemIds: ["abraao", "alianca-abraamica", "isaque", "sacrificio-isaque", "jaco"],
    beats: [
      { id: "promessa-demora", afterItemId: "alianca-abraamica", label: "A promessa que demora", fala: "promessa-demora", art: "alianca-abraamica" },
      { id: "doze-filhos", afterItemId: "jaco", label: "Os 12 filhos e José", fala: "doze-filhos", art: "jaco" },
      { id: "jose-governador", afterItemId: "jaco", label: "José, governador do Egito", fala: "jose-governador", art: "migracao-egito" },
      // Briefing (16/11/2026): Jó entre Abraão e Moisés (escolha didática). Aguarda o texto do autor.
      { id: "jo", afterItemId: "jaco", label: "Jó", momento: "jo", art: "profeta-rolo" },
    ],
  },
  {
    n: 4, id: "no-egito", title: "No Egito", color: "laranja", status: "com_material",
    itemIds: ["migracao-egito", "tempo-egito", "moises"],
    beats: [
      { id: "fome-acolhida", afterItemId: "migracao-egito", label: "A fome e o acolhimento", fala: "fome-acolhida", art: "migracao-egito" },
      { id: "novo-farao", afterItemId: "tempo-egito", label: "Um novo faraó", fala: "novo-farao", art: "tempo-egito" },
      { id: "moises-protegido", afterItemId: "moises", label: "Deus protege Moisés", fala: "moises-protegido", art: "moises" },
      { id: "palacio", afterItemId: "moises", label: "No palácio do faraó", fala: "palacio", art: "moises" },
      { id: "fuga-midia", afterItemId: "moises", label: "A fuga para Midiã", fala: "fuga-midia", art: "peregrinacao" },
      { id: "sarca", afterItemId: "moises", label: "A sarça ardente", fala: "sarca", art: "moises" },
      { id: "identidade", afterItemId: "moises", label: "Quem eles eram", fala: "identidade", art: "tempo-egito", pause: true },
    ],
  },
  { n: 5, id: "libertacao", title: "Libertação", color: "carmim", status: "com_material", itemIds: ["exodo"] },
  {
    n: 6, id: "deus-no-meio-do-povo", title: "Deus no meio do povo", color: "dourado", status: "com_material",
    // Ordem da Bíblia, conferida com o autor (26/11/2026) e a cronologia da aula de Pentateuco:
    // Sinai e os 10 mandamentos (Êx 19–20) → tabernáculo (Êx 25–40) → sacerdotes ungidos e sistema
    // sacrificial (Lv 8–10) → "sejam santos" (Lv 20:7–8) → espiões (Nm 13–14) → Deuteronômio.
    ordemManual: true,
    itemIds: ["peregrinacao", "alianca-sinai", "tabernaculo", "arao", "levitico-santidade", "espioes", "alianca-deuteronomica", "uncao-josue", "morte-moises"],
    intros: ["r02-intro", "r02-recapitulacao"],
    // Pedido do autor (26/11/2026): Lv 20:7–8 junto do tabernáculo; fica logo depois de Arão e de Levítico, na ordem da Bíblia.
    prd: [{ week: 2, afterItemId: "arao" }],
    beats: [{ id: "bezerro", afterItemId: "alianca-sinai", label: "O bezerro de ouro", momento: "bezerro", art: "alianca-sinai" }],
  },
  {
    n: 7, id: "a-terra", title: "A terra", color: "oliva", status: "com_material",
    // Ordem da Bíblia, guiada pela cronologia da escola (autor, 26/11/2026): primeiro Juízes, depois Rute
    // (o autor explica que Rute acontece no meio dos Juízes). Josué antes da Conquista, por causa de Js 1:7.
    ordemManual: true,
    itemIds: ["josue", "conquista-canaa", "periodo-juizes", "debora", "gideao", "sansao", "rute-boaz"],
    intros: ["r03-intro"],
    // Pedido do autor (26/11/2026): Js 1:7 ("seja forte e corajoso") é quando Deus fala com Josué,
    // depois da morte de Moisés e antes de entrar na terra (Js 1) — vem antes da Conquista.
    prd: [{ week: 3, refIndex: 0, afterItemId: "josue" }],
  },
  {
    n: 8, id: "o-reino", title: "O reino", color: "violeta", status: "com_material",
    itemIds: ["samuel", "saul", "davi-ungido", "davi", "alianca-davidica", "salomao", "templo"],
    intros: ["r04-intro", "r04-arquiteto"],
    prd: [
      { week: 3, refIndex: 1, afterItemId: "alianca-davidica" },
      { week: 4, afterItemId: "templo" },
    ],
  },
  {
    n: 9, id: "o-reino-dividido", title: "O reino dividido", color: "azul", status: "com_material",
    // Briefing (16/11/2026): a divisão abre a etapa; o altar do Carmelo vem depois de Acabe.
    // Pedido do autor (26/11/2026): Salomão morre, Roboão assume e rejeita o conselho, e então o reino se divide (1Rs 12).
    // Ordem da narrativa bíblica (autor, 04/12/2026): Arã/Síria entra depois de Elias, quando Ben-Hadade
    // guerreia com Acabe (1Rs 20), e antes de Eliseu (Naamã, 2Rs 5). A Assíria passou para a etapa 10,
    // logo antes da queda de Samaria: primeiro os profetas falam, depois Israel cai.
    itemIds: ["roboao", "divisao-reino", "jeroboao", "reis-julgamento", "acabe", "elias", "profetas-do-reino", "aram", "eliseu"],
    ordemManual: true,
  },
  {
    n: 10, id: "os-profetas-avisam", title: "Os profetas avisam", color: "turquesa", status: "com_material",
    // Ordem da narrativa bíblica (autor, 04/12/2026): primeiro os profetas falam (Amós, Oseias e
    // Jonas ao norte; Isaías, Joel e Miqueias em Judá); depois a Assíria cresce e Samaria cai (2Rs 17);
    // então Ezequias (2Rs 18:1) e o cerco assírio a Jerusalém (2Rs 18:13–19:37); por fim Manassés e Naum.
    ordemManual: true,
    itemIds: ["amos", "oseias", "jonas", "isaias", "joel", "miqueias", "assiria", "queda-samaria", "ezequias", "cerco-jerusalem", "manasses", "naum"],
    intros: ["r05-intro", "r05-alerta", "r05-servos"],
    // Linha do tempo da escola: Mq 6:8 junto de Isaías.
    prd: [{ week: 5, afterItemId: "isaias" }],
  },
  {
    n: 11, id: "exilio-e-esperanca", title: "Exílio e esperança", color: "coral", status: "com_material",
    // Ordem da narrativa bíblica (autor, 04/12/2026) e do resumo da semana 6: Josias e Sofonias; a Babilônia
    // cresce, e Habacuque pergunta "por quê?" (o slide da Babilônia saiu da etapa 10); Jeremias, contemporâneo
    // da queda de Jerusalém; a queda e o exílio; e, já no exílio da Babilônia, Daniel e Ezequiel.
    // Habacuque fica no slide da Babilônia: "às vésperas da invasão, por quê?" (autor, 26/11/2026).
    ordemManual: true,
    itemIds: ["josias", "sofonias", "babilonia", "habacuque", "jeremias", "queda-jerusalem", "lamentacoes", "obadias", "inicio-exilio", "daniel", "ezequiel", "persia", "ciro"],
    intros: ["r06-intro", "r04-esperanca"],
    // Ez 36:26 vem depois da notícia da queda (Ez 33:21): Ezequiel já está depois da queda e do exílio (autor, 26/11/2026).
    prd: [{ week: 6, afterItemId: "ezequiel" }],
    beats: [{ id: "daniel-cova", afterItemId: "ciro", label: "Daniel na cova dos leões", momento: "daniel-cova", art: "daniel" }],
  },
  // Semana 7 (Rodada 4): o pós-exílio e o período entre os Testamentos.
  {
    n: 12, id: "a-volta", title: "A volta para casa", color: "verde", status: "com_material",
    itemIds: ["primeiro-retorno", "cronicas", "reconstrucao-templo", "ageu", "zacarias", "ester", "segundo-retorno", "terceiro-retorno", "fim-at", "malaquias"],
    intros: ["r07-intro"],
    prd: [{ week: 7, afterItemId: "primeiro-retorno" }],
  },
  {
    n: 13, id: "entre-os-testamentos", title: "Entre os Testamentos", color: "ceu", status: "com_material",
    itemIds: ["alexandre", "imperio-grego", "antioco-iv", "macabeus", "pompeu", "imperio-romano", "herodes"],
    // Fecho do Antigo Testamento: "a plenitude dos tempos" (Gl 4:4), onde Jesus é dito por extenso.
    beats: [{ id: "plenitude", afterItemId: "herodes", label: "A plenitude dos tempos", momento: "plenitude", art: "estrela-belem" }],
  },
  // Semanas 8–11 (Novo Testamento): itens e datas da linha do tempo da escola. As semanas 8, 9 e 10
  // já têm o resumo do autor; a 11 espera o resumo e, por enquanto, mostra nome, data e referência.
  {
    n: 14, id: "jesus", title: "Jesus", color: "dourado", status: "com_material",
    intros: ["r08-chegou"],
    itemIds: ["augusto", "nascimento-jesus", "jesus", "herodes-antipas", "pilatos", "ministerio-jesus", "morte-ressurreicao", "ascensao"],
    ordemManual: true,
    // Rodada 6 (autor, 03/12/2026): na morte de Jesus, o jogo da cruz. Sem esforço e sem pontuação:
    // quem toca na cruz recebe todos os pontos de volta e alcança a meta (src/content/etapas/pontos.ts).
    games: [{ id: "cruz", kind: "cruz", max: 1, itemId: "morte-ressurreicao", on: "item", seconds: 20, pontos: "restaura" }],
    // Rodada 6 (ênfases para jovens): três momentos do ministério, com slide próprio, na ordem da Bíblia (Mt 6, Jo 6, Mt 19).
    // Cada um com a imagem do autor (07/12/2026); Simeão usa a do nascimento.
    beats: [
      // Pedido do autor (05/12/2026): a fala de Simeão no templo (Lc 2:25–32), depois do nascimento e antes dos 12 anos (Lc 2:42).
      { id: "simeao", afterItemId: "nascimento-jesus", label: "Simeão no templo", momento: "simeao", art: "nascimento-jesus", slide: true },
      { id: "nao-se-preocupem", afterItemId: "ministerio-jesus", label: "Não se preocupem com o amanhã", momento: "nao-se-preocupem", art: "nao-se-preocupem", slide: true },
      { id: "cinco-paes", afterItemId: "ministerio-jesus", label: "O menino dos cinco pães", momento: "cinco-paes", art: "cinco-paes", slide: true },
      { id: "jovem-rico", afterItemId: "ministerio-jesus", label: "O jovem rico", momento: "jovem-rico", art: "jovem-rico", slide: true },
    ],
    prd: [
      { week: 8, afterItemId: "morte-ressurreicao" },
      // At 1:8 é dito antes da ascensão (At 1:8–9); a pista 9 e as pausas da semana 9 ficam depois de Pentecostes (autor, 26/11/2026).
      { week: 9, afterItemId: "morte-ressurreicao", clueAfterItemId: "pentecostes" },
    ],
  },
  {
    n: 15, id: "a-igreja", title: "A Igreja", color: "coral", status: "com_material",
    // Na ordem em que aparece em Atos (autor, 26/11/2026): a visão de Pedro (At 10) antes do ministério de Paulo (At 13).
    ordemManual: true,
    intros: ["r09-ordenanca"],
    itemIds: ["pentecostes", "ministerio-pedro", "estevao", "conversao-paulo", "visao-pedro", "ministerio-paulo", "primeira-viagem", "concilio", "nero", "roma-queimada"],
    // O versículo da semana 9 (At 1:8) está na Etapa 14, antes da ascensão; a pista 9 vem depois de Pentecostes.
  },
  {
    n: 16, id: "paulo", title: "Paulo", color: "magenta", status: "com_material",
    // Semana 10 (resumo do autor, 06/12/2026): a abertura é o perseguidor que se torna defensor de Jesus.
    intros: ["r10-inimigo"],
    itemIds: ["segunda-viagem", "timoteo", "terceira-viagem", "templo-artemis", "prisao-roma", "martirio-paulo-pedro"],
    // Rm 5:10 é escrito na 3ª viagem, antes de Paulo ir a Roma (Rm 15:23–25), como no resumo: depois de Éfeso
    // (At 19) e antes da prisão em Roma (autor, 07/12/2026).
    prd: [{ week: 10, afterItemId: "templo-artemis" }],
  },
  {
    n: 17, id: "apocalipse", title: "Apocalipse", color: "carmim", status: "com_material",
    itemIds: ["queda-jerusalem-70", "domiciano", "patmos", "morte-joao", "fim-nt"],
    prd: [{ week: 11, afterItemId: "morte-joao" }],
  },
])

// Minijogos das etapas 2–11 (src/content/etapas/jogos.ts): rodam no slide do
// tópico, enquanto o apresentador fala, só quando ele aperta "Jogar agora".
export const etapas: Etapa[] = ETAPAS.map((e) => ({
  ...e,
  games: [
    ...e.games,
    ...ROOM_GAMES.filter((g) => g.etapa === e.n).map((g) =>
      EtapaGame.parse({ id: g.id, kind: g.kind, max: gameMax(g), itemId: g.itemId, on: "item", title: g.title, aoVivo: true, seconds: gameSecondsOf(g) }),
    ),
  ],
}))
export const presentableEtapas = etapas.filter((e) => e.status === "com_material")

export function getEtapa(n: number): Etapa | undefined {
  return etapas.find((e) => e.n === n)
}

export function getEtapaById(id: string): Etapa | undefined {
  return etapas.find((e) => e.id === id)
}

/** Itens da etapa em ordem cronológica (mesmo critério das semanas), ou na ordem manual da etapa. */
export function itemsOfEtapa(n: number): TimelineItem[] {
  const etapa = getEtapa(n)
  const list = (etapa?.itemIds ?? []).map((id) => getItem(id)!)
  return etapa?.ordemManual ? list : list.sort(compareItems)
}

/**
 * Itens que viram slide: só os da linha do tempo da escola (roteiro de 45 min).
 * Os outros entram no slide do tópico da escola ao lado (veja `guestsOf`).
 */
export function slideItemsOfEtapa(n: number): TimelineItem[] {
  const skip = new Set(getEtapa(n)?.semSlide ?? [])
  return itemsOfEtapa(n).filter((i) => !skip.has(i.id) && isSlideItem(i.id))
}

/** Itens do autor fora da lista da escola que entram no slide deste item. */
export function guestsOf(etapaN: number, hostId: string): TimelineItem[] {
  return itemsOfEtapa(etapaN).filter((i) => schoolHostOf(i.id) === hostId)
}


export function getBeat(id: string): (EtapaBeat & { etapa: number }) | undefined {
  for (const e of etapas) {
    const b = e.beats.find((b) => b.id === id)
    if (b) return { ...b, etapa: e.n }
  }
}

/**
 * Tempo de referência da etapa: os minutos de cada semana (Manual) divididos
 * entre as etapas na proporção dos itens daquela semana em cada uma.
 * É referência para o autor ajustar, não uma regra do app.
 */
export function etapaBudgetSeconds(n: number): number {
  const etapa = getEtapa(n)
  if (!etapa) return 0
  if (etapa.week) return weekBudgetMinutes(etapa.week) * 60
  let seconds = 0
  for (const w of weeks) {
    const ofWeek = items.filter((i) => i.week === w.week)
    const here = ofWeek.filter((i) => etapa.itemIds.includes(i.id)).length
    if (here) seconds += (weekBudgetMinutes(w.week) * 60 * here) / ofWeek.length
  }
  return Math.round(seconds)
}

export function etapaOfItem(itemId: string): Etapa | undefined {
  return etapas.find((e) => e.itemIds.includes(itemId))
}

/** Todos os momentos do PRD em ordem de apresentação: o "fio do plano". */
export const prdMoments: (PrdAnchor & { etapa: number; knot: number })[] = presentableEtapas
  .flatMap((e) => {
    const order = itemsOfEtapa(e.n).map((i) => i.id)
    return [...e.prd].sort((a, b) => order.indexOf(a.afterItemId) - order.indexOf(b.afterItemId)).map((p) => ({ ...p, etapa: e.n }))
  })
  .map((p, i) => ({ ...p, knot: i + 1 }))

export function validateEtapas(): string[] {
  const issues: string[] = []
  const placed = new Map<string, number>()
  for (const e of etapas) {
    for (const id of e.itemIds) {
      if (!getItem(id)) issues.push(`etapa ${e.n}: item inexistente ${id}`)
      if (placed.has(id)) issues.push(`${id}: está nas etapas ${placed.get(id)} e ${e.n}`)
      placed.set(id, e.n)
    }
    for (const b of e.beats) {
      if (!e.itemIds.includes(b.afterItemId)) issues.push(`etapa ${e.n}: momento ${b.id} depois de ${b.afterItemId}, que não está na etapa`)
      if (!b.fala === !b.momento) issues.push(`momento ${b.id}: precisa de uma fala OU de um momento`)
      if (b.momento && !MOMENTOS[b.momento]) issues.push(`momento ${b.id}: texto ${b.momento} não existe em momentos.ts`)
    }
    for (const id of e.semSlide) if (!e.itemIds.includes(id)) issues.push(`etapa ${e.n}: ${id} sem slide, mas fora da etapa`)
    // Fora da lista da escola: precisa de um slide da escola na mesma etapa para entrar.
    for (const id of e.itemIds.filter((id) => !isSchoolItem(id) && !AUTHOR_SLIDES.has(id))) {
      const host = schoolHostOf(id)
      if (!host || !e.itemIds.includes(host) || !(isSchoolItem(host) || AUTHOR_SLIDES.has(host))) issues.push(`etapa ${e.n}: ${id} está fora da lista da escola e sem slide da escola para entrar`)
    }
    for (const p of e.prd) if (!isSchoolItem(p.afterItemId)) issues.push(`etapa ${e.n}: versículo depois de ${p.afterItemId}, que não vira slide`)
    for (const g of e.games) if (g.on === "depois" && !isSchoolItem(g.itemId)) issues.push(`etapa ${e.n}: jogo ${g.id} depois de ${g.itemId}, que não vira slide`)
    for (const g of e.games) if (!e.itemIds.includes(g.itemId)) issues.push(`etapa ${e.n}: jogo ${g.id} preso a ${g.itemId}, que não está na etapa`)
    for (const p of e.prd) {
      if (!e.itemIds.includes(p.afterItemId)) issues.push(`etapa ${e.n}: PRD depois de ${p.afterItemId}, que não está na etapa`)
      if (!getWeek(p.week)?.memoryVerse[p.refIndex]) issues.push(`etapa ${e.n}: semana ${p.week} não tem o versículo ${p.refIndex}`)
      if (p.clueAfterItemId) {
        // A pista vai para um slide da escola desta etapa ou de uma seguinte, e só no último versículo da semana.
        const where = etapas.find((x) => x.itemIds.includes(p.clueAfterItemId!))
        if (!where || where.n < e.n || !isSchoolItem(p.clueAfterItemId)) issues.push(`etapa ${e.n}: pista da semana ${p.week} depois de ${p.clueAfterItemId}, que não serve`)
        if (p.refIndex !== (getWeek(p.week)?.memoryVerse.length ?? 1) - 1) issues.push(`etapa ${e.n}: clueAfterItemId só no último versículo da semana ${p.week}`)
      }
    }
  }
  for (const i of items) if (!placed.has(i.id)) issues.push(`${i.id}: fora de qualquer etapa`)

  const anchors = new Set(etapas.flatMap((e) => e.prd.map((p) => `${p.week}:${p.refIndex}`)))
  for (const w of weeks.filter((w) => w.status === "com_material")) {
    w.memoryVerse.forEach((_, i) => {
      if (!anchors.has(`${w.week}:${i}`)) issues.push(`semana ${w.week}: versículo ${i} sem lugar em nenhuma etapa`)
    })
  }

  const intros = etapas.flatMap((e) => e.intros)
  const introIds = new Set(excerpts.filter((x) => x.itemIds.length === 0).map((x) => x.id))
  for (const id of intros) if (!introIds.has(id)) issues.push(`abertura inexistente: ${id}`)
  for (const id of introIds) if (intros.filter((x) => x === id).length !== 1) issues.push(`${id}: abertura do resumo precisa estar em exatamente uma etapa`)
  return issues
}
