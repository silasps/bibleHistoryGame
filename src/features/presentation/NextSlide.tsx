"use client"

import { useState } from "react"
import type { ProjectorView } from "@/domain/projection"
import { SilentSound } from "@/fx/useSound"
import { cn } from "@/lib/utils"
import { ProjectorStage } from "./ProjectorStage"

function readOpen(key: string) {
  try {
    return localStorage.getItem(key) !== "fechado"
  } catch {
    return true
  }
}

/** Mostrar ou esconder algo do painel (ele lembra a escolha neste navegador). */
function useRememberedOpen(key: string): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(() => readOpen(key))
  const toggle = (v: boolean) => {
    setOpen(v)
    try {
      localStorage.setItem(key, v ? "aberto" : "fechado")
    } catch {
      // ignorado: só lembra a escolha neste navegador
    }
  }
  return [open, toggle]
}

/** Mostrar ou esconder o próximo slide no canto da prévia. */
export const useNextSlideOpen = () => useRememberedOpen("bph-proximo-slide")

/** Controle no celular: mostrar ou esconder o telão e o próximo slide no rodapé. */
export const useRemoteStripOpen = () => useRememberedOpen("bph-telao-no-rodape")

/** O palco do próximo slide, sem som e sem efeitos: só imagem, fora da leitura de tela e sem foco. */
export function SlideThumb({ view, joinUrl }: { view: ProjectorView; joinUrl: string }) {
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
      <SlideThumb view={view} joinUrl={joinUrl} />
      {/* O título do próximo slide fica na barra, por extenso ("A seguir: …"). */}
      <p className="bg-night/95 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase leading-tight tracking-[0.15em] text-gold">A seguir</p>
    </aside>
  )
}

/**
 * Controle no celular (pedido do autor, 07/12/2026): logo abaixo de Voltar e
 * Próxima, o telão de agora e o próximo slide, para ver a apresentação e o que
 * vem depois sem rolar até a prévia. Desde 09/12/2026 eles ficam maiores, um em
 * cima do outro, e a barra sobe até o meio da tela. A largura sai da altura que
 * sobra: os dois slides (16:9) com legenda cabem em ~55% da tela.
 */
export function RemoteStrip({ now, next, joinUrl, nowTitle, nextTitle }: { now: ProjectorView; next?: ProjectorView; joinUrl: string; nowTitle?: string; nextTitle?: string }) {
  const cell = (label: string, view: ProjectorView | undefined, title: string | undefined, current: boolean) => (
    <figure className="min-w-0" aria-label={`${label}: ${title ?? "fim"}`}>
      <div className={cn("overflow-hidden rounded-md border bg-night", current ? "border-gold/70" : "border-border")}>
        {view ? <SlideThumb view={view} joinUrl={joinUrl} /> : <div className="grid aspect-video place-items-center text-xs text-mist">Fim</div>}
      </div>
      <figcaption className="mt-1 truncate text-[0.7rem] leading-tight text-parchment">
        <span className={cn("font-semibold uppercase tracking-[0.15em]", current ? "text-gold-bright" : "text-gold")}>{label}</span> {title}
      </figcaption>
    </figure>
  )
  return (
    <div className="mx-auto grid w-[min(100%,calc((55dvh-11rem)*0.889))] gap-2">
      {cell("Agora", now, nowTitle, true)}
      {cell("A seguir", next, nextTitle, false)}
    </div>
  )
}
