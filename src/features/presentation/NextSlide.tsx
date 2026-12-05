"use client"

import { useState } from "react"
import type { ProjectorView } from "@/domain/projection"
import { SilentSound } from "@/fx/useSound"
import { ProjectorStage } from "./ProjectorStage"

const KEY = "bph-proximo-slide"

function readOpen() {
  try {
    return localStorage.getItem(KEY) !== "fechado"
  } catch {
    return true
  }
}

/** Mostrar ou esconder o próximo slide (o painel lembra a escolha neste navegador). */
export function useNextSlideOpen(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(readOpen)
  const toggle = (v: boolean) => {
    setOpen(v)
    try {
      localStorage.setItem(KEY, v ? "aberto" : "fechado")
    } catch {
      // ignorado: só lembra a escolha neste navegador
    }
  }
  return [open, toggle]
}

/** O palco do próximo slide, sem som e sem efeitos: só imagem, fora da leitura de tela e sem foco. */
function Thumb({ view, joinUrl }: { view: ProjectorView; joinUrl: string }) {
  return (
    <div aria-hidden inert>
      <SilentSound.Provider value>
        <ProjectorStage view={view} joinUrl={joinUrl} preview surface="proximo" />
      </SilentSound.Provider>
    </div>
  )
}

/**
 * Miniatura do próximo slide dentro da prévia do telão, no canto (montagem do
 * autor, 05/12/2026): bem pequena, mais ou menos a metade da antiga, para
 * antecipar o assunto sem cobrir o slide. Só no painel.
 */
export function NextSlidePip({ view, joinUrl, title }: { view: ProjectorView; joinUrl: string; title: string }) {
  return (
    <aside
      className="pointer-events-none absolute bottom-1.5 right-1.5 z-30 w-[13%] min-w-24 overflow-hidden rounded-md border border-gold/60 bg-night shadow-[0_6px_24px_rgba(0,0,0,0.65)] sm:bottom-2 sm:right-2 sm:min-w-28"
      aria-label={`Próximo slide: ${title}`}
    >
      <Thumb view={view} joinUrl={joinUrl} />
      {/* O título do próximo slide fica na barra, por extenso ("A seguir: …"). */}
      <p className="bg-night/95 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase leading-tight tracking-[0.15em] text-gold">A seguir</p>
    </aside>
  )
}

/**
 * Controle no celular (pedido do autor, 05/12/2026): quando a prévia sai da
 * tela ao rolar, o próximo slide aparece bem pequeno no rodapé, ao lado do
 * título, para antecipar o assunto e pensar na ligação entre os dois.
 */
export function NextSlideMini({ view, joinUrl, title }: { view: ProjectorView; joinUrl: string; title: string }) {
  return (
    <aside className="flex items-center gap-2.5" aria-label={`Próximo slide: ${title}`}>
      <div className="w-24 shrink-0 overflow-hidden rounded-md border border-gold/50 bg-night">
        <Thumb view={view} joinUrl={joinUrl} />
      </div>
      <p className="min-w-0 text-xs leading-snug text-parchment">
        <span className="block font-semibold uppercase tracking-[0.2em] text-gold">A seguir</span>
        <span className="line-clamp-2">{title}</span>
      </p>
    </aside>
  )
}
