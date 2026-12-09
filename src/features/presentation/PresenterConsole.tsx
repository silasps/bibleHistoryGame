"use client"

import {
  BarChart3,
  BookOpenText,
  BrickWall,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Footprints,
  Hammer,
  Lightbulb,
  MonitorPlay,
  Moon,
  NotebookPen,
  Pause,
  Play,
  Plus,
  Power,
  QrCode,
  SkipForward,
  Smartphone,
  Sun,
  TrainFront,
  Trophy,
  Unlock,
  Users,
  Vote,
  X,
} from "lucide-react"
import Link from "next/link"
import { remoteControlLink } from "@/app/actions/live"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { getEvidence, roomScenes } from "@/content"
import { getCharacter } from "@/content/characters"
import { getEtapa } from "@/content/etapas"
import { getItem, getWeek } from "@/content/overview"
import { enfaseSeconds, getEnfase } from "@/content/etapas/enfases"
import { getSlot } from "@/content/reflections"
import { formatRef } from "@/content/refs"
import { RUBRIC } from "@/content/rubric"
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
import { PresenterNotes, usePresenterNotes } from "./PresenterNotes"
import { QRCodeSVG } from "qrcode.react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CnEditor } from "./CnEditor"
import { NextSlidePip, RemoteStrip, useNextSlideOpen, useRemoteStripOpen } from "./NextSlide"
import { PreviewDock } from "./PreviewDock"
import { PresenterSound } from "./PresenterSound"
import { PresenterTopics } from "./PresenterTopics"
import { proximaLabel, TemaPanorama, temaAtual, tituloNoPainel } from "./TemaPanorama"
import { TEMAS } from "@/content/overview/roteiro"
import { semanaDaCena, topicosDoTema } from "@/content/overview/sequence"
import type { Scene } from "@/content/schema"
import type { SessionState } from "@/domain/session"
import { clock, useElapsed } from "../etapas/games/LiveGameCard"
import { ProjectorStage } from "./ProjectorStage"
import { RehearsalTimer } from "./RehearsalTimer"
import { SilentSound } from "@/fx/useSound"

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
/** Onde o painel guarda a última escolha do fundo do telão (neste computador). */
const TELAO_KEY = "bph-telao"

export function PresenterConsole({ room, code, joinUrl, projectorUrl, onDelete, remote = false }: Props) {
  const { state } = room
  const [confirming, setConfirming] = useState<"end" | "delete" | null>(null)
  const scenes = useMemo(() => (state ? roomScenes(state) : []), [state])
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
  const [pipOpen, setPipOpen] = useNextSlideOpen()
  // No celular, quando a prévia sai da tela ao rolar, o próximo slide desce para o rodapé.
  const [stripOpen, setStripOpen] = useRemoteStripOpen()
  const sealInfo = preview?.scene?.sealInfo
  const counts = poll ? tally(pollState?.votes ?? {}, poll) : null
  const participants = state ? Object.keys(state.participants).length : 0
  const itemCharacter = scene?.overview?.itemId ? getCharacter(getItem(scene.overview.itemId)?.characterId ?? "") : undefined
  // Rodada 6: ênfase para jovens (mais tempo; a sua revelação pessoal da semana cabe aqui) e C&N sem o seu atributo.
  const enfase = scene?.overview?.enfaseId ? getEnfase(scene.overview.enfaseId) : undefined
  const cnSlot = scene?.overview?.role === "reflexao" && scene.overview.pontos && scene.overview.slotId ? getSlot(scene.overview.slotId) : undefined
  // Folha de notas do Manual (p. 18): o que a abertura e a conclusão precisam ter. Só no painel.
  const rubrica = scene?.id === "pausa-abertura" ? RUBRIC.intro : scene?.id === "pausa-conclusao" ? RUBRIC.conclusion : undefined
  // Rodada 7: o tema da cena (ou do tópico de que vieram o jogo e o versículo), para o panorama.
  const temaDoPainel = state ? temaAtual(scenes, state.index) : undefined
  const temaContador = (t: { id: string; n: number; ocultos?: string[] }) => {
    const k = TEMAS.findIndex((x) => x.id === t.id) + 1
    const total = topicosDoTema(t.id, t.ocultos).length
    return `Tema ${k} de ${TEMAS.length}${scene?.overview?.tema && t.n > 0 ? ` · tópico ${t.n} de ${total}` : ""}`
  }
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

  // Celular (controle): a prévia grande do telão começa escondida.
  const [telaoNoCelular, setTelaoNoCelular] = useState(false)

  // Telão claro ou escuro (autor, 08/12/2026: projetor fraco em sala iluminada). A última escolha
  // fica guardada neste computador e vale também para as salas novas.
  const telaoClaro = state?.telaoClaro ?? false
  const setTelao = useCallback(
    (claro: boolean) => {
      try {
        localStorage.setItem(TELAO_KEY, claro ? "claro" : "escuro")
      } catch {}
      void send({ type: "telao", claro })
    },
    [send],
  )
  const telaoAplicado = useRef(false)
  useEffect(() => {
    if (!state || remote || telaoAplicado.current || state.status === "ended") return
    telaoAplicado.current = true
    let pref: string | null = null
    try {
      pref = localStorage.getItem(TELAO_KEY)
    } catch {}
    if (pref && (pref === "claro") !== (state.telaoClaro ?? false)) void send({ type: "telao", claro: pref === "claro" })
  }, [state, remote, send])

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
  // O panorama do tema: no computador, embaixo da prévia; no celular, em cima de tudo.
  const panorama = scene ? (
    <TemaPanorama
      scenes={scenes}
      index={state.index}
      notes={notes}
      next={proximaLabel(scene, next, liveGame?.phase !== "parado")}
      pergunta={state.pergunta ?? null}
      onPergunta={(text) => void send({ type: "pergunta", text })}
      podeMostrar={!!scene.overview?.tema}
    />
  ) : null
  const hasActions = !!(liveGame?.startable && (liveGame.phase === "parado" || liveGame.phase === "on")) || canPodium || !!poll || !!scene?.releases || scene?.visual === "yard-train"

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
        {!remote && <RehearsalTimer state={state} scenes={scenes} compact />}
        {remote ? (
          <span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-bright">Controle no celular · sem som</span>
        ) : (
        <div className="flex flex-wrap gap-2">
          <PresenterSound />
          <FullscreenButton className="h-9 gap-1.5 rounded-lg border border-border bg-transparent px-2.5 py-0 font-medium text-parchment hover:bg-navy-2" labelClassName="hidden sm:inline" />
          {/* No celular, os botões ficam só com o ícone (montagem mobile do autor, 05/12/2026). */}
          <Button variant="outline" size="lg" onClick={() => window.open(projectorUrl, `bph-projector-${code}`)} aria-label="Abrir telão" title="Abrir telão">
            <MonitorPlay /> <span className="hidden sm:inline">Abrir telão</span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setTelao(!telaoClaro)}
            aria-pressed={telaoClaro}
            aria-label={telaoClaro ? "Telão claro (tocar para escuro)" : "Telão escuro (tocar para claro)"}
            title="Fundo do telão: claro para sala iluminada ou projetor fraco; escuro para sala escura"
          >
            {telaoClaro ? <Sun /> : <Moon />} <span className="hidden sm:inline">{telaoClaro ? "Telão claro" : "Telão escuro"}</span>
          </Button>
          <Button variant="outline" size="lg" onClick={() => window.open(joinUrl, "_blank")} aria-label="Simular celular" title="Simular celular">
            <Smartphone /> <span className="hidden sm:inline">Simular celular</span>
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

      {/* No celular, o tempo (total, limite e cena) fica preso no topo ao rolar (pedido do autor, 05/12/2026). */}
      {remote && (
        <div className="sticky top-0 z-40 border-b border-border bg-night/95 px-4 py-2 backdrop-blur">
          <RehearsalTimer state={state} scenes={scenes} compact />
        </div>
      )}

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

      {/*
        Controle pelo celular: Voltar, Pausa e Próxima sempre à mão. Abaixo dos botões, o telão
        de agora e o próximo slide, um em cima do outro; com eles abertos, a barra sobe até o
        meio da tela (pedido do autor, 09/12/2026).
      */}
      {remote && state.status === "running" && (
        <div className="fixed inset-x-0 bottom-0 z-50 space-y-2 border-t border-border bg-night/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <div className="flex gap-1.5">
            <Button variant="outline" size="lg" className="h-16 w-14 px-0" onClick={() => send({ type: "prev" })} disabled={state.index === 0} aria-label="Cena anterior">
              <ChevronLeft className="size-7" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className={cn("h-16 w-14 px-0", state.paused && "animate-pulse border-[#ffb98a] bg-[#5a2a16] text-[#ffd9c4] hover:bg-[#5a2a16] hover:text-[#ffd9c4] dark:border-[#ffb98a] dark:bg-[#5a2a16] dark:hover:bg-[#5a2a16]")}
              onClick={() => send({ type: state.paused ? "resume" : "pause" })}
              aria-pressed={state.paused}
              aria-label={state.paused ? "Retomar a apresentação" : "Pausar a apresentação"}
            >
              {state.paused ? <Play className="size-6" /> : <Pause className="size-6" />}
            </Button>
            {scene?.steps && scene.steps.length > 0 && (
              <Button variant="outline" size="lg" className="h-16 gap-1 px-2" disabled={state.step >= scene.steps.length} onClick={() => send({ type: "step", delta: 1 })}>
                <Footprints /> <span className="tabular-nums">{state.step}/{scene.steps.length}</span>
              </Button>
            )}
            <Button size="lg" className="h-16 min-w-0 flex-1 gap-1 px-2 text-lg" onClick={() => send({ type: "next" })} disabled={!next}>
              Próxima <ChevronRight className="size-6" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className={cn("h-16 w-11 shrink-0 px-0", stripOpen && "border-gold/60 text-gold-bright")}
              onClick={() => setStripOpen(!stripOpen)}
              aria-pressed={stripOpen}
              aria-label={stripOpen ? "Esconder o telão e o próximo slide" : "Ver o telão e o próximo slide"}
            >
              {stripOpen ? <Eye className="size-6" /> : <EyeOff className="size-6" />}
            </Button>
          </div>
          {/* Logo abaixo dos botões, o telão de agora e o próximo slide, bem pequenos (pedido do autor, 07/12/2026). */}
          {stripOpen && preview && <RemoteStrip now={preview} next={nextView ?? undefined} joinUrl={joinUrl} nowTitle={tituloNoPainel(scene)} nextTitle={tituloNoPainel(next)} />}
        </div>
      )}

      <div className={cn("grid grid-cols-1 gap-6 p-4 md:p-6 xl:grid-cols-[minmax(0,1fr)_380px]", remote && (stripOpen ? "pb-[60dvh]" : "pb-48"))}>
        <div className="space-y-5">
          {/* No celular, o panorama do tema vem primeiro: o que falar, logo em cima (autor, 08/12/2026). */}
          {remote && state.status === "running" && temaDoPainel && panorama}
          {remote && state.status === "running" && (
            <Button variant="outline" className="w-full" onClick={() => setTelaoNoCelular(!telaoNoCelular)} aria-pressed={telaoNoCelular}>
              {telaoNoCelular ? <EyeOff /> : <Eye />} {telaoNoCelular ? "Esconder o telão aqui" : "Ver o telão aqui (e os ícones da cena)"}
            </Button>
          )}
          <div className={cn("overflow-hidden rounded-2xl border border-border", remote && state.status === "running" && !telaoNoCelular && "hidden")}>
            <div className="relative">
              {/* O som da apresentação toca aqui, no computador do apresentador (o telão é mudo). No controle pelo celular, sem som. */}
              <ProjectorStage view={preview} joinUrl={joinUrl} preview audible={!remote} />
              {state.paused && state.status === "running" && (
                <p className="absolute inset-x-0 bottom-0 z-40 bg-[#5a2a16]/90 px-4 py-2 text-center text-sm font-semibold text-[#ffd9c4]" role="status">
                  Apresentação pausada · o telão mostra “Pausa”, o tempo parou e a música silenciou
                </p>
              )}
              {/* O próximo slide, bem pequeno, no canto da prévia (montagem do autor, 05/12/2026). No celular, ele já está no rodapé. */}
              {pipOpen && !(remote && stripOpen) && !state.paused && nextView && next && (
                // No computador largo, o próximo slide fica maior na coluna da direita (autor, 08/12/2026).
                <div className={cn(!remote && "xl:hidden")}>
                  <NextSlidePip view={nextView} joinUrl={joinUrl} title={tituloNoPainel(next) ?? next.title} />
                </div>
              )}
            </div>
            {/* Barra dentro da prévia: Voltar, Pausa, Próxima e os ícones do que dá para fazer nesta cena. */}
            {state.status === "running" && scene && (
              <PreviewDock
                scene={scene}
                index={state.index}
                total={scenes.length}
                counter={temaDoPainel ? temaContador(temaDoPainel) : undefined}
                nextTitle={tituloNoPainel(next)}
                step={state.step}
                onStep={(delta) => void send({ type: "step", delta })}
                paused={state.paused}
                onPause={() => void send({ type: state.paused ? "resume" : "pause" })}
                onPrev={() => void send({ type: "prev" })}
                onNext={() => void send({ type: "next" })}
                remote={remote}
                notes={notes}
                cue={Cue && <Cue className="size-3.5 text-gold" />}
                deepOpen={deepOpen}
                onDeepOpen={setDeepOpen}
                moment={state.moment?.kind ?? null}
                onMoment={(kind) => void send(kind ? { type: "moment", kind } : { type: "clear_moment" })}
                pipOpen={pipOpen}
                onPip={setPipOpen}
                sceneList={(done) => (
                  <nav aria-label="Lista de cenas" className="p-2">
                    <SceneList
                      scenes={scenes}
                      state={state}
                      hasNote={(id) => !!notes.notes[id]?.trim()}
                      onGo={(i) => {
                        void send({ type: "goto", index: i })
                        done()
                      }}
                      center
                    />
                  </nav>
                )}
                actions={
                  hasActions ? (
                    <>
                      {liveGame?.startable && liveGame.phase === "parado" && (
                        <>
                          <Button className="h-9 sm:h-10" onClick={() => send({ type: "game_start" })}>
                            <Play /> Jogar agora
                          </Button>
                          {/* Rodada 7: a Próxima começa o jogo; para seguir sem jogar, este botão. */}
                          <Button variant="outline" className="h-9 sm:h-10" onClick={() => send({ type: "goto", index: state.index + 1 })} disabled={!next}>
                            <SkipForward /> Pular o jogo
                          </Button>
                        </>
                      )}
                      {liveGame?.startable && liveGame.phase === "on" && (
                        <p className="flex h-9 items-center justify-center gap-2 rounded-md border border-gold/50 bg-gold/10 px-3 text-sm text-gold-bright sm:h-10" role="status">
                          <Trophy className="size-4" aria-hidden /> Jogo rodando · <span className={cn("tabular-nums", gameElapsed >= gameSecondsOf(getRoomGame(liveGame.id)) && "text-[#ffb98a]")}>{clock(gameElapsed)}</span> · {liveGame.players} jogando
                        </p>
                      )}
                      {canPodium && (
                        <Button variant="outline" className="h-9 border-gold/50 text-gold-bright sm:h-10" onClick={() => send({ type: "podium" })} title="Opcional: mostra o pódio no telão; Próxima segue direto">
                          <Trophy /> Mostrar pódio
                        </Button>
                      )}
                      {poll && (
                        <>
                          <Button
                            variant={pollState?.status === "open" ? "default" : "outline"}
                            className="h-9 sm:h-10"
                            onClick={() => send({ type: pollState?.status === "open" ? "close_poll" : "open_poll", pollId: poll.id })}
                          >
                            <Vote /> {pollState?.status === "open" ? "Fechar votação" : pollState?.status === "closed" ? "Reabrir votação" : "Abrir votação"}
                          </Button>
                          <Button
                            variant="outline"
                            className="h-9 sm:h-10"
                            disabled={!pollState}
                            onClick={() => pollState && send({ type: pollState.resultsVisible ? "hide_results" : "show_results", pollId: poll.id })}
                          >
                            {pollState?.resultsVisible ? <EyeOff /> : <BarChart3 />} {pollState?.resultsVisible ? "Ocultar resultado" : "Revelar resultado"}
                          </Button>
                        </>
                      )}
                      {scene.releases &&
                        (!released ? (
                          <Button className="h-9 sm:h-10" onClick={() => send({ type: "release", evidenceId: scene.releases! })}>
                            <Unlock /> Liberar pista
                          </Button>
                        ) : (
                          <Button className="h-9 sm:h-10" disabled={seal === "aberto"} onClick={() => send({ type: "cue", kind: "selo" })}>
                            <Hammer /> {seal === "aberto" ? "Selo aberto no telão" : "Quebrar selo no telão"}
                            {sealInfo && seal !== "aberto" && <span className="tabular-nums opacity-80">({sealInfo.opened}/{sealInfo.players})</span>}
                          </Button>
                        ))}
                      {scene.visual === "yard-train" && (
                        <>
                          <Button variant="outline" className="h-9 sm:h-10" onClick={() => send({ type: "cue", kind: "muro" })}>
                            <BrickWall /> Levantar o muro
                          </Button>
                          <Button variant="outline" className="h-9 sm:h-10" onClick={() => send({ type: "cue", kind: "trem" })}>
                            <TrainFront /> Passar o trem
                          </Button>
                        </>
                      )}
                    </>
                  ) : undefined
                }
                verse={verseBody()}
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
              {/* O versículo (palavra por palavra) logo abaixo do slide (autor, 08/12/2026). */}
              {verse && <div className="space-y-3 rounded-2xl border border-gold/30 bg-ink p-4">{verseBody()}</div>}

              {rubrica && (
                <p className="rounded-2xl border border-gold/50 bg-gold/10 px-4 py-2.5 text-sm text-sand">
                  <span className="font-semibold text-gold-bright">Folha de notas · {rubrica.points} pontos</span> · {rubrica.label}
                </p>
              )}

              {temaDoPainel && !remote && panorama}

              {(enfase || cnSlot) && (
                <div className="space-y-2 rounded-2xl border border-gold/30 bg-ink p-4">
                  {enfase && (
                    <p className="inline-flex flex-wrap items-center gap-x-2 rounded-xl border border-gold/50 bg-gold/10 px-3 py-1.5 text-sm text-sand">
                      <span className="font-semibold text-gold-bright">✦ Ênfase · {enfaseSeconds(enfase)} s</span>
                      {enfase.passos.length > 0 && <span>{enfase.passos.length} passos no Aprofundar</span>}
                    </p>
                  )}
                  {cnSlot && (
                    <p className="rounded-xl border border-gold/50 bg-gold/10 px-3 py-1.5 text-sm text-sand">
                      <span className="font-semibold text-gold-bright">Caráter e Natureza · 25 s</span> · junto, a sua revelação pessoal da semana {scene.overview?.week}
                    </p>
                  )}
                  {cnSlot && <CnEditor sequenceId={state.sequenceId} slotId={cnSlot.id} week={scene.overview?.week} />}
                </div>
              )}

              {/* Na apresentação por temas, o panorama do tema já traz os tópicos de cada imagem. */}
              {!temaDoPainel && <PresenterTopics scene={scene} />}


              <PresenterNotes notes={notes} sceneId={scene.id} sceneTitle={scene.title} />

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
        </div>

        <aside className="space-y-6">
          {/* O próximo slide, em cima da coluna da direita (autor, 08/12/2026: "o slide é mais importante"). */}
          {!remote && state.status === "running" && nextView && next && (
            <div className="hidden overflow-hidden rounded-2xl border border-gold/40 bg-ink xl:block">
              <p className="truncate px-3 py-2 text-xs uppercase tracking-[0.25em] text-gold">
                A seguir · <span className="normal-case tracking-normal text-parchment">{tituloNoPainel(next)}</span>
              </p>
              {/* Sem som: só a imagem do próximo slide. Sem isto, esta segunda prévia mandava a música parar. */}
              <div aria-hidden inert>
                <SilentSound.Provider value>
                  <ProjectorStage view={nextView} joinUrl={joinUrl} preview surface="proximo" />
                </SilentSound.Provider>
              </div>
            </div>
          )}
          <div className="rounded-2xl border border-border bg-ink p-4">
            <RehearsalTimer state={state} scenes={scenes} />
          </div>
          <nav aria-label="Roteiro da sequência" className="rounded-2xl border border-border bg-ink p-2">
            <SceneList scenes={scenes} state={state} hasNote={(id) => !!notes.notes[id]?.trim()} onGo={(i) => send({ type: "goto", index: i })} />
          </nav>
          <p className="text-xs leading-relaxed text-mist">
            A sua fala de cada tema fica no panorama do tema; o roteiro de estudo, na Área de preparação.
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
      <PopoverTrigger className={cn(buttonVariants({ variant: "outline", size: "lg" }))} aria-label="Controle no celular" title="Controle no celular">
        <QrCode /> <span className="hidden sm:inline">Controle no celular</span>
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

/** A lista de cenas: o roteiro do lado e o ícone "Lista de cenas" da barra (que abre centrada na cena atual). */
function SceneList({ scenes, state, hasNote, onGo, center = false }: { scenes: Scene[]; state: SessionState; hasNote: (sceneId: string) => boolean; onGo: (index: number) => void; center?: boolean }) {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (!center) return
    // Só rola a própria lista (nunca a página) até a cena atual, assim que o quadro aparece.
    let raf = 0
    let tries = 0
    const go = () => {
      const ol = list.current
      const li = ol?.querySelector<HTMLElement>("[aria-current]")
      if (!ol || !li) return
      if (ol.clientHeight === 0 && tries++ < 30) {
        raf = requestAnimationFrame(go)
        return
      }
      ol.scrollTop = li.offsetTop - ol.clientHeight / 2 + li.offsetHeight / 2
    }
    raf = requestAnimationFrame(go)
    return () => cancelAnimationFrame(raf)
  }, [center])
  return (
    <ol ref={list} className={cn("relative overflow-y-auto", center ? "max-h-[min(55vh,calc(var(--available-height)-2rem))]" : "max-h-[60dvh]")}>
      {scenes.map((s, i) => {
        const SCue = s.presenterCue ? CUE_ICON[s.presenterCue] : null
        const spent = state.timing.sceneMs[s.id]
        // Rodada 7: na apresentação por temas, a lista vai por semana; nas outras, por etapa.
        const semana = semanaDaCena(s.id)
        const newSemana = semana !== undefined && semana !== semanaDaCena(scenes[i - 1]?.id ?? "")
        const newEtapa = semana === undefined && s.overview?.etapa !== undefined && s.overview.etapa !== scenes[i - 1]?.overview?.etapa
        return (
          <li key={s.id}>
            {newSemana && <p className="px-3 pb-1 pt-3 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Semana {semana} · {getWeek(semana)?.title}</p>}
            {newEtapa && <p className="px-3 pb-1 pt-3 text-[0.65rem] uppercase tracking-[0.3em] text-gold">Etapa {s.overview!.etapa} · {getEtapa(s.overview!.etapa!)?.title}</p>}
            <button
              onClick={() => state.status === "running" && onGo(i)}
              disabled={state.status !== "running"}
              aria-current={i === state.index ? "step" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                i === state.index ? "bg-gold/15 text-parchment" : "text-mist hover:bg-navy-2 hover:text-parchment",
              )}
            >
              <span className="w-6 text-right font-mono text-xs tabular-nums text-mist">{i + 1}</span>
              <span className="flex-1 truncate">{tituloNoPainel(s)}</span>
              {s.optional && <span className="rounded-full border border-border px-1.5 text-[0.6rem] uppercase tracking-wider text-mist" title="Pode pular quando faltar tempo">opcional</span>}
              {s.game?.startable && <span className="text-xs" title="Tópico com jogo: aperte “Jogar agora” se quiser jogar">🎮</span>}
              {hasNote(s.id) && <NotebookPen className="size-3.5 shrink-0 text-sky-200" aria-label="Tem nota sua" />}
              {SCue && <SCue className="size-3.5 shrink-0 text-gold/80" />}
              <span className="w-12 text-right font-mono text-xs tabular-nums text-mist/70">
                {spent ? `${Math.round(spent / 1000)}s` : `~${Math.round(s.estimatedSeconds / 60)}m`}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
