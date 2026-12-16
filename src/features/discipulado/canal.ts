"use client"

// Painel e telão abertos no MESMO navegador (notebook com o telão no segundo
// monitor). O painel manda o estado; o telão só mostra e repassa as teclas do
// passador quando a janela dele está em foco. Sem servidor: funciona offline.

export interface EstadoTelao {
  id: string
  p: number
  claro: boolean
  preto: boolean
}

export type Comando = "next" | "prev" | "blank"

export type MsgDiscipulado = { t: "estado"; estado: EstadoTelao } | { t: "ola" } | { t: "cmd"; cmd: Comando }

const NOME = "biblia-discipulado"
export const CHAVE_ESTADO = "discipulado-estado"

export function abrirCanal(onMsg: (m: MsgDiscipulado) => void): { post: (m: MsgDiscipulado) => void; close: () => void } {
  if (typeof BroadcastChannel === "undefined") return { post: () => {}, close: () => {} }
  const canal = new BroadcastChannel(NOME)
  canal.onmessage = (e: MessageEvent<MsgDiscipulado>) => onMsg(e.data)
  return { post: (m) => canal.postMessage(m), close: () => canal.close() }
}

export function lerLocal<T>(chave: string, padrao: T): T {
  try {
    const raw = localStorage.getItem(chave)
    return raw ? (JSON.parse(raw) as T) : padrao
  } catch {
    return padrao
  }
}

export function gravarLocal(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    // modo privado ou cota cheia: segue sem salvar
  }
}
