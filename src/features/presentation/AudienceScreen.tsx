"use client"

import { MonitorPlay, Pause } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { ConnectionStatus } from "@/components/story/ConnectionStatus"
import { DemoBadge } from "@/components/story/DemoBadge"
import { Button } from "@/components/ui/button"
import type { AudienceRoomApi, RoomMode } from "@/data/ports"
import { phoneFocus, type PhoneAction } from "@/domain/phone-action"
import { PROGRESSO } from "@/content/etapas/pontos"
import type { AudienceView, ClueView, JourneyPoints } from "@/domain/projection"
import { SEAL_TAPS, sealGameId } from "@/domain/session"
import { HAPTIC, vibrate } from "@/fx/haptics"
import { ParticleField } from "@/fx/ParticleField"
import { useStinger } from "@/fx/useSound"
import { useWakeLock } from "@/lib/useWakeLock"
import { cn } from "@/lib/utils"
import { useInventory } from "@/stores/inventory"
import { PhoneGame } from "../etapas/etapa-1/PhoneGame"
import { HajaLuzPhone } from "./Moments"
import { Achievements, PhoneDock, PhoneSheet, type DockPanel } from "./PhoneDock"
import { PlayerScore, PointsTag } from "./PlayerScore"
import { Counting, ResultsPhone, useFreshResults } from "./Podium"
import { PollResults } from "./PollResults"
import { SealedClue } from "./SealedClue"
import { getRoomGame } from "@/content/etapas/jogos"

/** Celular do público: sem cadastro, só apelido opcional. */
export function AudienceScreen({ room, mode, code }: { room: AudienceRoomApi & { error?: string | null }; mode: RoomMode; code: string }) {
  const { view, joined, link } = room
  const [nickname, setNickname] = useState("")
  const [busy, setBusy] = useState(false)
  const stinger = useStinger()
  const inventoryScope = `sala-${code}`
  const [inventory, dispatchInventory] = useInventory(inventoryScope)
  const [panel, setPanel] = useState<DockPanel | null>(null)
  // A bolinha no botão "Pontos" acende quando os pontos mudam e apaga quando a pessoa abre.
  const points = view?.me?.points
  const pointsKey = points ? `${points.estado ?? ""}:${points.total}` : ""
  const [seenPoints, setSeenPoints] = useState("")
  const openPanel = (p: DockPanel) => {
    if (p === "pontos") setSeenPoints(pointsKey)
    setPanel(p)
  }
  const [results, closeResults, counting] = useFreshResults(joined ? view?.results : undefined)
  // Selos quebrados neste aparelho (o servidor confirma depois; a pista abre na hora).
  const [brokenHere, setBrokenHere] = useState<string[]>([])
  const knot = view?.scene?.overview?.role === "versiculo" ? view.scene.overview.knot : undefined
  // O primeiro versículo do plano (Gn 3:15) entrega a relíquia da semente.
  useEffect(() => {
    if (knot === 1) dispatchInventory({ type: "relic", id: "semente" })
  }, [knot, dispatchInventory])

  const join = async () => {
    setBusy(true)
    const err = await room.join(nickname.trim() || undefined)
    setBusy(false)
    if (err) toast.error(err)
  }

  const vote = async (pollId: string, optionId: string) => {
    vibrate(HAPTIC.vote)
    stinger("vote")
    const err = await room.vote(pollId, optionId)
    if (err) toast.error(err)
  }

  const { play } = room
  const breakSeal = useCallback(
    (evidenceId: string) => {
      setBrokenHere((ids) => (ids.includes(evidenceId) ? ids : [...ids, evidenceId]))
      void play(sealGameId(evidenceId), SEAL_TAPS, true)
    },
    [play],
  )
  const isBroken = (c: ClueView) => c.broken || brokenHere.includes(c.evidenceId)

  const scene = view?.scene
  const poll = scene?.poll
  const canVote = poll?.status === "open"
  // Só aparece o que a pessoa tem para fazer; fora disso, o celular descansa e o telão manda.
  const focus = phoneFocus(view ?? null, brokenHere)
  const idle = !focus.game && !focus.clue && !focus.poll && !focus.light
  // A tela não apaga durante a sala (como um vídeo tocando), para estar pronta na hora da ação.
  useWakeLock(joined && !!view && view.status !== "ended")
  const turn = useTurnSignal(focus.todo, scene?.id)
  const fimDoJogo = useFimDoJogo(scene)
  // A pista da cena atual aparece em destaque; o Arquivo guarda as outras.
  const featured = scene?.clueId ? view?.clues.find((c) => c.evidenceId === scene.clueId) : undefined
  const archive = view?.clues.filter((c) => c.evidenceId !== featured?.evidenceId) ?? []
  const opened = archive.filter((c) => c.status === "aberta" && isBroken(c))
  const sealed = archive.filter((c) => !(c.status === "aberta" && isBroken(c)))

  return (
    // Tela fixa, como um app: só o miolo rola (na vertical); o resto fica parado.
    <div className="fixed inset-0 flex flex-col overflow-hidden overscroll-none bg-night" style={{ ["--illumination" as string]: 0.35 }}>
      <div className="stage-glow pointer-events-none absolute inset-0" />
      <ParticleField preset="stars" density={0.4} intensity={0.4} className="absolute" />

      <header className="relative z-10 flex shrink-0 items-center justify-between px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div>
          <p className="font-display text-lg tracking-[0.18em] text-parchment">BÍBLIA</p>
          <p className="text-xs tracking-widest text-mist">Sala {code}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {mode === "demo" && <DemoBadge />}
          <ConnectionStatus state={link} />
        </div>
      </header>

      <main id="conteudo" className="relative z-10 min-h-0 w-full flex-1 touch-pan-y overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="mx-auto flex min-h-full max-w-md flex-col gap-6 px-4 pb-4">
        {room.error && !view && <p className="rounded-xl border border-rose/40 bg-rose/10 p-4 text-rose">{room.error}</p>}

        {view?.status === "ended" && !joined && (
          <section className="glass rounded-3xl p-6 text-center">
            <p className="font-display text-3xl text-gold-bright">Obrigado por investigar!</p>
            <p className="mt-2 text-sm text-mist">A sala foi encerrada e os dados de participação foram apagados.</p>
          </section>
        )}

        {!joined && view?.status !== "ended" && !(room.error && !view) && (
          <section className="glass space-y-4 rounded-3xl p-5">
            <h1 className="font-display text-3xl text-parchment">Entrar na investigação</h1>
            <p className="text-sm text-mist">Sem cadastro. O apelido é opcional e pode aparecer no pódio dos jogos, no telão.</p>
            <label className="block space-y-1.5">
              <span className="text-xs uppercase tracking-widest text-mist">Apelido (opcional)</span>
              <input
                value={nickname}
                onChange={(e) => setNickname(e.target.value.slice(0, 24))}
                maxLength={24}
                autoComplete="off"
                className="h-12 w-full rounded-xl border border-input bg-night/70 px-4 text-lg text-parchment focus:border-gold"
                placeholder="Como quer ser chamado?"
              />
            </label>
            <Button size="lg" className="h-14 w-full rounded-full text-lg" onClick={join} disabled={busy || !view}>
              Entrar
            </Button>
          </section>
        )}

        {joined && view && (
          <>
            {view.status === "lobby" && (
              <section className="glass rounded-3xl p-6 text-center">
                <p className="font-display text-3xl text-parchment">Você está dentro{view.me?.nickname ? `, ${view.me.nickname}` : ""}.</p>
                <p className="mt-2 text-mist">A investigação começa em instantes. Fique de olho no telão: quando for a sua vez, este celular mostra o que fazer.</p>
              </section>
            )}

            {view.status === "running" && scene && idle && <PhoneRest paused={view.paused} points={view.me?.points} />}

            {view.status === "running" && scene && !idle && (
              <section className={cn("flex flex-col gap-4", focus.game && "flex-1")} aria-live="polite">
                <AnimatePresence>{turn && <TurnBanner key={turn.key} action={turn.action} />}</AnimatePresence>
                {focus.game && <PhoneGame game={scene.game!} line={scene.overview?.stageLine} scope={inventoryScope} play={room.play} />}
                {focus.clue && featured && <SealedClue key={featured.evidenceId} clue={featured} broken={isBroken(featured)} onBroken={() => breakSeal(featured.evidenceId)} featured />}

                {focus.poll && poll && (
                  <div className="glass space-y-3 rounded-3xl p-4">
                    {canVote && !poll.resultsVisible ? (
                      <>
                        <p className="font-display text-2xl text-parchment">{poll.question}</p>
                        <div className="grid gap-2" role="group" aria-label={poll.question}>
                          {poll.options.map((o) => (
                            <motion.button
                              key={o.id}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => vote(poll.id, o.id)}
                              aria-pressed={poll.myVote === o.id}
                              className={cn(
                                "min-h-14 rounded-2xl border px-4 py-3 text-left text-lg transition-colors",
                                poll.myVote === o.id ? "border-gold bg-gold/20 text-parchment shadow-[0_0_24px_rgba(216,169,72,0.3)]" : "border-border bg-night/70 text-parchment/90",
                              )}
                            >
                              {o.label}
                            </motion.button>
                          ))}
                        </div>
                        <p className="text-xs text-mist">{poll.myVote ? "Voto registrado. Você pode mudar enquanto a votação estiver aberta." : "Toque para votar."}</p>
                      </>
                    ) : (
                      <PollResults poll={poll} size="phone" />
                    )}
                  </div>
                )}

                {focus.light && (
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    disabled={view.me?.lit}
                    onClick={async () => {
                      vibrate(HAPTIC.light)
                      stinger("light")
                      await room.light()
                    }}
                    className={cn(
                      "relative h-40 w-full overflow-hidden rounded-3xl border text-xl font-semibold transition-all",
                      view.me?.lit ? "border-gold bg-[radial-gradient(circle,#fff6d8,#f4d27a_35%,#d8a948_70%)] text-night shadow-[0_0_60px_rgba(244,210,122,0.6)]" : "border-gold/50 bg-night/70 text-gold-bright",
                    )}
                  >
                    {view.me?.lit ? "Sua luz está acesa" : "Acender minha luz"}
                  </motion.button>
                )}
              </section>
            )}

            {view.status === "ended" && (
              <section className="glass rounded-3xl p-6 text-center">
                <p className="font-display text-3xl text-gold-bright">Obrigado por investigar!</p>
                <p className="mt-2 text-sm text-mist">A sala foi encerrada e os dados de participação foram apagados. Suas pistas e relíquias ficam nos ícones abaixo, só nesta tela.</p>
              </section>
            )}

          </>
        )}
        </div>
      </main>

      {joined && view && (
        <>
          <PhoneDock
            newPoints={!!pointsKey && pointsKey !== seenPoints}
            clues={archive.length}
            fresh={archive.some((c) => c.status === "aberta" && !isBroken(c))}
            onOpen={openPanel}
          />
          <PhoneSheet title={PROGRESSO.titulo} open={panel === "pontos"} onClose={() => setPanel(null)}>
            <PlayerScore points={view.me?.points} progress={view.me?.progress ?? []} relics={<Achievements inventory={inventory} bar={false} />} />
          </PhoneSheet>
          <PhoneSheet title="Seu arquivo" open={panel === "arquivo"} onClose={() => setPanel(null)}>
            {archive.length === 0 && <p className="py-6 text-center text-sm text-mist">As pistas que você ganhar ficam guardadas aqui.</p>}
            {/* Na ordem do trilho (1º, 2º, 3º…): o selo quebrado abre no mesmo lugar, sem pular para o fim da lista. */}
            {[...sealed, ...opened].sort((a, b) => a.trail.n - b.trail.n).map((c) => (
              <SealedClue key={c.evidenceId} clue={c} broken={isBroken(c)} onBroken={() => breakSeal(c.evidenceId)} />
            ))}
          </PhoneSheet>
        </>
      )}

      <AnimatePresence>
        {view?.paused && view.status === "running" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2 bg-navy/95 py-3 text-sm text-mist backdrop-blur">
            <Pause className="size-4 text-gold" aria-hidden /> Pausa
          </motion.div>
        )}
        {counting && <Counting key="contando" size="phone" />}
        {results && <ResultsPhone key={results.key} results={results} onClose={closeResults} />}
        {view?.moment?.kind === "haja-luz" && <HajaLuzPhone key={view.moment.startedAt} startedAt={view.moment.startedAt} myOrder={view.moment.myOrder} total={view.moment.total} />}
        {fimDoJogo && <FimDoJogo key="fim-do-jogo" title={fimDoJogo.title} value={fimDoJogo.value} />}
      </AnimatePresence>
    </div>
  )
}

const TURN_TEXT: Record<PhoneAction, string> = {
  jogo: "Hora do jogo!",
  votar: "Hora de votar!",
  selo: "Quebre o selo!",
  luz: "Acenda a sua luz!",
  reliquia: "Hora da relíquia!",
}

/**
 * Autor (09/12/2026): "só se eu passar o slide é que acaba. E aí no celular dele vai aparecer a
 * pontuação uns 3 segundos e depois segue para o próximo slide". Vale para os jogos ao vivo.
 */
function useFimDoJogo(scene: AudienceView["scene"] | undefined) {
  const [ultimo, setUltimo] = useState<{ id: string; title: string; value: number } | null>(null)
  const [fim, setFim] = useState<{ title: string; value: number } | null>(null)
  const g = scene?.game?.startable ? scene.game : undefined
  if (g?.mine && (ultimo?.id !== g.id || ultimo?.value !== g.mine.value)) setUltimo({ id: g.id, title: getRoomGame(g.id)?.title ?? "", value: g.mine.value })
  if (ultimo && ultimo.id !== g?.id) {
    setUltimo(null)
    setFim({ title: ultimo.title, value: ultimo.value })
  }
  useEffect(() => {
    if (!fim) return
    const t = setTimeout(() => setFim(null), 3000)
    return () => clearTimeout(t)
  }, [fim])
  return fim
}

function FimDoJogo({ title, value }: { title: string; value: number }) {
  return (
    <motion.div
      role="status"
      className="fixed inset-0 z-50 grid place-items-center bg-night/95 p-6 text-center backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-gold">Fim do jogo · {title}</p>
        <p className="font-display text-7xl leading-none text-gold-bright tabular-nums">{value}</p>
        <p className="text-lg text-parchment">Sua pontuação</p>
      </div>
    </motion.div>
  )
}

/** Quando abre uma ação, o celular vibra e mostra "É a sua vez" por alguns segundos. */
function useTurnSignal(todo: PhoneAction | null, sceneId: string | undefined) {
  const key = todo ? `${sceneId}:${todo}` : null
  const [expired, setExpired] = useState<string | null>(null)
  useEffect(() => {
    if (!key) return
    vibrate(HAPTIC.turn)
    const t = setTimeout(() => setExpired(key), 4000)
    return () => clearTimeout(t)
  }, [key])
  return todo && key && expired !== key ? { action: todo, key } : null
}

function TurnBanner({ action }: { action: PhoneAction }) {
  return (
    <motion.p
      role="status"
      initial={{ opacity: 0, y: -12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, height: 0, marginBottom: -16 }}
      className="rounded-2xl border border-gold/60 bg-gold/15 px-4 py-3 text-center font-display text-2xl text-gold-bright shadow-[0_0_30px_rgba(216,169,72,0.35)]"
    >
      É a sua vez · {TURN_TEXT[action]}
    </motion.p>
  )
}

/** Celular em repouso: nada para fazer agora, a atenção vai para o telão. */
function PhoneRest({ paused, points }: { paused: boolean; points?: JourneyPoints }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center" aria-live="polite">
      <motion.div
        animate={{ opacity: [0.45, 0.9, 0.45] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        className="grid size-20 place-items-center rounded-full border border-gold/30 bg-night/60"
      >
        {paused ? <Pause className="size-9 text-gold/80" aria-hidden /> : <MonitorPlay className="size-9 text-gold/80" aria-hidden />}
      </motion.div>
      <p className="font-display text-3xl text-parchment">{paused ? "Pausa" : "Olhe para o telão"}</p>
      <p className="max-w-xs text-sm text-mist">{paused ? "Já voltamos. Fique por perto." : "Quando for a sua vez, este celular vibra e mostra o que fazer."}</p>
      <PointsTag points={points} />
    </section>
  )
}
