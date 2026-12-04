"use client"

import { BookOpenText, Footprints, ListChecks } from "lucide-react"
import { useState } from "react"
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
}: {
  scene: Scene
  step: number
  onStep: () => void
  notes: NotesApi
  nextView: ProjectorView | null
  nextTitle?: string
  joinUrl: string
}) {
  const [noteOpen, setNoteOpen] = useState(false)
  const [deepOpen, setDeepOpen] = useState(false)
  const steps = scene.steps?.length ?? 0
  const topics = topicosDaCena(scene).linhas.length > 0
  const deep = hasDeepDive(scene)
  const note = !!notes.notes[scene.id]?.trim()
  return (
    <div className="flex flex-col gap-3 border-t border-border bg-ink p-3 sm:flex-row sm:items-start">
      <div className="flex flex-1 flex-wrap items-center gap-2" role="toolbar" aria-label="Acesso rápido desta cena">
        {steps > 0 && (
          <button type="button" className={dock} disabled={step >= steps} onClick={onStep} title="Revela a próxima linha no telão (atalho: D)">
            <Footprints aria-hidden /> {scene.overview ? "Aprofundar" : "Próximo"} <span className="tabular-nums text-mist">{step}/{steps}</span>
          </button>
        )}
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
        {steps === 0 && !topics && !deep && !note && <p className="text-sm text-mist">Nada extra nesta cena.</p>}
      </div>
      {nextView && nextTitle && (
        <div className="w-full sm:w-[26%] sm:max-w-xs">
          <NextSlide view={nextView} joinUrl={joinUrl} title={nextTitle} docked />
        </div>
      )}
    </div>
  )
}
