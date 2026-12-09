"use server"

import { FALA_DO_AUTOR, type LinhaDaFala } from "@/content/fala"
import { presenterUnlocked } from "@/lib/presenter-access"

/** A fala do autor, tema por tema: só para quem tem acesso de apresentador (painel e controle no celular). */
export async function loadFalaDoAutor(): Promise<{ ok: boolean; fala: Record<string, LinhaDaFala[]> }> {
  if (!(await presenterUnlocked())) return { ok: false, fala: {} }
  return { ok: true, fala: FALA_DO_AUTOR }
}
