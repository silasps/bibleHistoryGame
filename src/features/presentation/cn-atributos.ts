"use client"

import { useCallback, useEffect, useState } from "react"
import { loadCnAtributos } from "@/app/actions/cn"

export interface CnAtributoTela {
  tipo: "carater" | "natureza"
  nome: string
  refs?: string
  /** Ponto da linha em que o selo fica (C&N por momento, semana 1). */
  itemId?: string
}

/**
 * Atributos de C&N digitados no painel (nuvem). `poll`: o telão relê de tempos
 * em tempos enquanto o slide de C&N está na tela, para o que o autor digitar
 * aparecer sem recarregar.
 */
export function useCnAtributos(sequenceId: string, poll = false) {
  const [map, setMap] = useState<Record<string, { carater?: string; natureza?: string }>>({})
  const reload = useCallback(() => {
    loadCnAtributos(sequenceId)
      .then(setMap)
      .catch(() => {})
  }, [sequenceId])
  useEffect(() => {
    reload()
    if (!poll) return
    const t = setInterval(reload, 4000)
    return () => clearInterval(t)
  }, [reload, poll])
  return { map, reload, setMap }
}

/** Os atributos do espaço como selos: o que foi digitado no painel tem prioridade. */
export function atributosDoEspaco(digitado: { carater?: string; natureza?: string } | undefined, doCodigo: { tipo: "carater" | "natureza"; nome: string; refs?: string; itemId?: string }[]): CnAtributoTela[] {
  if (digitado?.carater || digitado?.natureza) {
    return [
      ...(digitado.carater ? [{ tipo: "carater" as const, nome: digitado.carater }] : []),
      ...(digitado.natureza ? [{ tipo: "natureza" as const, nome: digitado.natureza }] : []),
    ]
  }
  return doCodigo
}
