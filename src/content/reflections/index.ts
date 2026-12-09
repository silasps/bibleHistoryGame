import { z } from "zod"
import { ref } from "../refs"
import type { SceneInput } from "../schema"
import { isFilled, ReflectionSlot, type ReflectionSlotInput } from "./schema"

export * from "./schema"

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  ESPAÇOS PARA O AUTOR. Preencha `pergunta`, `textoSolo` e `aplicacao`  ║
// ║  de cada espaço quando quiser. Veja docs/reflexoes.md.                 ║
// ║  As notas faladas (privadas) ficam em src/content/private/reflections. ║
// ╚══════════════════════════════════════════════════════════════════════╝

// Caráter e Natureza (Rodada 6): o slide fica no fim do trecho de cada semana, com a
// linha do tempo do trecho em destaque. O atributo é o que VOCÊ identificar e disser;
// ele entra em `cn`, por exemplo:
//   cn: [{ tipo: "carater", nome: "Fiel", refs: [ref("Josh", 21, 45)] }]
// Enquanto `cn` estiver vazio, o selo aparece apagado. O que for digitado pelo lápis
// no painel vale mais que o daqui.
const CN: Partial<Record<number, ReflectionSlotInput["cn"]>> = {
  // Semana 1 · Origens e Cosmovisão (autor, 09/12/2026): "destacar o caráter de Deus em tempos
  // específicos". Cada traço fica em cima do seu ponto na linha do C&N. As palavras são dele; as
  // referências, minhas.
  1: [
    { tipo: "natureza", nome: "Criador", itemId: "criacao", refs: [ref("Gen", 1, 1), ref("Heb", 11, 3)] },
    { tipo: "carater", nome: "Relacional", itemId: "adao-eva", refs: [ref("Gen", 2, 15, 18), ref("Gen", 3, 8)] },
    { tipo: "carater", nome: "Santo: traz juízo", itemId: "diluvio", refs: [ref("Gen", 6, 5, 7)] },
    { tipo: "carater", nome: "Bom: abre a arca", itemId: "noe", refs: [ref("Gen", 6, 8), ref("Gen", 7, 1)] },
    { tipo: "carater", nome: "De aliança", itemId: "alianca-abraamica", refs: [ref("Gen", 15, 18), ref("Gen", 17, 7)] },
    { tipo: "carater", nome: "Provedor", itemId: "sacrificio-isaque", refs: [ref("Gen", 22, 8), ref("Gen", 22, 14)] },
    { tipo: "carater", nome: "Ouve o seu povo", itemId: "exodo", refs: [ref("Exod", 2, 24), ref("Exod", 3, 7, 8)] },
  ],
  // Semana 2 · Pentateuco (autor, 09/12/2026): no Sinai, poderoso; no tabernáculo, quer se relacionar;
  // em Levítico, a forma de se relacionar é a santidade ("eu santifico vocês"); no deserto, provedor;
  // na unção de Josué, um Deus que capacita.
  2: [
    { tipo: "natureza", nome: "Poderoso", itemId: "alianca-sinai", refs: [ref("Exod", 19, 16, 19)] },
    { tipo: "carater", nome: "Quer se relacionar", itemId: "tabernaculo", refs: [ref("Exod", 25, 8)] },
    { tipo: "carater", nome: "Santo: “eu santifico vocês”", itemId: "levitico-santidade", refs: [ref("Lev", 20, 7, 8)] },
    { tipo: "carater", nome: "Provedor", itemId: "peregrinacao", refs: [ref("Exod", 16, 4), ref("Deut", 8, 3, 4)] },
    { tipo: "carater", nome: "Capacita", itemId: "uncao-josue", refs: [ref("Num", 27, 18, 20), ref("Deut", 34, 9)] },
  ],
  // Semana 3 · Tribos e Davi (autor, 09/12/2026): Josué, capacitador; nos juízes, irado com a idolatria e,
  // ao mesmo tempo, ouve o clamor do povo (mesmo quando o próprio povo causa a sua dor); Rute e Boaz,
  // redentor; Samuel, um Deus que fala; a aliança davídica, Deus de aliança.
  3: [
    { tipo: "carater", nome: "Capacitador", itemId: "josue", refs: [ref("Josh", 1, 5, 9)] },
    { tipo: "carater", nome: "Irado com a idolatria", itemId: "periodo-juizes", refs: [ref("Judg", 2, 11, 14)] },
    { tipo: "carater", nome: "Ouve o clamor do seu povo", itemId: "periodo-juizes", refs: [ref("Judg", 2, 16, 18)] },
    { tipo: "carater", nome: "Redentor", itemId: "rute-boaz", refs: [ref("Ruth", 4, 9, 14)] },
    { tipo: "carater", nome: "Que fala", itemId: "samuel", refs: [ref("1Sam", 3, 10, 21)] },
    { tipo: "carater", nome: "De aliança", itemId: "alianca-davidica", refs: [ref("2Sam", 7, 12, 16)] },
  ],
  // Semana 5 · Primeiros Profetas (autor, 09/12/2026): Amós, justiça; Oseias, amor; Jonas, perdoador;
  // Isaías, fiel à sua promessa; Miqueias (a queda de Samaria), justo.
  5: [
    { tipo: "carater", nome: "Justiça", itemId: "amos", refs: [ref("Amos", 5, 24)] },
    { tipo: "carater", nome: "Amor", itemId: "oseias", refs: [ref("Hos", 3, 1), ref("Hos", 11, 8)] },
    { tipo: "carater", nome: "Perdoador", itemId: "jonas", refs: [ref("Jonah", 4, 2)] },
    { tipo: "carater", nome: "Fiel à sua promessa", itemId: "isaias", refs: [ref("Isa", 9, 6, 7)] },
    { tipo: "carater", nome: "Justo", itemId: "miqueias", refs: [ref("Mic", 1, 5, 6)] },
  ],
  // Semana 7 · Pós-exílio e Intertestamentário (autor, 09/12/2026): só uma mensagem, o caráter de Deus.
  // As palavras são dele; as referências (a promessa em Malaquias e a plenitude do tempo), minhas.
  7: [{ tipo: "carater", nome: "Ele promete e está prestes a cumprir", refs: [ref("Mal", 3, 1), ref("Gal", 4, 4)] }],
  // Semana 9 · Igreja (autor, 09/12/2026): no Pentecostes, Deus vem sobre o seu povo e habita dentro dele;
  // Estêvão: está com os seus e se mostra aos seus; Paulo: escolhe improváveis; Pedro: santifica, é santificador.
  9: [
    { tipo: "carater", nome: "Vem sobre o seu povo e habita dentro dele", itemId: "pentecostes", refs: [ref("Acts", 2, 1, 4), ref("1Cor", 3, 16)] },
    { tipo: "carater", nome: "Está com os seus e se mostra aos seus", itemId: "estevao", refs: [ref("Acts", 7, 55, 56)] },
    { tipo: "carater", nome: "Escolhe improváveis", itemId: "conversao-paulo", refs: [ref("Acts", 9, 15)] },
    { tipo: "carater", nome: "Santificador", itemId: "visao-pedro", refs: [ref("Acts", 10, 15)] },
  ],
  // Semana 10 (autor, 09/12/2026): "Deus é soberano sobre a história" e "um Deus presente na sua própria
  // história" (sai "Rei dos reis e Senhor dos senhores"). Antes: documento da semana 10 (06/12/2026).
  10: [
    { tipo: "natureza", nome: "Soberano sobre a história", refs: [ref("Acts", 4, 24), ref("Acts", 4, 28)] },
    { tipo: "carater", nome: "Um Deus presente na sua própria história", refs: [ref("2Tim", 4, 17)] },
  ],
}

const semana = (week: number): ReflectionSlotInput[] => [
  {
    id: `s${week}-carater-natureza`,
    label: `Semana ${week} · Caráter e Natureza de Deus`,
    scope: "ambos",
    position: { kind: "semana", week, moment: "caráter-e-natureza" },
    cn: CN[week],
  },
  {
    id: `s${week}-revelacao-pessoal`,
    label: `Semana ${week} · Revelação pessoal`,
    scope: "ambos",
    position: { kind: "semana", week, moment: "revelação-pessoal" },
  },
]

const SLOTS: ReflectionSlotInput[] = [
  { id: "abertura", label: "Abertura · o propósito da apresentação", scope: "apresentacao", position: { kind: "abertura" } },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].flatMap(semana),
  { id: "conclusao", label: "Conclusão", scope: "apresentacao", position: { kind: "conclusao" } },
  // Jogo · Gênesis 1–3 (fim de cada bloco)
  { id: "gn-criacao-jardim", label: "Gênesis · fim de “Criação e jardim”", scope: "jogo", position: { kind: "bloco", episodeId: "genesis-1-3", afterMovementId: "criacao-jardim" } },
  { id: "gn-tentacao-queda", label: "Gênesis · fim de “Tentação e queda”", scope: "jogo", position: { kind: "bloco", episodeId: "genesis-1-3", afterMovementId: "tentacao-queda" } },
  { id: "gn-promessa", label: "Gênesis · fim de “A promessa”", scope: "jogo", position: { kind: "bloco", episodeId: "genesis-1-3", afterMovementId: "promessa" } },
  { id: "gn-hoje", label: "Gênesis · fim de “Hoje” (aplicação)", scope: "jogo", position: { kind: "bloco", episodeId: "genesis-1-3", afterMovementId: "hoje" } },
  { id: "muro-fim", label: "Analogia do muro · fim", scope: "jogo", position: { kind: "bloco", episodeId: "analogia-muro-trem", afterMovementId: "muro" } },
  { id: "motoristas-fim", label: "Analogia dos motoristas · fim", scope: "jogo", position: { kind: "bloco", episodeId: "analogia-cinco-motoristas", afterMovementId: "motoristas" } },
]

export const reflectionSlots: ReflectionSlot[] = z.array(ReflectionSlot).parse(SLOTS)

export function getSlot(id: string): ReflectionSlot | undefined {
  return reflectionSlots.find((s) => s.id === id)
}

export const pauseSceneId = (slot: Pick<ReflectionSlot, "id">) => `pausa-${slot.id}`

/** Espaços do jogo já escritos pelo autor no fim de um bloco do episódio. */
export function filledGameSlots(episodeId: string, movementId: string): ReflectionSlot[] {
  return reflectionSlots.filter(
    (s) => s.scope !== "apresentacao" && s.position.kind === "bloco" && s.position.episodeId === episodeId && s.position.afterMovementId === movementId && isFilled(s),
  )
}

/** Pausa do modo jogo com o texto do autor (só existe quando o espaço foi preenchido). */
export function soloPauseScene(slot: ReflectionSlot): SceneInput {
  return {
    id: pauseSceneId(slot),
    type: slot.pergunta ? "reflection" : "historical_context",
    title: "Pausa",
    perspective: "investigator",
    visual: "reflection-pool",
    fxCue: "embers",
    illumination: 0.6,
    audiencePrompt: slot.pergunta,
    presenterCue: "pausa",
    estimatedSeconds: 120,
    blocks: [
      ...slot.textoSolo.map((text) => ({ kind: "reflexao" as const, text })),
      ...(slot.aplicacao ? [{ kind: "reflexao" as const, text: slot.aplicacao, label: "Para a vida" }] : []),
    ],
    reflection: slot.pergunta ? { prompts: [slot.pergunta] } : undefined,
  }
}
