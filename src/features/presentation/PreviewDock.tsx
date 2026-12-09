"use client"

import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  Lightbulb,
  ListChecks,
  ListOrdered,
  Pause,
  PictureInPicture2,
  Play,
  Quote,
  ScrollText,
  Sparkle,
  Sparkles,
} from "lucide-react"
import { useState } from "react"
import { fetchConnectionSynthesis } from "@/app/actions/synthesis"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { topicosDaCena } from "@/content/overview/topicos"
import type { Scene } from "@/content/schema"
import type { MomentKind } from "@/domain/session"
import { cn } from "@/lib/utils"
import { DeepDive, hasDeepDive } from "./DeepDive"
import { NoteButton, type NotesApi } from "./PresenterNotes"
import { PresenterTopics } from "./PresenterTopics"
import { tituloNoPainel } from "./TemaPanorama"

/**
 * Ícone da barra: apagado quando a cena não tem aquilo; dourado com um ponto
 * quando tem (montagem do autor no Stitch, 05/12/2026).
 */
const TOOL =
  "relative inline-flex size-9 shrink-0 items-center justify-center rounded-md border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold/60 disabled:cursor-not-allowed disabled:opacity-35 sm:size-10 [&_svg]:size-[18px]"
const ON = "border-gold/55 bg-gold/10 text-gold-bright hover:bg-gold/20"
const OFF = "border-border bg-night/60 text-mist hover:bg-navy-2 hover:text-parchment"
export const toolClass = (on: boolean) => cn(TOOL, on ? ON : OFF)

export function ToolDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-ink bg-gold-bright", className)} />
}

/** Ícone com conteúdo num quadro (Tópicos, Aprofundar mais, Versículo, PRD…). */
function ToolPopover({
  icon,
  label,
  title,
  on,
  disabled = false,
  open,
  onOpenChange,
  wide = false,
  keepFocus = false,
  className,
  children,
}: {
  icon: React.ReactNode
  label: string
  title: string
  on: boolean
  disabled?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  wide?: boolean
  /** Não leva o foco para dentro do quadro (a lista de cenas abre já rolada até a cena atual). */
  keepFocus?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger className={cn(toolClass(on), className)} aria-label={label} title={title} disabled={disabled}>
        {icon}
        {on && <ToolDot />}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        initialFocus={keepFocus ? false : undefined}
        className={cn("max-h-[min(70vh,calc(var(--available-height)-0.5rem))] overflow-y-auto border border-gold/40 bg-ink p-0", wide ? "w-[min(44rem,94vw)]" : "w-[min(36rem,92vw)]")}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

const SHORTCUTS: [string, string][] = [
  ["Avança", "→ , espaço ou Page Down"],
  ["Volta", "← ou Page Up"],
  ["Aprofundar (linha no telão)", "D"],
  ["Aprofundar mais (só você)", "A"],
  ["Pausa", "P ou B"],
  ["Tela cheia", "F"],
  ["Votação ou versículo", "V (Shift+V: tudo)"],
  ["Revela o resultado", "R"],
  ["Libera a pista (de novo: quebra o selo)", "L"],
  ["Jogar agora", "J"],
]

interface Props {
  scene: Scene
  index: number
  total: number
  /** Rodada 7: "Tema 4 de 33 · tópico 3 de 4" no lugar de "Cena N de M". */
  counter?: string
  nextTitle?: string
  step: number
  /** +1 avança uma linha do Aprofundar; −1 volta. */
  onStep: (delta: 1 | -1) => void
  paused: boolean
  onPause: () => void
  onPrev: () => void
  onNext: () => void
  /** Controle no celular: Voltar e Próxima ficam no rodapé (aqui, só os ícones). */
  remote?: boolean
  notes: NotesApi
  /** Ações da fase da cena (Jogar agora, pódio, votação, pista, selo…). */
  actions?: React.ReactNode
  /** Lembrete do versículo (palavra por palavra), nas cenas de versículo. */
  verse?: React.ReactNode
  deepOpen: boolean
  onDeepOpen: (open: boolean) => void
  moment: MomentKind | null
  onMoment: (kind: MomentKind | null) => void
  /** A lista de cenas (pular para outra cena); `done` fecha o quadro. */
  sceneList: (done: () => void) => React.ReactNode
  /** Ícone de conexão/votação/pausa da cena, ao lado do número. */
  cue?: React.ReactNode
  pipOpen: boolean
  onPip: (open: boolean) => void
}

/**
 * Barra dentro da prévia do telão (montagem do autor, 05/12/2026), no estilo
 * dos players de vídeo: Voltar, Pausa e Próxima à esquerda; à direita, os
 * ícones do que dá para fazer nesta cena (dourados quando a cena tem aquilo).
 * Embaixo, só quando existem, as ações da cena. O resto do painel continua
 * mais abaixo.
 */
export function PreviewDock(p: Props) {
  const { scene, notes } = p
  const [noteOpen, setNoteOpen] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const steps = scene.steps?.length ?? 0
  const topics = topicosDaCena(scene).linhas.length > 0
  const deep = hasDeepDive(scene)
  // O PRD da semana: só no slide da pista, onde o texto aparece no telão (autor, 04/12/2026).
  const prdId = scene.releases
  const pct = ((p.index + 1) / Math.max(1, p.total)) * 100
  return (
    <div className="border-t border-border bg-ink">
      <div className="h-1 bg-navy-3" aria-hidden>
        <div className="h-full bg-gold transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
        {/*
          No celular (montagem mobile do autor): o nome da cena à esquerda e os botões à direita;
          os ícones descem para uma linha própria, espalhados. No controle pelo celular, Voltar
          e Próxima ficam grandes no rodapé, e aqui fica só a pausa.
        */}
        <div className="order-2 flex items-center gap-1.5 sm:order-none" role="group" aria-label="Voltar, pausar e avançar">
          {!p.remote && (
            <button type="button" className={toolClass(false)} onClick={p.onPrev} disabled={p.index === 0} aria-label="Cena anterior" title="Anterior (←)">
              <ChevronLeft />
            </button>
          )}
          <button
            type="button"
            className={cn(toolClass(p.paused), p.paused && "animate-pulse")}
            onClick={p.onPause}
            aria-label={p.paused ? "Retomar" : "Pausar"}
            title={p.paused ? "Retomar (P)" : "Pausar (P)"}
          >
            {p.paused ? <Play /> : <Pause />}
          </button>
          {!p.remote && (
            <Button className="h-9 gap-1 px-4 text-base sm:h-10" onClick={p.onNext} disabled={!p.nextTitle} title="Próxima cena (→)">
              Próxima <ChevronRight className="size-5" />
            </Button>
          )}
        </div>
        {/* Sem espaço, os ícones descem para a linha de baixo e o nome da cena fica inteiro. */}
        <div className="order-1 min-w-0 flex-1 basis-24 sm:order-none sm:basis-32 sm:border-l sm:border-border sm:pl-3">
          <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">
            {p.counter ?? `Cena ${p.index + 1} de ${p.total}`}
            {p.cue}
          </p>
          {/* O título da cena atual é o título principal do painel. */}
          <h1 className="truncate text-sm font-normal text-parchment">{tituloNoPainel(scene)}</h1>
          {p.nextTitle && <p className="truncate text-xs text-mist">A seguir: {p.nextTitle}</p>}
        </div>
        <div
          className="order-3 flex basis-full items-center justify-between gap-1 border-t border-border/60 pt-2 sm:order-none sm:basis-auto sm:flex-wrap sm:justify-start sm:gap-1.5 sm:border-0 sm:pt-0"
          role="toolbar"
          aria-label="Ferramentas do apresentador"
        >
          <ToolPopover icon={<ListChecks />} label="Tópicos para falar" title={topics ? "Tópicos para falar" : "Sem tópicos nesta cena"} on={topics} disabled={!topics}>
            <PresenterTopics scene={scene} />
          </ToolPopover>
          <ToolPopover
            icon={<BookOpenText />}
            label="Aprofundar mais"
            title={deep ? "Aprofundar mais · só você (A)" : "Sem material de aprofundamento nesta cena"}
            on={deep}
            disabled={!deep}
            open={deep && p.deepOpen}
            onOpenChange={p.onDeepOpen}
            wide
          >
            <DeepDive scene={scene} onClose={() => p.onDeepOpen(false)} />
          </ToolPopover>
          <ToolPopover icon={<Quote />} label="Lembrete do versículo (texto oculto)" title={p.verse ? "Lembrete do versículo · só você" : "Só nos slides de versículo"} on={!!p.verse} disabled={!p.verse}>
            <div className="space-y-3 p-4">{p.verse}</div>
          </ToolPopover>
          {prdId ? (
            <PrdReminder key={prdId} evidenceId={prdId} />
          ) : (
            <button type="button" className={toolClass(false)} disabled aria-label="Lembrete do PRD" title="O PRD fica no slide da pista">
              <ScrollText />
            </button>
          )}
          <NoteButton notes={notes} sceneId={scene.id} sceneTitle={scene.title} open={noteOpen} onOpenChange={setNoteOpen} icon />
          <Moments moment={p.moment} onMoment={p.onMoment} />
          <ToolPopover icon={<ListOrdered />} label="Lista de cenas" title="Lista de cenas" on={false} open={listOpen} onOpenChange={setListOpen} keepFocus>
            {listOpen && p.sceneList(() => setListOpen(false))}
          </ToolPopover>
          {!p.remote && (
            <ToolPopover icon={<Keyboard />} label="Atalhos de teclado" title="Atalhos de teclado" on={false} className="max-sm:hidden">
              <div className="space-y-2 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-gold">Atalhos</p>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {SHORTCUTS.map(([what, keys]) => (
                    <li key={what} className="flex items-center justify-between gap-3 rounded-md border border-border bg-night/50 px-2.5 py-1.5 text-sm">
                      <span className="text-parchment/90">{what}</span>
                      <span className="shrink-0 font-mono text-xs text-gold-bright">{keys}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-mist">O passador de slides funciona aqui e na janela do telão.</p>
              </div>
            </ToolPopover>
          )}
          <button
            type="button"
            className={toolClass(p.pipOpen)}
            onClick={() => p.onPip(!p.pipOpen)}
            aria-pressed={p.pipOpen}
            aria-label={p.pipOpen ? "Esconder o próximo slide" : "Mostrar o próximo slide"}
            title={p.pipOpen ? "Esconder o próximo slide" : "Mostrar o próximo slide"}
          >
            <PictureInPicture2 />
          </button>
        </div>
      </div>
      {(steps > 0 || p.actions) && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 px-3 py-2" role="toolbar" aria-label="Ações deste slide">
          {steps > 0 && (
            <span className="inline-flex items-center gap-1" role="group" aria-label="Aprofundar">
              <button type="button" className={toolClass(false)} disabled={p.step === 0} onClick={() => p.onStep(-1)} aria-label="Voltar uma linha do Aprofundar">
                <ChevronLeft />
              </button>
              <Button className="h-9 sm:h-10" disabled={p.step >= steps} onClick={() => p.onStep(1)} title="Revela a próxima linha no telão (atalho: D)">
                {scene.overview ? "Aprofundar" : "Próximo candidato"} <span className="tabular-nums opacity-80">{p.step}/{steps}</span>
              </Button>
            </span>
          )}
          {p.actions}
        </div>
      )}
    </div>
  )
}

/** Momentos (Haja luz, Luzes do público): o ícone fica dourado enquanto um momento está no ar. */
function Moments({ moment, onMoment }: { moment: MomentKind | null; onMoment: (kind: MomentKind | null) => void }) {
  return (
    <Popover>
      <PopoverTrigger className={toolClass(!!moment)} aria-label="Momentos" title={moment ? "Momento no ar" : "Momentos: Haja luz e Luzes do público"}>
        <Sparkles />
        {moment && <ToolDot />}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-2 border border-gold/40 bg-ink p-3">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Momentos</p>
        <Button variant={moment === "haja-luz" ? "default" : "outline"} className="h-10 justify-start" onClick={() => onMoment("haja-luz")}>
          <Sparkle /> Haja luz
        </Button>
        <Button variant={moment === "luzes" ? "default" : "outline"} className="h-10 justify-start" onClick={() => onMoment("luzes")}>
          <Lightbulb /> Luzes do público
        </Button>
        {moment && (
          <Button variant="ghost" className="h-10" onClick={() => onMoment(null)}>
            Encerrar momento
          </Button>
        )}
      </PopoverContent>
    </Popover>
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
      <PopoverTrigger className={toolClass(true)} aria-label="Lembrete do PRD (só você vê)" title="Lembrete do PRD · só você">
        <ScrollText />
        <ToolDot />
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[70vh] w-[min(36rem,92vw)] gap-3 overflow-y-auto border border-gold/40 bg-ink p-4">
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
