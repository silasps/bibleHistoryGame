import "server-only"

import { admin, isLiveConfigured } from "./admin"

/** Notas do apresentador de uma sequência (cena → texto). Vazio se o Supabase não estiver configurado. */
export async function readPresenterNotes(sequenceId: string): Promise<Record<string, string> | null> {
  if (!isLiveConfigured()) return null
  const { data, error } = await admin().from("presenter_notes").select("scene_id, body").eq("sequence_id", sequenceId)
  if (error) return null
  return Object.fromEntries((data ?? []).filter((r) => r.body).map((r) => [r.scene_id as string, r.body as string]))
}

export async function writePresenterNote(sequenceId: string, sceneId: string, body: string): Promise<boolean> {
  if (!isLiveConfigured()) return false
  const { error } = await admin()
    .from("presenter_notes")
    .upsert({ sequence_id: sequenceId, scene_id: sceneId, body, updated_at: new Date().toISOString() }, { onConflict: "sequence_id,scene_id" })
  return !error
}

/**
 * Atributos de Caráter e Natureza que o autor digita no painel (Rodada 6). Ficam
 * na mesma tabela das notas, com a chave `cn-<espaço>`, mas são PÚBLICOS: vão ao
 * telão no slide de C&N. Nada mais desta tabela sai daqui.
 */
export interface CnDigitado {
  carater?: string
  natureza?: string
}

const CN_PREFIX = "cn-"

export async function readCnAtributos(sequenceId: string): Promise<Record<string, CnDigitado>> {
  if (!isLiveConfigured()) return {}
  const { data, error } = await admin().from("presenter_notes").select("scene_id, body").eq("sequence_id", sequenceId).like("scene_id", `${CN_PREFIX}%`)
  if (error) return {}
  const out: Record<string, CnDigitado> = {}
  for (const r of data ?? []) {
    try {
      const v = JSON.parse(r.body as string) as CnDigitado
      const clean = { carater: typeof v.carater === "string" ? v.carater.slice(0, 60) : undefined, natureza: typeof v.natureza === "string" ? v.natureza.slice(0, 60) : undefined }
      if (clean.carater || clean.natureza) out[(r.scene_id as string).slice(CN_PREFIX.length)] = clean
    } catch {
      // ignorado: valor antigo ou corrompido
    }
  }
  return out
}

export async function writeCnAtributo(sequenceId: string, slotId: string, value: CnDigitado): Promise<boolean> {
  return writePresenterNote(sequenceId, `${CN_PREFIX}${slotId}`, JSON.stringify(value))
}
