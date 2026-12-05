"use client"

import {
  BarChart3,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Footprints,
  Hammer,
  Lightbulb,
  MonitorPlay,
  NotebookPen,
  Pause,
  Play,
  Plus,
  Power,
  QrCode,
  Smartphone,
  Sparkle,
  TrainFront,
  Trophy,
  Unlock,
  Users,
  Vote,
  BrickWall,
  X,
} from "lucide-react"
import Link from "next/link"
import { remoteControlLink } from "@/app/actions/live"
import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { getEvidence, sequenceScenes } from "@/content"
import { getCharacter } from "@/content/characters"
import { getEtapa } from "@/content/etapas"
import { getItem, getWeek } from "@/content/overview"
import { enfaseSeconds, getEnfase } from "@/content/etapas/enfases"
import { getSlot } from "@/content/reflections"
import { formatRef } from "@/content/refs"
import { ConfirmDialog } from "@/components/app/ConfirmDialog"
import { ExitLink } from "@/components/app/ExitLink"
import { FullscreenButton } from "@/components/app/FullscreenButton"
import { useFullscreen } from "@/components/app/useFullscreen"
import { ConnectionStatus } from "@/components/story/ConnectionStatus"
import { DemoBadge } from "@/components/story/DemoBadge"
import { Button, buttonVariants } from "@/components/ui/button"
import type { HostRoomApi } from "@/data/ports"
import { tally } from "@/domain/poll"
import { toProjectorView } from "@/domain/projection"
import { reduceHost } from "@/domain/session"
import { gameSecondsOf, getRoomGame } from "@/content/etapas/jogos"
import type { HostCommand } from "@/domain/session"
import { cn } from "@/lib/utils"
import { clickerAction } from "./clicker"
import { DeepDive } from "./DeepDive"
import { NoteButton, PresenterNotes, usePresenterNotes } from "./PresenterNotes"
import { QRCodeSVG } from "qrcode.react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CnEditor } from "./CnEditor"
import { PreviewDock } from "./PreviewDock"
import { PresenterSound } from "./PresenterSound"
import { PresenterTopics } from "./PresenterTopics"
import { clock, useElapsed } from "../etapas/games/LiveGameCard"
import { ProjectorStage } from "./ProjectorStage"
import { RehearsalTimer } from "./RehearsalTimer"

/** Ícone discreto dos momentos de conexão: um fio dourado, sem texto explicativo. */
function ThreadMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4", className)} role="img" aria-label="Momento de conexão">
      <path d="M2 16 C 7 4, 11 20, 16 9 S 21 6, 22 8" fill="none" stroke="#d8a948" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="22" cy="8" r="1.8" fill="#f4d27a" />
    </svg>
  )
}

const CUE_ICON = { conexao: ThreadMark, votacao: Vote, historia: null, pausa: Pause } as const

interface Props {
  room: HostRoomApi
  code: string
  joinUrl: string
  projectorUrl: string
  onDelete?: () => void
  /**
   * Controle pelo celular (pedido do autor, 03/12/2026): o mesmo painel, sem som
   * (a trilha continua no computador) e com Voltar/Próxima grandes no rodapé.
   */
  remote?: boolean
}

/**
 * Painel do apresentador. Mostra o roteiro da sequência, controles e tempos.
 * Não importa notas privadas: o conteúdo do PRD é falado de memória, e o
 * roteiro fica na Área de preparação.
 */
export function PresenterConsole({ room, code, joinUrl, projectorUrl, onDelete, remote = false }: Props) {
  const { state } = room
  const [confirming, setConfirming] = useState<"end" | "delete" | null>(null)
  const scenes = useMemo(() => (state ? sequenceScenes(state.sequenceId) : []), [state])
  const scene = state ? scenes[state.index] : undefined
  const next = state ? scenes[state.index + 1] : undefined
  const poll = scene?.poll
  const pollState = poll && state ? state.polls[poll.id] : undefined
  const released = !!(scene?.releases && state?.released.includes(scene.releases))
  const preview = useMemo(() => (state ? toProjectorView(state, { scenes }, getEvidence) : null), [state, scenes])
  // Miniatura do próximo slide: o mesmo palco, calculado como se o apresentador avançasse (nada é enviado).
  const nextView = useMemo(() => {
    if (!state || state.status !== "running" || state.index + 1 >= scenes.length) return null
    const ahead = reduceHost({ ...state, paused: false }, { type: "goto", index: state.index + 1 }, { now: 0, narrative: { scenes } }).state
    return toProjectorView(ahead, { scenes }, getEvidence)
  }, [state, scenes])
  const notes = usePresenterNotes(state?.sequenceId ?? "", scene?.id)
  const seal = preview?.scene?.seal
  const liveGame = preview?.scene?.game
  const gameRunning = liveGame?.phase === "on" && liveGame.max > 0
  // O pódio é opcional: aparece só se o apresentador apertar "Mostrar pódio" (Próxima segue direto).
  const canPodium = !!gameRunning && liveGame!.players > 0
  const gameElapsed = useElapsed(liveGame?.phase === "on" ? liveGame.startedAt : undefined)
  const [deepOpen, setDeepOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const sealInfo = preview?.scene?.sealInfo
  const counts = poll ? tally(pollState?.votes ?? {}, poll) : null
  const participants = state ? Object.keys(state.participants).length : 0
  const itemCharacter = scene?.overview?.itemId ? getCharacter(getItem(scene.overview.itemId)?.characterId ?? "") : undefined
  // Rodada 6: ênfase para jovens (mais tempo; a sua revelação pessoal da semana cabe aqui) e C&N sem o seu atributo.
  const enfase = scene?.overview?.enfaseId ? getEnfase(scene.overview.enfaseId) : undefined
  const cnSlot = scene?.overview?.role === "reflexao" && scene.overview.pontos && scene.overview.slotId ? getSlot(scene.overview.slotId) : undefined
  const verse = useMemo(() => {
    const o = scene?.overview
    if (o?.role !== "versiculo" || !o.week) return null
    const w = getWeek(o.week)
    const text = w?.memoryVerseText?.[o.refIndex ?? 0]
    return text && w ? { words: text.split(/\s+/), ref: formatRef(w.memoryVerse[o.refIndex ?? 0], "long") } : null
  }, [scene])
  // Lembrete do versículo: só no painel, uma palavra por clique (o público vê o texto inteiro).
  const [verseShown, setVerseShown] = useState({ sceneId: "", count: 0 })
  const shownWords = verseShown.sceneId === scene?.id ? verseShown.count : 0
  const revealVerse = useCallback(
    (all: boolean) => {
      if (!scene || !verse) return
      setVerseShown((v) => ({ sceneId: scene.id, count: all ? verse.words.length : Math.min(verse.words.length, (v.sceneId === scene.id ? v.count : 0) + 1) }))
    },
    [scene, verse],
  )

  const { toggle: toggleFullscreen } = useFullscreen()
  const send = useCallback(
    async (cmd: HostCommand) => {
      const err = await room.command(cmd)
      if (err) toast.error(err)
    },
    [room],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return
      // Passador de slides: Page Down/Page Up ou setas; B/ponto = tela preta (pausa); F5 = tela cheia.
      const action = clickerAction(e)
      if (action === "fullscreen") {
        e.preventDefault()
        return toggleFullscreen()
      }
      if (!state || state.status !== "running") return
      const k = e.key.toLowerCase()
      if (action === "next") {
        e.preventDefault()
        void send({ type: "next" })
      }
      else if (action === "prev") {
        e.preventDefault()
        void send({ type: "prev" })
      }
      else if (action === "blank" || k === "p") void send({ type: state.paused ? "resume" : "pause" })
      else if (k === "v" && poll) void send({ type: pollState?.status === "open" ? "close_poll" : "open_poll", pollId: poll.id })
      else if (k === "v" && verse) revealVerse(e.shiftKey)
      else if (k === "r" && poll && pollState) void send({ type: pollState.resultsVisible ? "hide_results" : "show_results", pollId: poll.id })
      // L: libera a pista; de novo, quebra o selo no telão.
      else if (k === "l" && scene?.releases) {
        if (!state.released.includes(scene.releases)) void send({ type: "release", evidenceId: scene.releases })
        else if (seal === "liberado") void send({ type: "cue", kind: "selo" })
      }
      else if (k === "d" && scene?.steps && state.step < scene.steps.length) void send({ type: "step", delta: 1 })
      else if (k === "j" && scene?.game?.startable && preview?.scene?.game?.phase === "parado") void send({ type: "game_start" })
      else if (k === "a") setDeepOpen((o) => !o)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [state, poll, pollState, scene, seal, send, verse, revealVerse, toggleFullscreen, preview])

  if (!state) {
    return <p className="p-8 text-mist" role="status">Carregando a sala…</p>
  }

  const Cue = scene?.presenterCue ? CUE_ICON[scene.presenterCue] : null

  /** Lembrete do versículo (palavra por palavra): no quadro mais abaixo e no ícone "Versículo" da faixa. */
  const verseBody = () =>
    verse && scene ? (
      <>
        <p className="text-xs uppercase tracking-[0.25em] text-gold">Lembrete do versículo · {verse.ref} · só você vê</p>
        <p className="min-h-[3.5rem] font-display text-2xl leading-snug" aria-live="polite">
          {verse.words.map((w, i) => (
            <span key={i} className={i < shownWords ? "text-parchment" : "rounded bg-mist/15 text-transparent"}>
              {w}{" "}
            </span>
          ))}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" className="h-12" disabled={shownWords >= verse.words.length} onClick={() => revealVerse(false)}>
            <BookOpenText /> Lembrar o versículo
          </Button>
          <Button variant="outline" size="lg" className="h-12" disabled={shownWords >= verse.words.length} onClick={() => revealVerse(true)}>
            Mostrar tudo
          </Button>
          {shownWords > 0 && (
            <Button variant="ghost" size="lg" className="h-12" onClick={() => setVerseShown({ sceneId: scene.id, count: 0 })}>
              Esconder
            </Button>
          )}
        </div>
      </>
    ) : null

  return (
    <div className="min-h-dvh bg-night text-parchment">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <ExitLink href="/presenter" to="o lobby do apresentador" />
          <p className="font-display text-2xl tracking-[0.18em]">{code}</p>
          {room.mode === "demo" ? <DemoBadge /> : <span className="rounded-full border border-sage/50 bg-sage/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sage">Ao vivo · Supabase</span>}
          {room.mode === "live" && <ConnectionStatus state={room.link} />}
          {state.rehearsal && <span className="rounded-full border border-sky-300/40 px-3 py-1 text-xs uppercase tracking-wider text-sky-200">Ensaio</span>}
          <span className="inline-flex items-center gap-1.5 text-sm text-mist">
            <Users className="size-4" aria-hidden /> {participants}
          </span>
        </div>
        <RehearsalTimer state={state} scenes={scenes} compact />
        {remote ? (
          <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-bright">Controle no celular · sem som</span>
        ) : (
        <div className="flex flex-wrap gap-2">
          <PresenterSound />
          <FullscreenButton className="h-11 border border-border bg-transparent text-parchment hover:bg-navy-2" />
          <Button variant="outline" size="lg" onClick={() => window.open(projectorUrl, `bph-projector-${code}`)}>
            <MonitorPlay /> Abrir telão
          </Button>
          <Button variant="outline" size="lg" onClick={() => window.open(joinUrl, "_blank")}>
            <Smartphone /> Simular celular
          </Button>
          <RemoteQr code={code} live={room.mode === "live"} />
          {state.status !== "ended" ? (
            <Button variant="destructive" size="lg" onClick={() => setConfirming("end")}>
              <Power /> Encerrar
            </Button>
          ) : (
            <>
              {onDelete && (
                <Button variant="destructive" size="lg" onClick={() => setConfirming("delete")}>
                  <X /> Apagar sala
                </Button>
              )}
              <Link href="/presenter" className={buttonVariants({ size: "lg" })}>
                <Plus /> Nova apresentação
              </Link>
            </>
          )}
        </div>
        )}
      </header>

      <ConfirmDialog
        open={confirming === "end"}
        onOpenChange={(open) => !open && setConfirming(null)}
        title="Encerrar a sessão?"
        description="Os dados de participação serão apagados."
        confirmLabel="Encerrar"
        onConfirm={() => void send({ type: "end" })}
      />
      {onDelete && (
        <ConfirmDialog
          open={confirming === "delete"}
          onOpenChange={(open) => !open && setConfirming(null)}
          title="Apagar a sala?"
          description="A sala será apagada definitivamente."
          confirmLabel="Apagar sala"
          onConfirm={onDelete}
        />
      )}

      {/* Controle pelo celular: Voltar e Próxima sempre à mão, no rodapé. */}
      {remote && state.status === "running" && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex gap-2 border-t border-border bg-night/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button variant="outline" size="lg" className="h-16 w-20" onClick={() => send({ type: "prev" })} disabled={state.index === 0} aria-label="Cena anterior">
            <ChevronLeft className="size-7" />
          </Button>
          {scene?.steps && scene.steps.length > 0 && (
            <Button variant="outline" size="lg" className="h-16 px-3" disabled={state.step >= scene.steps.length} onClick={() => send({ type: "step", delta: 1 })}>
              <Footprints /> <span className="tabular-nums">{state.step}/{scene.steps.length}</span>
            </Button>
          )}
          <Button size="lg" className="h-16 flex-1 text-xl" onClick={() => send({ type: "next" })} disabled={!next}>
            Próxima <ChevronRight className="size-7" />
          </Button>
        </div>
      )}

      <div className={cn("grid grid-cols-1 gap-6 p-4 md:p-6 xl:grid-cols-[minmax(0,1fr)_380px]", remote && "pb-28")}>
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="relative">
              {/* O som da apresentação toca aqui, no computador do apresentador (o telão é mudo). No controle pelo celular, sem som. */}
              <ProjectorStage view={preview} joinUrl={joinUrl} preview audible={!remote} />
              {state.paused && state.status === "running" && (
                <p className="absolute inset-x-0 bottom-0 z-40 bg-[#5a2a16]/90 px-4 py-2 text-center text-sm font-semibold text-[#ffd9c4]" role="status">
                  Apresentação pausada · o telão mostra “Pausa”, o tempo parou e a música silenciou
                </p>
              )}
            </div>
            {/* Acesso rápido (ícones só quando há conteúdo) e o próximo slide, embaixo da prévia, sem cobrir o slide. */}
            {state.status === "running" && scene && (
              <PreviewDock
                scene={scene}
                step={state.step}
                onStep={(delta) => void send({ type: "step", delta })}
                notes={notes}
                nextView={!state.paused && !remote ? nextView : null}
                nextTitle={next?.title}
                joinUrl={joinUrl}
                actions={
                  <>
                    {liveGame?.startable && liveGame.phase === "parado" && (
                      <Button className="h-10" onClick={() => send({ type: "game_start" })}>
                        <Play /> Jogar agora
                      </Button>
                    )}
                    {canPodium && (
                      <Button variant="outline" className="h-10 border-gold/50 text-gold-bright" onClick={() => send({ type: "podium" })}>
                        <Trophy /> Mostrar pódio
                      </Button>
                    )}
                    {scene.releases &&
                      (!released ? (
                        <Button className="h-10" onClick={() => send({ type: "release", evidenceId: scene.releases! })}>
                          <Unlock /> Liberar pista
                        </Button>
                      ) : (
                        <Button className="h-10" disabled={seal === "aberto"} onClick={() => send({ type: "cue", kind: "selo" })}>
                          <Hammer /> {seal === "aberto" ? "Selo aberto no telão" : "Quebrar selo no telão"}
                          {sealInfo && seal !== "aberto" && <span className="tabular-nums opacity-80">({sealInfo.opened}/{sealInfo.players})</span>}
                        </Button>
                      ))}
                  </>
                }
                verseReminder={
                  verse && (
                    <Popover>
                      <PopoverTrigger className={cn(buttonVariants({ variant: "outline", size: "default" }), "h-10 gap-1.5 px-3")} aria-label="Lembrete do versículo (texto oculto)">
                        <BookOpenText /> Versículo
                      </PopoverTrigger>
                      <PopoverContent align="start" className="w-[min(36rem,92vw)] gap-3 border border-gold/40 bg-ink p-4">
                        {verseBody()}
                      </PopoverContent>
                    </Popover>
                  )
                }
              />
            )}
          </div>

          {state.status === "lobby" && (
            <Button size="lg" className="h-16 w-full rounded-2xl text-xl" onClick={() => send({ type: "start" })}>
              <Play /> Começar a apresentação
            </Button>
          )}

          {state.status === "running" && scene && (
            <>
              <div className="space-y-3 rounded-2xl border border-border bg-ink p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mist">
                    Cena {state.index + 1} de {scenes.length}
                    {Cue && <Cue className="size-4 text-gold" />}
                  </p>
                  <h1 className="mt-1 font-display text-3xl">{scene.title}</h1>
                  {next && <p className="mt-1 text-sm text-mist">A seguir: {next.title}</p>}
                  {enfase && (
                    <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 rounded-xl border border-gold/50 bg-gold/10 px-3 py-1.5 text-sm text-sand">
                      <span className="font-semibold text-gold-bright">✦ Ênfase · {enfaseSeconds(enfase)} s</span>
                      {enfase.passos.length > 0 && <span>{enfase.passos.length} passos no Aprofundar</span>}
                    </p>
                  )}
                  {cnSlot && (
                    <p className="mt-2 rounded-xl border border-gold/50 bg-gold/10 px-3 py-1.5 text-sm text-sand">
                      <span className="font-semibold text-gold-bright">Caráter e Natureza · 25 s</span> · junto, a sua revelação pessoal da semana {scene.overview?.week}
                    </p>
                  )}
                  {cnSlot && <CnEditor sequenceId={state.sequenceId} slotId={cnSlot.id} week={scene.overview?.week} />}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={state.paused ? "default" : "outline"}
                    size="lg"
                    className={cn("h-14 px-4 text-base", state.paused && "animate-pulse")}
                    onClick={() => send({ type: state.paused ? "resume" : "pause" })}
                    title="Atalho: P"
                  >
                    {state.paused ? <Play className="size-5" /> : <Pause className="size-5" />} {state.paused ? "Retomar" : "Pausar"}
                  </Button>
                  <Button variant="outline" size="lg" className="h-14 w-14" onClick={() => send({ type: "prev" })} disabled={state.index === 0} aria-label="Cena anterior">
                    <ChevronLeft className="size-6" />
                  </Button>
                  <Button size="lg" className="h-14 px-6 text-lg" onClick={() => send({ type: "next" })} disabled={!next}>
                    Próxima <ChevronRight className="size-6" />
                  </Button>
                </div>
              </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3" role="toolbar" aria-label="Ações deste slide">
                  {liveGame?.startable && liveGame.phase === "parado" && (
                    <Button size="lg" className="h-11" onClick={() => send({ type: "game_start" })}>
                      <Play /> Jogar agora
                    </Button>
                  )}
                  {liveGame?.startable && liveGame.phase === "on" && (
                    <p className="flex h-11 items-center justify-center gap-2 rounded-md border border-gold/50 bg-gold/10 px-3 text-sm text-gold-bright" role="status">
                      <Trophy className="size-4" aria-hidden /> Jogo rodando · <span className={cn("tabular-nums", gameElapsed >= gameSecondsOf(getRoomGame(liveGame.id)) && "text-[#ffb98a]")}>{clock(gameElapsed)}</span> · {liveGame.players} jogando
                    </p>
                  )}
                  {canPodium && (
                    <Button variant="outline" size="lg" className="h-11 border-gold/50 text-gold-bright" onClick={() => send({ type: "podium" })} title="Opcional: mostra o pódio no telão; Próxima segue direto">
                      <Trophy /> Mostrar pódio
                    </Button>
                  )}

                  {poll && (
                    <>
                      <Button
                        variant={pollState?.status === "open" ? "default" : "outline"}
                        size="lg"
                        className="h-11"
                        onClick={() => send({ type: pollState?.status === "open" ? "close_poll" : "open_poll", pollId: poll.id })}
                      >
                        <Vote /> {pollState?.status === "open" ? "Fechar votação" : pollState?.status === "closed" ? "Reabrir votação" : "Abrir votação"}
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        className="h-11"
                        disabled={!pollState}
                        onClick={() => pollState && send({ type: pollState.resultsVisible ? "hide_results" : "show_results", pollId: poll.id })}
                      >
                        {pollState?.resultsVisible ? <EyeOff /> : <BarChart3 />} {pollState?.resultsVisible ? "Ocultar resultado" : "Revelar resultado"}
                      </Button>
                    </>
                  )}

                  {scene.releases &&
                    (!released ? (
                      <Button size="lg" className="h-11" onClick={() => send({ type: "release", evidenceId: scene.releases! })}>
                        <Unlock /> Liberar pista
                      </Button>
                    ) : (
                      <Button size="lg" className="h-11" disabled={seal === "aberto"} onClick={() => send({ type: "cue", kind: "selo" })}>
                        <Hammer />
                        {seal === "aberto" ? "Selo aberto no telão" : "Quebrar selo no telão"}
                        {sealInfo && seal !== "aberto" && (
                          <span className="tabular-nums opacity-80">
                            ({sealInfo.opened}/{sealInfo.players})
                          </span>
                        )}
                      </Button>
                    ))}

                  {scene.steps && scene.steps.length > 0 && (
                    <>
                      <Button size="lg" className="h-11" disabled={state.step >= scene.steps.length} onClick={() => send({ type: "step", delta: 1 })}>
                        <Footprints /> {scene.overview ? "Aprofundar" : "Próximo candidato"} ({state.step}/{scene.steps.length})
                      </Button>
                      <Button variant="outline" size="lg" className="h-11" disabled={state.step === 0} onClick={() => send({ type: "step", delta: -1 })}>
                        {scene.overview ? "Voltar linha" : "Voltar candidato"}
                      </Button>
                    </>
                  )}

                  {scene.visual === "yard-train" && (
                    <>
                      <Button variant="outline" size="lg" className="h-11" onClick={() => send({ type: "cue", kind: "muro" })}>
                        <BrickWall /> Levantar o muro
                      </Button>
                      <Button variant="outline" size="lg" className="h-11" onClick={() => send({ type: "cue", kind: "trem" })}>
                        <TrainFront /> Passar o trem
                      </Button>
                    </>
                  )}
                  <span className="flex-1" />
                  <NoteButton notes={notes} sceneId={scene.id} sceneTitle={scene.title} open={noteOpen} onOpenChange={setNoteOpen} />
                  <Button variant={deepOpen ? "default" : "outline"} size="lg" className="h-11" onClick={() => setDeepOpen((o) => !o)} title="Atalho: A">
                    <BookOpenText /> Aprofundar mais
                  </Button>
                </div>
              </div>

              {deepOpen && <DeepDive scene={scene} onClose={() => setDeepOpen(false)} />}

              <PresenterTopics scene={scene} />


              <PresenterNotes notes={notes} sceneId={scene.id} sceneTitle={scene.title} />

              {verse && (
                <div className="space-y-3 rounded-2xl border border-gold/30 bg-ink p-4">{verseBody()}</div>
              )}

              {counts && (
                <div className="rounded-2xl border border-border bg-ink p-4">
                  <p className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mist">
                    {pollState?.resultsVisible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                    Votos ({counts.total}) {pollState?.resultsVisible ? "· visíveis no telão" : "· só você vê"}
                  </p>
                  <ul className="space-y-1.5">
                    {counts.rows.map((r) => (
                      <li key={r.optionId} className="flex items-center gap-3 text-sm">
                        <span className="w-10 text-right font-mono tabular-nums text-gold">{r.count}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-navy-3">
                          <span className="block h-full rounded-full bg-gold" style={{ width: `${r.pct}%` }} />
                        </span>
                        <span className="w-1/2 truncate text-parchment/80">{r.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {itemCharacter && itemCharacter.skin.length > 0 && (
                <div className="flex flex-wrap gap-2 rounded-2xl border border-gold/30 bg-ink p-4">
                  <p className="w-full text-xs uppercase tracking-[0.25em] text-gold">Destacar na skin de {itemCharacter.name}</p>
                  {itemCharacter.skin.map((s) => (
                    <Button key={s.id} variant={state.spotlight === s.id ? "default" : "outline"} onClick={() => send({ type: "spotlight", skinId: state.spotlight === s.id ? null : s.id })}>
                      ✦ {s.label}
                    </Button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-ink p-4">
                <p className="w-full text-xs uppercase tracking-[0.25em] text-mist">Momentos</p>
                <Button variant="outline" onClick={() => send({ type: "moment", kind: "haja-luz" })}>
                  <Sparkle /> Haja luz
                </Button>
                <Button variant="outline" onClick={() => send({ type: "moment", kind: "luzes" })}>
                  <Lightbulb /> Luzes do público
                </Button>
                {state.moment && (
                  <Button variant="ghost" onClick={() => send({ type: "clear_moment" })}>
                    Encerrar momento
                  </Button>
                )}
              </div>
            </>
          )}

          {room.simulation && state.status !== "ended" && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-ember/50 bg-ember/5 p-4">
              <p className="w-full text-xs uppercase tracking-[0.25em] text-[#f2a27e]">Simulação local (participantes fictícios)</p>
              <Button variant="outline" onClick={() => room.simulation!.addParticipants(8)}>
                <Users /> +8 participantes
              </Button>
              <Button variant="outline" disabled={pollState?.status !== "open"} onClick={() => room.simulation!.voteRandomly()}>
                <Vote /> Simular votos
              </Button>
              <Button variant="outline" disabled={state.moment?.kind !== "luzes"} onClick={() => room.simulation!.lightAll()}>
                <Lightbulb /> Simular luzes
              </Button>
              <Button variant="outline" disabled={!scene?.game?.max} onClick={() => room.simulation!.playRandomly()}>
                <Trophy /> Simular jogadas
              </Button>
              <Button variant="outline" disabled={seal !== "liberado"} onClick={() => room.simulation!.breakSeals()}>
                <Hammer /> Simular selos
              </Button>
            </div>
          )}

          <p className="text-xs text-mist">
            Atalhos: → , espaço ou Page Down avança · ← ou Page Up volta · D aprofunda · P ou B pausa · F tela cheia · V abre/fecha votação ou lembra o versículo (Shift+V: tudo) · R revela resultado · L libera a pista (de novo: quebra o selo no telão). O passador de slides funciona aqui e na janela do telão.
          </p>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-ink p-4">
            <RehearsalTimer state={state} scenes={scenes} />
          </div>
          <nav aria-label="Roteiro da sequência" className="rounded-2xl border border-border bg-ink p-2">
            <ol className="max-h-[60dvh] overflow-y-auto">
              {scenes.map((s, i) => {
                const SCue = s.presenterCue ? CUE_ICON[s.presenterCue] : null
                const spent = state.timing.sceneMs[s.id]
                const newEtapa = s.overview?.etapa !== undefined && s.overview.etapa !== scenes[i - 1]?.overview?.etapa
                return (
                  <li key={s.id}>
                    {newEtapa && <p className="px-3 pb-1 pt-3 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Etapa {s.overview!.etapa} · {getEtapa(s.overview!.etapa!)?.title}</p>}
                    <button
                      onClick={() => state.status === "running" && send({ type: "goto", index: i })}
                      disabled={state.status !== "running"}
                      aria-current={i === state.index ? "step" : undefined}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                        i === state.index ? "bg-gold/15 text-parchment" : "text-mist hover:bg-navy-2 hover:text-parchment",
                      )}
                    >
                      <span className="w-6 text-right font-mono text-xs tabular-nums text-mist">{i + 1}</span>
                      <span className="flex-1 truncate">{s.title}</span>
                      {s.optional && <span className="rounded-full border border-border px-1.5 text-[0.6rem] uppercase tracking-wider text-mist" title="Pode pular quando faltar tempo">opcional</span>}
                      {s.game?.startable && <span className="text-xs" title="Tópico com jogo: aperte “Jogar agora” se quiser jogar">🎮</span>}
                      {notes.notes[s.id]?.trim() && <NotebookPen className="size-3.5 shrink-0 text-sky-200" aria-label="Tem nota sua" />}
                      {SCue && <SCue className="size-3.5 shrink-0 text-gold/80" />}
                      <span className="w-12 text-right font-mono text-xs tabular-nums text-mist/70">
                        {spent ? `${Math.round(spent / 1000)}s` : `~${Math.round(s.estimatedSeconds / 60)}m`}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
          <p className="text-xs leading-relaxed text-mist">
            O roteiro de fala fica na Área de preparação, nunca neste painel.
          </p>
        </aside>
      </div>
    </div>
  )
}

/**
 * QR para abrir o controle no celular (só em sala ao vivo: a demonstração
 * só funciona em abas deste navegador). O celular vira um passador de slides
 * com o mesmo painel, sem som.
 */
function RemoteQr({ code, live }: { code: string; live: boolean }) {
  // O QR leva um convite curto (10 min): o celular ganha o acesso de apresentador desta sala.
  const [link, setLink] = useState<{ url?: string; error?: string } | null>(null)
  const abrir = (open: boolean) => {
    if (!open || !live) return
    setLink(null)
    remoteControlLink(code).then(
      (r) => setLink(r.token ? { url: `${window.location.origin}/presenter/${code}/controle?t=${r.token}` } : { error: r.error ?? "Não consegui gerar o QR." }),
      () => setLink({ error: "Não consegui gerar o QR. Tente de novo." }),
    )
  }
  return (
    <Popover onOpenChange={abrir}>
      <PopoverTrigger className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
        <QrCode /> Controle no celular
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-3 border border-gold/40 bg-ink p-4">
        {live ? (
          <>
            <p className="text-sm text-parchment">Aponte a câmera do seu celular. Ele vira um passador de slides com o mesmo painel; a música continua aqui no computador.</p>
            <div className="mx-auto grid size-[244px] place-items-center rounded-xl bg-parchment p-3" data-controle-url={link?.url}>
              {link?.url ? (
                <QRCodeSVG value={link.url} size={220} bgColor="#f1e8d6" fgColor="#05070d" level="M" aria-label="QR do controle no celular" />
              ) : (
                <span className="text-center text-sm text-night">{link?.error ?? "Gerando o QR…"}</span>
              )}
            </div>
            <p className="text-xs text-mist">O QR vale por 10 minutos e só serve para este painel. Não mostre no telão.</p>
          </>
        ) : (
          <p className="text-sm text-mist">Na demonstração, o controle só abre em abas deste navegador. Para usar o celular, crie uma sala ao vivo.</p>
        )}
      </PopoverContent>
    </Popover>
  )
}
