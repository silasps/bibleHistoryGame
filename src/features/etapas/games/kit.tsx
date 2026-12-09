"use client"

import { AnimatePresence, motion } from "motion/react"
import { createContext, useContext, useEffect, useRef, useState } from "react"
import { artFile } from "@/components/art/art-files"
import { GAME_SECONDS } from "@/content/etapas/jogos"
import { cn } from "@/lib/utils"

export const GAME_MS = GAME_SECONDS * 1000

/** Mantém a função de progresso mais recente sem refazer efeitos. */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  }, [value])
  return ref
}

/**
 * Relógio regressivo do jogo. Para quando `running` fica falso e chama
 * `onEnd` uma vez ao zerar.
 */
export function useCountdown(totalMs: number, running: boolean, onEnd?: () => void) {
  const [left, setLeft] = useState(totalMs)
  const leftRef = useRef(totalMs)
  const end = useLatest(onEnd)
  const semFim = useContext(ContagemSemFim)
  useEffect(() => {
    if (!running) return
    let prev = performance.now()
    const t = setInterval(() => {
      const now = performance.now()
      const next = Math.max(0, leftRef.current - (now - prev))
      prev = now
      leftRef.current = next
      setLeft(next)
      if (next <= 0) {
        clearInterval(t)
        // Ao vivo, o zero não acaba o jogo: segue em "tempo extra" até o apresentador seguir.
        if (!semFim) end.current?.()
      }
    }, 100)
    return () => clearInterval(t)
  }, [running, end, semFim])
  const reset = (ms = totalMs) => {
    leftRef.current = ms
    setLeft(ms)
  }
  return { left, leftRef, reset }
}

/**
 * Ao vivo (autor, 09/12/2026): "pode fazer a contagem sem parar o jogo, porque pode ser que eu
 * ganhe mais tempo". A contagem chega a zero e o jogo continua, em tempo extra; quem acaba é o
 * apresentador (pódio ou Próxima). No modo solo, sem apresentador, o zero ainda acaba o jogo.
 */
export const ContagemSemFim = createContext(false)

/** Segundos de tempo extra desde que `ativo` ficou verdadeiro. */
function useTempoExtra(ativo: boolean) {
  const [s, setS] = useState(0)
  useEffect(() => {
    if (!ativo) return
    const inicio = performance.now()
    const t = setInterval(() => setS(Math.floor((performance.now() - inicio) / 1000)), 250)
    return () => {
      clearInterval(t)
      setS(0)
    }
  }, [ativo])
  return s
}

/** Barra do topo: tempo que sobra, pontos e um rótulo curto (ex.: "Pares 3/7"). */
export function GameHud({ left, total, score, label, className }: { left: number; total: number; score: number; label?: string; className?: string }) {
  const semFim = useContext(ContagemSemFim)
  const extra = useTempoExtra(semFim && left <= 0)
  const share = Math.max(0, Math.min(1, left / total))
  const low = left < Math.min(10_000, total / 3)
  return (
    <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-20 space-y-1 bg-gradient-to-b from-black/70 to-transparent px-3 pb-4 pt-2", className)}>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Tempo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
        <div className={cn("h-full rounded-full transition-[width] duration-100", low ? "bg-[#ff8576]" : "bg-gold-bright")} style={{ width: `${share * 100}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 text-sm font-semibold text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">
        <span className="tabular-nums">{semFim && left <= 0 ? `tempo extra +${extra}s` : `${Math.ceil(left / 1000)}s`}</span>
        {label && <span className="min-w-0 truncate text-center text-xs font-normal text-sand">{label}</span>}
        <span className="tabular-nums text-gold-bright">{score} pts</span>
      </div>
    </div>
  )
}

/** Faixa de instrução logo abaixo da barra. */
export function StepHint({ children }: { children: React.ReactNode }) {
  return <p className="pointer-events-none absolute inset-x-0 top-12 z-10 px-4 text-center text-sm leading-snug text-parchment [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]">{children}</p>
}

export interface PopItem {
  key: number
  x: number
  y: number
  text: string
  good: boolean
}

/** "+100" / "✕" que sobem e somem onde o dedo tocou. */
export function Pops({ items }: { items: PopItem[] }) {
  return (
    <AnimatePresence>
      {items.map((p) => (
        <motion.span
          key={p.key}
          className={cn("pointer-events-none absolute z-20 -translate-x-1/2 font-display text-2xl font-bold [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]", p.good ? "text-gold-bright" : "text-[#ff8576]")}
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -40 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          {p.text}
        </motion.span>
      ))}
    </AnimatePresence>
  )
}

/** Lista de pops com limpeza automática. */
export function usePops() {
  const [pops, setPops] = useState<PopItem[]>([])
  const next = useRef(0)
  const add = (x: number, y: number, text: string, good = true) => {
    const key = next.current++
    setPops((p) => [...p.slice(-6), { key, x, y, text, good }])
    setTimeout(() => setPops((p) => p.filter((i) => i.key !== key)), 950)
  }
  return { pops, add }
}

/** Gerador pseudoaleatório com semente (posições que não mudam a cada render). */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

/** Imagem do autor em public/art/objetos/<nome>; sem ela, cada jogo usa o próprio desenho. */
export const objectFile = (name: string) => artFile("objetos", name)

/** Dentro de um <svg>: a imagem do autor ocupa a caixa do desenho (x, y, largura, altura). Sem imagem, null. */
export function svgObject(name: string, x: number, y: number, w: number, h: number) {
  const file = artFile("objetos", name)
  return file ? <image href={file} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" /> : null
}
