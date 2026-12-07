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
  // Do documento da semana 10 do autor (resumo, parte de C&N, 06/12/2026); ele pediu para colocar e
  // depois decide se fica (07/12/2026). Só o nome e a referência: o resto é pessoal.
  10: [
    { tipo: "carater", nome: "Um Deus presente", refs: [ref("2Tim", 4, 17)] },
    { tipo: "natureza", nome: "Rei dos reis e Senhor dos senhores", refs: [ref("1Tim", 6, 15, 16)] },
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
