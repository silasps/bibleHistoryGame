"use server"

import { z } from "zod"
import { readCnAtributos, writeCnAtributo, type CnDigitado } from "@/data/supabase/notes"
import { presenterUnlocked } from "@/lib/presenter-access"

const Id = z.string().regex(/^[a-z0-9-]+$/).max(60)
const Texto = z.string().trim().max(60).optional()

/**
 * Atributos de C&N digitados pelo autor no painel. Ler é público (eles aparecem
 * no telão); gravar é só para quem tem acesso de apresentador.
 */
export async function loadCnAtributos(sequenceId: string): Promise<Record<string, CnDigitado>> {
  const seq = Id.safeParse(sequenceId)
  return seq.success ? readCnAtributos(seq.data) : {}
}

export async function saveCnAtributo(sequenceId: string, slotId: string, value: CnDigitado): Promise<{ ok: boolean }> {
  const input = z.object({ seq: Id, slot: Id.refine((s) => /-carater-natureza$/.test(s)), carater: Texto, natureza: Texto }).safeParse({ seq: sequenceId, slot: slotId, ...value })
  if (!input.success || !(await presenterUnlocked())) return { ok: false }
  return { ok: await writeCnAtributo(input.data.seq, input.data.slot, { carater: input.data.carater || undefined, natureza: input.data.natureza || undefined }) }
}
