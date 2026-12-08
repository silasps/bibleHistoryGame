"use client"

import { useEffect, useState } from "react"
import { getSceneEntry } from "@/content"
import { etapaBudgetSeconds, getEtapa } from "@/content/etapas"
import { getWeek } from "@/content/overview"
import { semanaDaCena } from "@/content/overview/sequence"
import type { Scene } from "@/content/schema"
import type { SessionState } from "@/domain/session"
import { formatDuration, timingReport } from "@/domain/timing"
import { cn } from "@/lib/utils"

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [active])
  return now
}

const groupOf = (scene: Scene) => {
  const etapa = scene.overview?.etapa
  // Rodada 7: a apresentação vai por temas; o bloco de tempo é a semana da escola.
  const semana = semanaDaCena(scene.id)
  if (semana) return { key: `semana-${semana}`, label: `Semana ${semana} · ${getWeek(semana)?.title ?? ""}` }
  if (scene.overview)
    return etapa
      ? { key: `etapa-${etapa}`, label: `Etapa ${etapa} · ${getEtapa(etapa)?.title} (ref. ${formatDuration(etapaBudgetSeconds(etapa) * 1000)})` }
      : { key: "abertura-conclusao", label: "Abertura e conclusão" }
  const ep = getSceneEntry(scene.id)?.episode
  return { key: ep?.id ?? "?", label: ep?.title ?? "?" }
}

/**
 * Onde estou dentro da semana (Rodada 7; antes, da etapa: pedido do autor, 07/12/2026): as cenas seguidas do
 * mesmo bloco da cena atual, a posição nele e quanto tempo ainda resta, pela soma
 * das estimativas das cenas do bloco menos o tempo já gasto nelas.
 */
export function etapaProgress(scenes: Scene[], index: number, perScene: Record<string, number>) {
  const current = scenes[index]
  if (!current) return undefined
  const key = (s: Scene) => groupOf(s).key
  const k = key(current)
  let a = index
  let b = index
  while (a > 0 && key(scenes[a - 1]) === k) a--
  while (b < scenes.length - 1 && key(scenes[b + 1]) === k) b++
  const block = scenes.slice(a, b + 1)
  const etapa = current.overview?.etapa
  const semana = semanaDaCena(current.id)
  const label = semana ? `Semana ${semana} · ${getWeek(semana)?.title ?? ""}` : etapa ? `Etapa ${etapa} · ${getEtapa(etapa)?.title ?? ""}` : a === 0 ? "Abertura" : "Fechamento"
  const estimatedMs = block.reduce((t, s) => t + s.estimatedSeconds * 1000, 0)
  const spentMs = block.reduce((t, s) => t + (perScene[s.id] ?? 0), 0)
  const segments = block.map((s, i) => {
    const at = a + i
    const fill = at < index ? 1 : at > index ? 0 : Math.min(1, (perScene[s.id] ?? 0) / Math.max(1, s.estimatedSeconds * 1000))
    return { id: s.id, weight: Math.max(1, s.estimatedSeconds), fill, current: at === index }
  })
  return { label, position: index - a + 1, count: block.length, estimatedMs, remainingMs: estimatedMs - spentMs, segments }
}

/** A barra da etapa: um pedaço por cena (do tamanho do tempo dela), cheio até a cena atual. */
function EtapaBar({ state, scenes, perScene }: { state: SessionState; scenes: Scene[]; perScene: Record<string, number> }) {
  const p = etapaProgress(scenes, state.index, perScene)
  if (!p || state.status === "lobby") return null
  const late = p.remainingMs < 0
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs tabular-nums" aria-label={`${p.label}: cena ${p.position} de ${p.count}`}>
      <span className="truncate text-parchment/90">{p.label}</span>
      <span className="shrink-0 font-mono text-mist">
        {p.position}/{p.count}
      </span>
      <div className="flex h-2 min-w-24 flex-1 gap-px overflow-hidden rounded-full bg-navy-3 sm:w-48 sm:flex-none" aria-hidden>
        {p.segments.map((s) => (
          <div key={s.id} className="relative h-full bg-navy-2" style={{ flexGrow: s.weight, flexBasis: 0 }}>
            <div className={cn("absolute inset-y-0 left-0", s.current ? (late ? "bg-ember" : "bg-gold-bright") : "bg-gold/70")} style={{ width: `${s.fill * 100}%` }} />
          </div>
        ))}
      </div>
      <span className={cn("shrink-0 font-mono", late ? "text-ember" : "text-gold-bright")} title="Tempo que ainda resta nesta etapa, pela estimativa">
        {late ? `${formatDuration(-p.remainingMs)} além` : `restam ${formatDuration(p.remainingMs)}`}
      </span>
    </div>
  )
}

/** Cronômetro de ensaio/apresentação: total, cena atual e real × estimado por episódio. */
export function RehearsalTimer({ state, scenes, compact = false }: { state: SessionState; scenes: Scene[]; compact?: boolean }) {
  const now = useNow(state.status === "running")
  const report = timingReport(state, scenes, groupOf, now)
  const current = scenes[state.index]
  const over = current && report.currentSceneMs > current.estimatedSeconds * 1000

  if (compact) {
    return (
      <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center gap-4 font-mono text-sm tabular-nums" aria-label="Cronômetro">
        <span title="Tempo total">
          <span className="text-mist">Total </span>
          <span className="text-parchment">{formatDuration(report.totalMs)}</span>
          <span className="text-mist"> / {formatDuration(report.estimatedTotalMs)}</span>
        </span>
        <span title="Cena atual" className={over ? "text-ember" : "text-gold-bright"}>
          Cena {formatDuration(report.currentSceneMs)}
          {current && <span className="text-mist"> / {formatDuration(current.estimatedSeconds * 1000)}</span>}
        </span>
      </div>
      <EtapaBar state={state} scenes={scenes} perScene={report.perScene} />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-xs uppercase tracking-[0.3em] text-mist">Tempo por bloco</h3>
      <ul className="space-y-2">
        {report.groups.map((g) => {
          const pct = Math.min(100, (g.actualMs / Math.max(1, g.estimatedMs)) * 100)
          const late = g.actualMs > g.estimatedMs
          return (
            <li key={g.key} className="space-y-1">
              <div className="flex justify-between gap-2 text-xs">
                <span className="truncate text-parchment/90">{g.label}</span>
                <span className={cn("font-mono tabular-nums", late ? "text-ember" : "text-mist")}>
                  {formatDuration(g.actualMs)} / {formatDuration(g.estimatedMs)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-navy-3">
                <div className={cn("h-full rounded-full", late ? "bg-ember" : "bg-gold")} style={{ width: `${pct}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
