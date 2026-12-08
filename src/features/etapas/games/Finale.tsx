"use client"

import { motion } from "motion/react"
import { useEffect } from "react"
import type { EtapaRelic } from "@/content/etapas/jogos"
import { formatRef } from "@/content/refs"
import { withBonus, type ScoreLine } from "@/domain/score"
import { HAPTIC, vibrate } from "@/fx/haptics"
import { useFx } from "@/fx/useFx"
import { useStinger } from "@/fx/useSound"
import { RelicIcon } from "../etapa-1/art"

type Ref = Parameters<typeof formatRef>[0]

/**
 * Fim do minijogo: o desfecho do relato, a conta dos pontos (quantidades e o
 * tempo que sobrou) e a relíquia da etapa.
 */
export function Finale({
  label,
  refs,
  relic,
  note,
  score,
  conta,
  leftMs,
}: {
  label: string
  refs: Ref
  relic: EtapaRelic
  note?: { label: string; ref: Ref }
  score?: number
  /** As quantidades do jogo; o bônus de tempo entra sozinho para a conta bater. */
  conta?: ScoreLine[]
  leftMs?: number
}) {
  const fx = useFx()
  const stinger = useStinger()
  useEffect(() => {
    vibrate(HAPTIC.seal)
    stinger("reveal")
  }, [stinger])
  return (
    <motion.div
      initial={fx.motion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 z-30 grid place-items-center bg-black/35 p-6 text-center"
      role="status"
    >
      <div className="space-y-4">
        <p className="font-display text-3xl leading-tight text-parchment [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]">{label}</p>
        <p className="text-sm text-sand [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]">{formatRef(refs, "long")}</p>
        {note && (
          <p className="font-display text-xl text-gold-bright [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]">
            {note.label} <span className="text-xs text-sand">· {formatRef(note.ref, "long")}</span>
          </p>
        )}
        {score !== undefined && conta && <Conta lines={withBonus(conta, score, leftMs)} total={score} />}
        {score !== undefined && !conta && <p className="text-base font-semibold tabular-nums text-parchment">Você fez {score.toLocaleString("pt-BR")} pontos</p>}
        <motion.p
          initial={fx.motion ? { opacity: 0, scale: 0.85 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold/60 bg-night/70 px-4 py-2 text-sm font-semibold text-gold-bright backdrop-blur-[3px]"
        >
          <RelicIcon id={relic.art} fallback="✦" className="size-7" /> Relíquia: {relic.label}
        </motion.p>
      </div>
    </motion.div>
  )
}

const pts = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("pt-BR")}`

/** A conta: cada quantidade com os seus pontos e o total. */
function Conta({ lines, total }: { lines: ScoreLine[]; total: number }) {
  return (
    <dl className="mx-auto w-full max-w-xs space-y-1 rounded-2xl border border-gold/40 bg-night/60 px-4 py-3 text-sm tabular-nums backdrop-blur-[3px]">
      {lines.map((l) => (
        <div key={l.label} className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 truncate text-left text-sand">{l.label}</dt>
          <dd className={l.points < 0 ? "shrink-0 text-[#ff8576]" : "shrink-0 text-parchment"}>{pts(l.points)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-3 border-t border-gold/30 pt-1 text-base font-semibold">
        <dt className="text-gold-bright">Total</dt>
        <dd className="text-gold-bright">{total.toLocaleString("pt-BR")} pts</dd>
      </div>
    </dl>
  )
}
