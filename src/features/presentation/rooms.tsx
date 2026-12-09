"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { deleteLiveRoom } from "@/app/actions/live"
import { FullscreenButton } from "@/components/app/FullscreenButton"
import { useFullscreen } from "@/components/app/useFullscreen"
import { DemoBadge } from "@/components/story/DemoBadge"
import { SilentSound } from "@/fx/useSound"
import { useLocalAudience, useLocalProjector } from "@/data/local/clients"
import { useLocalHost } from "@/data/local/host"
import { lerOcultos } from "@/data/local/organizacao"
import { joinUrlFor, siteOrigin, type ProjectorRoomApi, type RoomMode } from "@/data/ports"
import { useLiveAudience, useLiveHost, useLiveProjector } from "@/data/supabase/client"
import { AudienceScreen } from "./AudienceScreen"
import { PresenterConsole } from "./PresenterConsole"
import { clickerAction } from "./clicker"
import { ProjectorStage } from "./ProjectorStage"

// Liga cada superfície ao transporte certo. Os componentes de tela não
// sabem se a sala é local ou ao vivo.

const projectorUrl = (code: string, mode: RoomMode) => `/projector/${code}${mode === "demo" ? "?modo=demo" : ""}`

export function DemoPresenter({ code, sequenceId, rehearsal, remote = false }: { code: string; sequenceId: string; rehearsal: boolean; remote?: boolean }) {
  // A organização salva neste navegador (o que ficou desmarcado em "Organizar") vale para a sala nova.
  const room = useLocalHost(code, { sequenceId, rehearsal, ocultos: lerOcultos(sequenceId) })
  return <PresenterConsole room={room} code={code} joinUrl={joinUrlFor(code, "demo", siteOrigin())} projectorUrl={projectorUrl(code, "demo")} remote={remote} />
}

export function LivePresenter({ code, remote = false, expired = false }: { code: string; remote?: boolean; expired?: boolean }) {
  const room = useLiveHost(code)
  const router = useRouter()
  if (room.error && !room.state) {
    // Controle no celular sem o convite (ou com um convite vencido): explica como entrar.
    if (remote) return <RemoteAccessHelp expired={expired} />
    return <p className="p-8 text-rose">{room.error}</p>
  }
  return (
    <PresenterConsole
      room={room}
      code={code}
      joinUrl={joinUrlFor(code, "live", siteOrigin())}
      projectorUrl={projectorUrl(code, "live")}
      remote={remote}
      onDelete={async () => {
        await deleteLiveRoom(code)
        router.push("/presenter")
      }}
    />
  )
}

function RemoteAccessHelp({ expired }: { expired: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6 text-center">
      <h1 className="font-display text-2xl text-parchment">Controle no celular</h1>
      <p className="text-mist">
        {expired ? "Este QR já venceu." : "Este celular ainda não está ligado à sua apresentação."} No computador, toque em <span className="text-parchment">Controle no celular</span> e leia o QR com a câmera.
      </p>
      <p className="text-sm text-mist">O QR vale por 10 minutos. Depois de entrar, o celular fica ligado durante o dia todo.</p>
    </div>
  )
}

function ProjectorScreen({ room, mode }: { room: ProjectorRoomApi & { error?: string | null }; mode: RoomMode }) {
  const [chrome, setChrome] = useState(true)
  const { toggle: toggleFullscreen } = useFullscreen()
  const [notice, setNotice] = useState<string | null>(null)

  // Passador de slides com o foco nesta janela: avançar, voltar, tela preta (pausa) e tela cheia.
  const { view, control } = room
  useEffect(() => {
    const onKey = async (e: KeyboardEvent) => {
      const action = clickerAction(e, { verticalArrows: true })
      if (!action) return
      e.preventDefault()
      if (action === "fullscreen") return toggleFullscreen()
      if (view?.status !== "running") return
      const err = await control(action === "blank" ? (view.paused ? "resume" : "pause") : action)
      if (err) {
        setNotice("Este telão não controla a apresentação: use o painel do apresentador.")
        setTimeout(() => setNotice(null), 4000)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [view, control, toggleFullscreen])
  useEffect(() => {
    const t = setTimeout(() => setChrome(false), 4000)
    const show = () => {
      setChrome(true)
      clearTimeout(t)
    }
    window.addEventListener("mousemove", show, { once: true })
    return () => (clearTimeout(t), window.removeEventListener("mousemove", show))
  }, [chrome])
  return (
    <div className="grid h-dvh w-dvw place-items-center overflow-hidden bg-black">
      <div className="relative aspect-video max-h-dvh w-full max-w-[calc(100dvh*16/9)]">
        {/* O som (trilha e efeitos) toca no painel do apresentador, onde fica o controle. */}
        <SilentSound.Provider value>
          <ProjectorStage view={room.view} joinUrl={room.joinUrl} />
        </SilentSound.Provider>
        {mode === "demo" && <DemoBadge className="absolute bottom-3 right-3 opacity-80" />}
        {room.error && !room.view && <p className="absolute inset-x-0 bottom-6 text-center text-rose">{room.error}</p>}
      </div>
      {notice && <p className="fixed inset-x-0 bottom-6 mx-auto w-fit rounded-full bg-navy/90 px-4 py-2 text-sm text-parchment" role="status">{notice}</p>}
      {chrome && (
        <div className="fixed right-4 top-4 flex gap-2">
          <FullscreenButton className="bg-navy/80 text-parchment" />
        </div>
      )}
    </div>
  )
}

export function DemoProjector({ code }: { code: string }) {
  return <ProjectorScreen room={useLocalProjector(code)} mode="demo" />
}

export function LiveProjector({ code }: { code: string }) {
  return <ProjectorScreen room={useLiveProjector(code)} mode="live" />
}

export function DemoAudience({ code }: { code: string }) {
  return <AudienceScreen room={useLocalAudience(code)} mode="demo" code={code} />
}

export function LiveAudience({ code }: { code: string }) {
  return <AudienceScreen room={useLiveAudience(code)} mode="live" code={code} />
}
