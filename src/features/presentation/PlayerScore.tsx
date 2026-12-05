"use client"

import { Lock, Medal, Star } from "lucide-react"
import { motion } from "motion/react"
import { PONTOS_TEXTOS, PROGRESSO, metaShare } from "@/content/etapas/pontos"
import type { JourneyPoints, ProgressGame } from "@/domain/projection"
import { levelOf } from "@/domain/progress"
import { useFx } from "@/fx/useFx"
import { cn } from "@/lib/utils"

// Tela de pontos do celular (pedido do autor, 05/12/2026): como num jogo, a
// pessoa toca em "Pontos" e vê o total, a barra do nível ("quase chegando"),
// a meta e as conquistas de cada jogo. No celular em repouso, a etiqueta de
// pontos só aparece no ∞ e no 0 (e no ∞ da cruz).

const fmt = (n: number) => n.toLocaleString("pt-BR")
const MEDAL = ["", "text-[#f4d27a]", "text-[#d6dde6]", "text-[#d99a62]"]

/** A etiqueta do celular em repouso: só nos momentos do ∞ e do 0 (autor, 05/12/2026). */
export function PointsTag({ points }: { points?: JourneyPoints }) {
  if (points?.estado === "infinito") return <InfiniteCard />
  if (points?.estado === "zerado") {
    return (
      <div className="w-full max-w-xs space-y-1 rounded-3xl border border-white/20 bg-night/70 px-5 py-3 text-center" aria-label="Seus pontos: zero">
        <p className="text-5xl font-semibold leading-none tabular-nums text-parchment">0</p>
        <p className="font-display text-xl text-parchment">{PONTOS_TEXTOS.perdeu}</p>
        <p className="text-xs font-semibold tabular-nums text-[#ffb98a]">{PONTOS_TEXTOS.metaCurta}</p>
      </div>
    )
  }
  if (points?.estado === "restaurado") {
    return (
      <div className="w-full max-w-xs space-y-1 rounded-3xl border border-gold/70 bg-gold/10 px-5 py-3 text-center shadow-[0_0_36px_rgba(216,169,72,0.4)]" aria-label="Seus pontos: infinito">
        <p className="font-display text-5xl leading-none text-gold-bright">∞</p>
        <p className="font-display text-xl text-parchment">{PONTOS_TEXTOS.recuperou}</p>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sage">{PONTOS_TEXTOS.metaAlcancada}</p>
      </div>
    )
  }
  return null
}

/** Depois da Criação (jardim, árvore): o ∞ em destaque no celular (pedido do autor, 03/12/2026). */
export function InfiniteCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-xs space-y-1 rounded-3xl border border-gold/70 bg-gold/10 px-5 py-4 text-center shadow-[0_0_36px_rgba(216,169,72,0.4)]"
      aria-label="Seus pontos: infinito"
    >
      <p className="font-display text-6xl leading-none text-gold-bright">∞</p>
      <p className="font-display text-2xl text-parchment">{PONTOS_TEXTOS.infinito}</p>
      <p className="text-base text-sand">{PONTOS_TEXTOS.tudo}</p>
    </motion.div>
  )
}

/**
 * A barra do nível, como a barra de vida de um jogo, mas de pontos: o nível de
 * agora, o próximo e quanto falta. `from` é o total antes do último jogo (a
 * barra cresce dali até o total).
 */
export function LevelBar({ total, from, compact = false }: { total: number; from?: number; compact?: boolean }) {
  const fx = useFx()
  const level = levelOf(total)
  const before = from === undefined ? 0 : levelOf(from).n === level.n ? levelOf(from).share : 0
  const pct = `${Math.max(level.share * 100, level.share > 0 ? 3 : 0)}%`
  return (
    <div className="w-full space-y-1.5" role="meter" aria-valuemin={level.from} aria-valuemax={level.to ?? level.from} aria-valuenow={total} aria-label={PROGRESSO.nivel(level.n)}>
      <div className="flex items-center gap-2">
        <LevelBadge n={level.n} on compact={compact} />
        <div className={cn("relative flex-1 overflow-hidden rounded-full border border-gold/40 bg-black/50", compact ? "h-3" : "h-4")}>
          <motion.div
            className="absolute inset-y-0 left-0 overflow-hidden rounded-full bg-gradient-to-r from-[#b8862f] via-gold to-gold-bright shadow-[0_0_14px_rgba(244,210,122,0.6)]"
            initial={fx.motion ? { width: `${before * 100}%` } : false}
            animate={{ width: pct }}
            transition={{ duration: fx.motion ? 1.1 : 0, delay: fx.motion ? 0.25 : 0, ease: "easeOut" }}
          >
            {fx.motion && (
              <motion.span
                aria-hidden
                className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                initial={{ left: "-40%" }}
                animate={{ left: "120%" }}
                transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
              />
            )}
          </motion.div>
          {/* Marcas na barra, como nos jogos. */}
          <div aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0,transparent_calc(10%-1px),rgba(0,0,0,0.35)_calc(10%-1px),rgba(0,0,0,0.35)_10%)]" />
        </div>
        {level.to !== undefined && <LevelBadge n={level.n + 1} compact={compact} />}
      </div>
      <p className={cn("text-center tabular-nums", compact ? "text-xs text-sand" : "text-sm text-sand")}>
        {level.to === undefined ? (
          <span className="font-semibold text-gold-bright">{PROGRESSO.nivelMaximo}</span>
        ) : (
          PROGRESSO.falta(level.missing, level.n + 1)
        )}
      </p>
    </div>
  )
}

function LevelBadge({ n, on = false, compact }: { n: number; on?: boolean; compact: boolean }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-2 font-semibold leading-none tabular-nums",
        compact ? "size-8 text-sm" : "size-10 text-base",
        on ? "border-gold bg-gold/20 text-gold-bright shadow-[0_0_14px_rgba(216,169,72,0.5)]" : "border-white/20 bg-night/70 text-mist",
      )}
      aria-hidden
    >
      {n}
    </span>
  )
}

function Stars({ n, size = "size-4" }: { n: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} de 3 estrelas`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} className={cn(size, i <= n ? "fill-gold-bright text-gold-bright" : "text-white/20")} aria-hidden />
      ))}
    </span>
  )
}

/** O conteúdo da gaveta "Seus pontos". */
export function PlayerScore({ points, progress, relics }: { points?: JourneyPoints; progress: ProgressGame[]; relics?: React.ReactNode }) {
  const fx = useFx()
  const played = progress.filter((g) => g.status === "feito")
  const stars = played.reduce((n, g) => n + (g.stars ?? 0), 0)
  const podiums = played.filter((g) => g.place !== undefined && g.place <= 3).length
  const special = points?.estado === "infinito" || points?.estado === "restaurado"
  const total = points?.estado === "zerado" ? 0 : (points?.total ?? 0)
  return (
    <div className="space-y-4">
      {special && (
        <div className="flex justify-center">
          <PointsTag points={points} />
        </div>
      )}
      {!special && (
      <section className="rounded-3xl border border-gold/40 bg-night/70 p-4 text-center">
        {!points && <p className="py-3 text-sm text-mist">{PROGRESSO.antes}</p>}
        {points?.estado === "zerado" && (
          <>
            <p className="text-6xl font-semibold leading-none tabular-nums text-parchment">0</p>
            <p className="mt-2 font-display text-xl text-parchment">{PONTOS_TEXTOS.perdeu}</p>
            <p className="text-sm text-sand">{PONTOS_TEXTOS.trabalhar}</p>
          </>
        )}
        {points && !points.estado && (
          <>
            <motion.p
              className="text-6xl font-semibold leading-none tabular-nums text-gold-bright"
              initial={fx.motion ? { scale: 0.85, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1 }}
            >
              {fmt(points.total)}
            </motion.p>
            <p className="mt-1 text-xs uppercase tracking-[0.3em] text-mist">pontos</p>
            {points.place > 0 && <p className="mt-2 text-sm text-sand">{PROGRESSO.placar(points.place, points.players)}</p>}
          </>
        )}
        {points && (
          <div className="mt-4">
            <LevelBar total={total} />
          </div>
        )}
      </section>
      )}

      {points && (points.meta || points.estado === "restaurado") && (
        <section className="space-y-1.5 rounded-2xl border border-[#ffb98a]/30 bg-night/60 px-4 py-3">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-[#ffb98a]">{PONTOS_TEXTOS.metaCurta}</span>
            <span className="tabular-nums text-mist">{points.estado === "restaurado" ? "" : PROGRESSO.meta(total)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/50">
            <div
              className={cn("h-full rounded-full", points.estado === "restaurado" ? "bg-sage" : "bg-[#ffb98a]")}
              style={{ width: points.estado === "restaurado" ? "100%" : `${Math.max(metaShare(total) * 100, 0.8)}%` }}
            />
          </div>
          {points.estado === "restaurado" && <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sage">{PONTOS_TEXTOS.metaAlcancada}</p>}
        </section>
      )}

      <section className="grid grid-cols-3 gap-2 text-center">
        <Stat label={PROGRESSO.jogos} value={`${played.length}/${progress.length}`} />
        <Stat label={PROGRESSO.estrelas} value={`${stars}/${progress.length * 3}`} />
        <Stat label={PROGRESSO.podios} value={String(podiums)} />
      </section>

      {progress.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs uppercase tracking-[0.3em] text-gold">{PROGRESSO.conquistas}</h3>
          <ul className="grid grid-cols-2 gap-2">
            {progress.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </ul>
        </section>
      )}

      {relics && (
        <section className="space-y-2">
          <h3 className="text-xs uppercase tracking-[0.3em] text-gold">{PROGRESSO.reliquias}</h3>
          {relics}
        </section>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-night/60 px-2 py-2">
      <p className="text-lg font-semibold tabular-nums text-parchment">{value}</p>
      <p className="text-[0.65rem] uppercase tracking-[0.2em] text-mist">{label}</p>
    </div>
  )
}

function GameCard({ game }: { game: ProgressGame }) {
  if (game.status === "futuro") {
    return (
      <li className="flex min-h-[5.5rem] flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-night/50 p-2 text-center">
        <Lock className="size-5 text-mist/60" aria-hidden />
        <p className="text-xs text-mist">{game.etapa ? PROGRESSO.etapa(game.etapa) : ""}</p>
      </li>
    )
  }
  const medal = game.place !== undefined && game.place <= 3 ? game.place : 0
  return (
    <li
      className={cn(
        "relative flex min-h-[5.5rem] flex-col justify-between gap-1 rounded-2xl border p-2.5 text-left",
        game.status === "feito" && "border-gold/50 bg-gold/10",
        game.status === "agora" && "animate-pulse border-gold-bright/70 bg-gold/5",
        game.status === "nao-jogado" && "border-border bg-night/50",
      )}
    >
      <p className={cn("line-clamp-2 pr-6 text-sm leading-tight", game.status === "nao-jogado" ? "text-mist" : "text-parchment")}>{game.title}</p>
      {medal > 0 && (
        <span className="absolute right-1.5 top-1.5 flex flex-col items-center" aria-label={`${medal}º lugar neste jogo`}>
          <Medal className={cn("size-5", MEDAL[medal])} aria-hidden />
          <span className={cn("text-[0.6rem] font-semibold leading-none", MEDAL[medal])}>{medal}º</span>
        </span>
      )}
      {game.status === "feito" && (
        <div className="flex items-center justify-between gap-1">
          <Stars n={game.stars ?? 0} />
          <span className="text-xs font-semibold tabular-nums text-gold-bright">{fmt(game.points ?? 0)}</span>
        </div>
      )}
      {game.status === "agora" && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-bright">{PROGRESSO.agora}</p>}
      {game.status === "nao-jogado" && <p className="text-xs text-mist">{PROGRESSO.naoJogado}</p>}
    </li>
  )
}
