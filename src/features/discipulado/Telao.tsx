"use client"

import { useEffect, useRef, useState } from "react"
import { FullscreenButton } from "@/components/app/FullscreenButton"
import { useFullscreen } from "@/components/app/useFullscreen"
import { getSlide, ROTEIRO } from "@/content/discipulado/roteiro"
import { clickerAction } from "@/features/presentation/clicker"
import { abrirCanal, CHAVE_ESTADO, lerLocal, type EstadoTelao, type MsgDiscipulado } from "./canal"
import { Palco } from "./Palco"

/** A janela do telão: mostra o que o painel manda e repassa o passador de slides. */
export function TelaoDiscipulado() {
  // Começa pelo último estado salvo pelo painel; o painel confirma em seguida. Roda só no navegador.
  const [estado, setEstado] = useState<EstadoTelao | null>(() => lerLocal<EstadoTelao | null>(CHAVE_ESTADO, null))
  const [conectado, setConectado] = useState(false)
  const [chrome, setChrome] = useState(true)
  const canal = useRef<ReturnType<typeof abrirCanal> | null>(null)
  const { toggle: telaCheia } = useFullscreen()

  useEffect(() => {
    const c = abrirCanal((m: MsgDiscipulado) => {
      if (m.t === "estado") {
        setEstado(m.estado)
        setConectado(true)
      }
    })
    canal.current = c
    c.post({ t: "ola" })
    return () => c.close()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const acao = clickerAction(e, { verticalArrows: true })
      if (!acao) return
      e.preventDefault()
      if (acao === "fullscreen") return telaCheia()
      canal.current?.post({ t: "cmd", cmd: acao })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [telaCheia])

  useEffect(() => {
    const t = setTimeout(() => setChrome(false), 4000)
    const mostrar = () => {
      setChrome(true)
      clearTimeout(t)
    }
    window.addEventListener("mousemove", mostrar, { once: true })
    return () => (clearTimeout(t), window.removeEventListener("mousemove", mostrar))
  }, [chrome])

  const slide = estado ? getSlide(estado.id) : undefined
  const lado = slide && ROTEIRO.indexOf(slide) % 2 ? "direita" : "esquerda"

  return (
    <div data-telao={estado?.claro ? "claro" : undefined} className="grid h-dvh w-dvw place-items-center overflow-hidden bg-black">
      <div className="relative w-full max-w-[calc(100dvh*16/9)]">
        {slide && estado ? (
          <Palco slide={slide} passo={estado.p} lado={lado} preto={estado.preto} />
        ) : (
          <div className="grid aspect-video w-full place-items-center bg-night p-8 text-center text-mist">
            <p>
              Abra o painel do pregador em <strong className="text-parchment">/discipulado</strong>, neste mesmo navegador.
            </p>
          </div>
        )}
      </div>
      {chrome && (
        <div className="fixed right-4 top-4 flex items-center gap-3">
          {!conectado && <span className="rounded-full bg-navy/80 px-3 py-1.5 text-xs text-mist">Esperando o painel…</span>}
          <FullscreenButton className="bg-navy/80 text-parchment" />
        </div>
      )}
    </div>
  )
}
