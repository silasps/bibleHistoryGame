"use client"

import { motion } from "motion/react"
import { useEffect, useState } from "react"
import { gameSecondsOf, getRoomGame } from "@/content/etapas/jogos"
import type { GameView } from "@/domain/projection"
import { useFx } from "@/fx/useFx"
import { formatScore } from "../../presentation/Podium"

const MEDAL = ["🥇", "🥈", "🥉"]

/** Segundos desde o início do jogo (atualiza a cada meio segundo). */
export function useElapsed(startedAt?: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!startedAt) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [startedAt])
  return startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

/**
 * Telão: o jogo é uma PARADA (Rodada 6: no teste, quem jogava não conseguia
 * ouvir a fala). O tópico escurece e o jogo fica no centro: relógio, quem está
 * jogando e o pódio ao vivo.
 */
export function LiveGameCard({ game }: { game: GameView }) {
  const fx = useFx()
  const def = getRoomGame(game.id)
  const elapsed = useElapsed(game.phase === "on" ? game.startedAt : undefined)
  const over = elapsed >= gameSecondsOf(def)
  return (
    <motion.div
      className="absolute inset-0 z-10 grid place-items-center bg-night/75 backdrop-blur-[3px]"
      initial={fx.motion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
    >
      <motion.aside
        initial={fx.motion ? { opacity: 0, scale: 0.92 } : false}
        animate={{ opacity: 1, scale: 1 }}
        className="w-[48cqw] rounded-[2cqw] border border-gold/55 bg-night/90 p-[2.4cqw] shadow-[0_0_6cqw_rgba(216,169,72,0.25)]"
        aria-label="Jogo ao vivo"
      >
        <div className="flex items-baseline justify-between gap-[1.4cqw]">
          <p className="min-w-0 truncate font-display text-[3cqw] text-gold-bright">▶ {def?.title ?? "Jogo"}</p>
          <p className={`shrink-0 text-[3cqw] font-semibold tabular-nums ${over ? "text-[#ffb98a]" : "text-parchment"}`}>{clock(elapsed)}</p>
        </div>
        <p className="mt-[0.6cqw] text-[1.8cqw] text-sand">
          Jogue no celular · {game.players} jogando · {game.done} {game.done === 1 ? "terminou" : "terminaram"}
        </p>
        {game.top && game.top.length > 0 && (
          <ol className="mt-[1.2cqw] space-y-[0.5cqw]">
            {game.top.map((e) => (
              <motion.li key={e.name} layout className="flex items-center gap-[1cqw] text-[2.2cqw]">
                <span aria-hidden>{MEDAL[e.place - 1]}</span>
                <span className="min-w-0 flex-1 truncate text-parchment">{e.name}</span>
                <span className="shrink-0 tabular-nums text-gold-bright">{formatScore(e.value, game.max)}</span>
              </motion.li>
            ))}
          </ol>
        )}
      </motion.aside>
    </motion.div>
  )
}
