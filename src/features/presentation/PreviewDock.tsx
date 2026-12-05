"use client"

import { BookOpenText, ChevronLeft, ChevronRight, ListChecks, ScrollText } from "lucide-react"
import { useState } from "react"
import { fetchConnectionSynthesis } from "@/app/actions/synthesis"
import { buttonVariants } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { topicosDaCena } from "@/content/overview/topicos"
import type { Scene } from "@/content/schema"
import type { ProjectorView } from "@/domain/projection"
import { cn } from "@/lib/utils"
import { DeepDive, hasDeepDive } from "./DeepDive"
import { NextSlide } from "./NextSlide"
import { NoteButton, type NotesApi } from "./PresenterNotes"
import { PresenterTopics } from "./PresenterTopics"

const dock = cn(buttonVariants({ variant: "outline", size: "default" }), "h-10 gap-1.5 px-3")

/**
 * Faixa logo abaixo da prévia do telão (pedido do autor, 03/12/2026): acesso
 * rápido sem rolar a página. Cada ícone só aparece quando a cena tem aquilo
 * (Aprofundar, Tópicos para falar, Aprofundar mais, a sua nota). À direita,
 * o próximo slide, sem cobrir a prévia. As mesmas informações continuam
 * mais abaixo no painel.
 */
export function PreviewDock({
  scene,
  step,
  onStep,
  notes,
  nextView,
  nextTitle,
  joinUrl,
  actions,
  verseReminder,
}: {
  scene: Scene
  step: number
  /** +1 avança uma linha do Aprofundar; −1 volta. */
  onStep: (delta: 1 | -1) => void
  notes: NotesApi
  nextView: ProjectorView | null
  nextTitle?: string
  joinUrl: string
  /** Ações da fase da cena (Liberar pista, Quebrar selo, Jogar agora, Mostrar pódio). */
  actions?: React.ReactNode
  /** Lembrete do versículo (palavra por palavra), nas cenas de versículo. */
  verseReminder?: React.ReactNode
}) {
  const [noteOpen, setNoteOpen] = useState(false)
  const [deepOpen, setDeepOpen] = useState(false)
  const steps = scene.steps?.length ?? 0
  const topics = topicosDaCena(scene).linhas.length > 0
  const deep = hasDeepDive(scene)
  const note = !!notes.notes[scene.id]?.trim()
  // O PRD da semana: só no slide da pista, onde o texto aparece no telão (autor, 04/12/2026).
  const prdId = scene.releases
  const empty = steps === 0 && !topics && !deep && !note && !prdId && !actions && !verseReminder
  return (
    <div className="flex flex-col gap-3 border-t border-border bg-ink p-3 sm:flex-row sm:items-start">
      <div className="flex flex-1 flex-wrap items-center gap-2" role="toolbar" aria-label="Acesso rápido desta cena">
        {actions}
        {steps > 0 && (
          <span className="inline-flex items-center gap-1" role="group" aria-label="Aprofundar">
            <button type="button" className={cn(dock, "px-2")} disabled={step === 0} onClick={() => onStep(-1)} aria-label="Voltar uma linha do Aprofundar">
              <ChevronLeft aria-hidden />
            </button>
            <button type="button" className={dock} disabled={step >= steps} onClick={() => onStep(1)} title="Revela a próxima linha no telão (atalho: D)">
              {scene.overview ? "Aprofundar" : "Próximo"} <span className="tabular-nums text-mist">{step}/{steps}</span> <ChevronRight aria-hidden />
            </button>
          </span>
        )}
        {verseReminder}
        {topics && (
          <Popover>
            <PopoverTrigger className={dock} aria-label="Ver os tópicos para falar">
              <ListChecks aria-hidden /> Tópicos
            </PopoverTrigger>
            <PopoverContent align="start" className="max-h-[70vh] w-[min(36rem,92vw)] overflow-y-auto border border-gold/30 bg-ink p-0">
              <PresenterTopics scene={scene} />
            </PopoverContent>
          </Popover>
        )}
        {deep && (
          <Popover open={deepOpen} onOpenChange={setDeepOpen}>
            <PopoverTrigger className={dock} aria-label="Ver o Aprofundar mais">
              <BookOpenText aria-hidden /> Aprofundar mais
            </PopoverTrigger>
            <PopoverContent align="start" className="max-h-[70vh] w-[min(44rem,94vw)] overflow-y-auto border border-gold/40 bg-ink p-0">
              <DeepDive scene={scene} onClose={() => setDeepOpen(false)} />
            </PopoverContent>
          </Popover>
        )}
        {note && <NoteButton notes={notes} sceneId={scene.id} sceneTitle={scene.title} open={noteOpen} onOpenChange={setNoteOpen} compact />}
        {prdId && <PrdReminder key={prdId} evidenceId={prdId} />}
        {empty && <p className="text-sm text-mist">Nada extra nesta cena.</p>}
      </div>
      {nextView && nextTitle && (
        <div className="w-full sm:w-[26%] sm:max-w-xs">
          <NextSlide view={nextView} joinUrl={joinUrl} title={nextTitle} docked />
        </div>
      )}
    </div>
  )
}

/**
 * Lembrete do PRD na pista (decisão do autor, 03–04/12/2026): no painel, o
 * texto não fica na prévia; um toque no ícone "PRD" já mostra o texto (para
 * quando precisar de ajuda). No telão, ele aparece quando o selo abre.
 */
function PrdReminder({ evidenceId }: { evidenceId: string }) {
  const [blocks, setBlocks] = useState<string[] | null>(null)
  const abrir = (open: boolean) => {
    if (!open) return
    fetchConnectionSynthesis(evidenceId)
      .catch(() => ({ ok: false as const }))
      .then((res) => setBlocks(res.ok ? res.synthesis.blocks.filter((b) => b.kind === "resumo_autor").map((b) => b.text) : []))
  }
  return (
    <Popover onOpenChange={abrir}>
      <PopoverTrigger className={dock} aria-label="Lembrete do PRD (só você vê)">
        <ScrollText aria-hidden /> PRD
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-[70vh] w-[min(36rem,92vw)] gap-3 overflow-y-auto border border-gold/40 bg-ink p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Lembrete do PRD · só você vê</p>
        {blocks === null ? (
          <p className="text-sm text-mist">Carregando…</p>
        ) : blocks.length ? (
          blocks.map((t) => (
            <p key={t} className="text-base leading-relaxed text-parchment/95">
              {t}
            </p>
          ))
        ) : (
          <p className="text-sm text-mist">Esta semana ainda não tem o texto do PRD.</p>
        )}
      </PopoverContent>
    </Popover>
  )
}
