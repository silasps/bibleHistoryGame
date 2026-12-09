"use client"

import { useMemo } from "react"
import { getEvidence, sequenceScenes } from "@/content"
import { toProjectorView } from "@/domain/projection"
import { createSession } from "@/domain/session"
import { SlideThumb } from "./NextSlide"

/**
 * Miniatura de um slide como o telão o mostra, sem som e sem efeitos (lista "Organizar",
 * autor 09/12/2026). Monta a história completa, para que os slides ocultos também apareçam.
 */
export default function MiniSlide({ sequenceId, sceneId }: { sequenceId: string; sceneId: string }) {
  const view = useMemo(() => {
    const scenes = sequenceScenes(sequenceId, [])
    const index = scenes.findIndex((s) => s.id === sceneId)
    if (index < 0) return undefined
    const base = createSession({ roomCode: "PREVIA", sequenceId, sceneIds: scenes.map((s) => s.id), now: 0 })
    return toProjectorView({ ...base, status: "running", index }, { scenes }, getEvidence)
  }, [sequenceId, sceneId])
  if (!view) return null
  return <SlideThumb view={view} joinUrl={typeof window === "undefined" ? "" : window.location.origin} />
}
