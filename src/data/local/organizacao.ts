"use client"

import { useEffect, useState } from "react"

// "Organizar" (autor, 09/12/2026): as cenas que ele desmarca ficam salvas neste navegador e valem
// para as próximas salas criadas daqui. Sem nada salvo, valem os ocultos por padrão.

const key = (sequenceId: string) => `bph-organizar-${sequenceId}`
const EVENT = "bph-organizar"

/** As cenas desmarcadas (undefined: o padrão). */
export function lerOcultos(sequenceId: string): string[] | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const raw = localStorage.getItem(key(sequenceId))
    if (!raw) return undefined
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) && value.every((v) => typeof v === "string") ? value : undefined
  } catch {
    return undefined
  }
}

/** Salva as cenas desmarcadas (undefined: volta ao padrão). */
export function salvarOcultos(sequenceId: string, ocultos: string[] | undefined) {
  try {
    if (ocultos) localStorage.setItem(key(sequenceId), JSON.stringify(ocultos))
    else localStorage.removeItem(key(sequenceId))
  } catch {
    // sem armazenamento (aba privada): a escolha vale só enquanto a tela estiver aberta
  }
  window.dispatchEvent(new Event(EVENT))
}

/** A organização salva, lida depois de montar (no servidor não há navegador). */
export function useOcultosSalvos(sequenceId: string): { ocultos: string[] | undefined; pronto: boolean } {
  const [state, setState] = useState<{ ocultos: string[] | undefined; pronto: boolean }>({ ocultos: undefined, pronto: false })
  useEffect(() => {
    const read = () => setState({ ocultos: lerOcultos(sequenceId), pronto: true })
    read()
    window.addEventListener(EVENT, read)
    window.addEventListener("storage", read)
    return () => {
      window.removeEventListener(EVENT, read)
      window.removeEventListener("storage", read)
    }
  }, [sequenceId])
  return state
}
