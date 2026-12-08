"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useSyncExternalStore } from "react"
import { usePreferences } from "@/stores/preferences-store"
import { soundEngine, type EngineState, type Mood, type Stinger } from "./sound"

export function useSoundState(): EngineState {
  return useSyncExternalStore(soundEngine.subscribe, soundEngine.getState, () => "off")
}

/** Prévias (ex.: telão em miniatura no painel) não tocam efeitos. */
export const SilentSound = createContext(false)

/** Toca efeitos só se o som estiver ligado e o motor pronto. */
export function useStinger() {
  const sound = usePreferences((s) => s.sound)
  const silent = useContext(SilentSound)
  return useCallback(
    (kind: Stinger, level?: number) => {
      if (sound && !silent) soundEngine.stinger(kind, level)
    },
    [sound, silent],
  )
}

/**
 * No celular do público, o som de uma ação (ex.: as trombetas de Jericó) toca no
 * aparelho de quem tocou, mesmo com a trilha desligada: o público nunca liga o som.
 */
export const ActionSound = createContext(false)

/**
 * Som gravado de uma ação do jogador, tocado pelo elemento de áudio do navegador
 * (no iPhone, toca mesmo com a chave do silencioso). Fora do celular do público,
 * segue a preferência de som.
 */
export function useActionSound(src: string) {
  const sound = usePreferences((s) => s.sound)
  const volume = usePreferences((s) => s.volume)
  const silent = useContext(SilentSound)
  const always = useContext(ActionSound)
  const on = !silent && (sound || always)
  const audio = useRef<HTMLAudioElement | null>(null)
  useEffect(() => {
    if (!on) return
    const a = new Audio(src)
    a.preload = "auto"
    a.load()
    audio.current = a
    return () => {
      a.pause()
      audio.current = null
    }
  }, [src, on])
  return useCallback(() => {
    const a = audio.current
    if (!on || !a) return
    a.volume = always ? 1 : volume
    a.currentTime = 0
    void a.play().catch(() => {})
  }, [on, always, volume])
}

/** Define o clima musical enquanto o componente estiver montado. */
export function useMood(mood: Mood | null) {
  const sound = usePreferences((s) => s.sound)
  const silent = useContext(SilentSound)
  const state = useSoundState()
  useEffect(() => {
    if (!sound || silent || state !== "ready") return
    soundEngine.setMood(mood)
  }, [mood, sound, silent, state])
}

/**
 * Liga o motor quando a preferência está ativa: o navegador só permite
 * iniciar áudio depois de um gesto, então espera o primeiro toque ou tecla.
 */
export function SoundBootstrap() {
  const sound = usePreferences((s) => s.sound)
  const volume = usePreferences((s) => s.volume)
  const state = useSoundState()

  useEffect(() => {
    if (!sound || state === "ready") return
    const kick = () => void soundEngine.start()
    window.addEventListener("pointerdown", kick, { once: true })
    window.addEventListener("keydown", kick, { once: true })
    return () => {
      window.removeEventListener("pointerdown", kick)
      window.removeEventListener("keydown", kick)
    }
  }, [sound, state])

  useEffect(() => {
    soundEngine.setMuted(!sound)
    if (!sound) soundEngine.setMood(null)
  }, [sound])

  useEffect(() => soundEngine.setVolume(volume), [volume])
  return null
}
