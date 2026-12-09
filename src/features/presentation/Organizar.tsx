"use client"

import { Check, RotateCcw } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useRef } from "react"
import type { GrupoOrganizar } from "@/content/overview/organizar"
import { Button, buttonVariants } from "@/components/ui/button"
import { salvarOcultos, useOcultosSalvos } from "@/data/local/organizacao"
import { cn } from "@/lib/utils"

const minutos = (s: number) => Math.round(s / 60)
const tempo = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s} s`)

/** Caixa de marcar com o estado "alguns marcados" (o tema com parte dos slides ocultos). */
function Marca({ checked, mixed, onChange, label }: { checked: boolean; mixed?: boolean; onChange: (v: boolean) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!mixed
  }, [mixed])
  return <input ref={ref} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} className="size-5 shrink-0 cursor-pointer accent-[var(--gold)]" />
}

/**
 * Organizar a apresentação (autor, 09/12/2026): toda a história, tema por tema, como uma planilha.
 * Marcado aparece; desmarcado fica oculto nas salas criadas a partir daqui. Nada é apagado.
 */
export function Organizar({ sequenceId, grupos, limite }: { sequenceId: string; grupos: GrupoOrganizar[]; limite: number }) {
  const salvo = useOcultosSalvos(sequenceId)
  const padrao = useMemo(() => grupos.flatMap((g) => g.linhas.filter((l) => l.padraoOculta).map((l) => l.id)), [grupos])
  const ocultos = useMemo(() => new Set(salvo.ocultos ?? padrao), [salvo.ocultos, padrao])
  const todas = grupos.flatMap((g) => g.linhas)
  const visiveis = todas.filter((l) => !ocultos.has(l.id))
  const segundos = visiveis.reduce((n, l) => n + l.segundos, 0)
  const passou = minutos(segundos) > limite

  const marcar = (ids: string[], aparece: boolean) => {
    const next = new Set(ocultos)
    for (const id of ids) {
      if (aparece) next.delete(id)
      else next.add(id)
    }
    // Ao menos um slide continua marcado.
    if (next.size >= todas.length) return
    salvarOcultos(sequenceId, [...next])
  }

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-20 -mx-4 space-y-2 border-b border-border bg-night/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-sm text-parchment" role="status">
            <span className="font-semibold tabular-nums text-gold-bright">{visiveis.length}</span> de <span className="tabular-nums">{todas.length}</span> slides ·{" "}
            <span className={cn("font-semibold tabular-nums", passou ? "text-[#ffb98a]" : "text-sage")}>~{minutos(segundos)} min</span>
            <span className="text-mist"> de {limite}</span>
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => salvarOcultos(sequenceId, undefined)} disabled={!salvo.ocultos} title="Volta aos cortes dos ensaios">
              <RotateCcw /> Padrão
            </Button>
            <Button variant="outline" size="sm" onClick={() => salvarOcultos(sequenceId, [])}>
              Marcar tudo
            </Button>
            <Link href="/presenter" className={buttonVariants({ size: "sm" })}>
              <Check /> Pronto
            </Link>
          </div>
        </div>
        <p className="text-xs text-mist">
          {!salvo.pronto ? "Carregando…" : salvo.ocultos ? "A sua organização, salva neste navegador. Vale para as próximas salas criadas daqui." : "Padrão: os cortes que você pediu nos ensaios. Ao mexer, a sua organização fica salva neste navegador."}
        </p>
      </div>

      {grupos.map((g) => {
        const ids = g.linhas.map((l) => l.id)
        const marcadas = g.linhas.filter((l) => !ocultos.has(l.id))
        const seg = marcadas.reduce((n, l) => n + l.segundos, 0)
        return (
          <section key={g.id} className="overflow-hidden rounded-2xl border border-border bg-ink" aria-label={g.titulo}>
            <header className={cn("flex items-center gap-3 border-b border-border px-4 py-3", marcadas.length === 0 && "opacity-60")}>
              <Marca checked={marcadas.length === g.linhas.length} mixed={marcadas.length > 0 && marcadas.length < g.linhas.length} onChange={(v) => marcar(ids, v)} label={`Tema ${g.titulo}: marcar ou desmarcar tudo`} />
              <h2 className="min-w-0 flex-1 font-display text-xl leading-tight text-parchment">{g.titulo}</h2>
              {g.semana && <span className="shrink-0 rounded-full border border-gold/40 px-2 py-0.5 text-[0.7rem] uppercase tracking-[0.15em] text-gold">Semana {g.semana}</span>}
              <span className="shrink-0 text-xs tabular-nums text-mist">{tempo(seg)}</span>
            </header>
            <ul className="divide-y divide-border/60">
              {g.linhas.map((l) => {
                const aparece = !ocultos.has(l.id)
                return (
                  <li key={l.id}>
                    <label className={cn("flex cursor-pointer items-center gap-3 px-4 py-2 transition-colors hover:bg-navy-2/60", !aparece && "opacity-50")}>
                      <Marca checked={aparece} onChange={(v) => marcar([l.id], v)} label={l.titulo} />
                      <span className={cn("min-w-0 flex-1 text-sm text-parchment", !aparece && "line-through decoration-mist/60")}>{l.titulo}</span>
                      <span className="hidden shrink-0 rounded-md border border-border px-1.5 py-0.5 text-[0.7rem] text-sand sm:inline">{l.tipo}</span>
                      <span className="w-10 shrink-0 text-right text-xs tabular-nums text-mist">{tempo(l.segundos)}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
