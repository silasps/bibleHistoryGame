"use client"

import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import { fetchConnectionSynthesis } from "@/app/actions/synthesis"
import { TRILHO } from "@/content/overview/trilho"
import type { SealInfo } from "@/domain/projection"
import { GoldThread } from "@/fx/GoldThread"
import { SealBreak } from "@/fx/SealBreak"
import { useFx } from "@/fx/useFx"
import { coroDaPista } from "@/content/overview/destaques"

interface Props {
  seal: "fechado" | "liberado" | "aberto"
  info?: SealInfo
  /** A referência, depois da liberação. */
  refs?: string[]
  /** Pista liberada: com o selo aberto, o telão mostra o PRD do autor (decisão dele, 03/12/2026). */
  evidenceId?: string
  /** Prévia no painel do apresentador: o PRD não aparece ali (só como texto oculto, no ícone "PRD"). */
  hideText?: boolean
}

/** O texto do PRD do autor da pista (só os parágrafos dele; o versículo já veio no slide anterior). */
function usePrdText(evidenceId: string | undefined, enabled: boolean) {
  const [text, setText] = useState<{ id: string; blocks: string[] } | null>(null)
  useEffect(() => {
    if (!enabled || !evidenceId || text?.id === evidenceId) return
    let alive = true
    fetchConnectionSynthesis(evidenceId)
      .then((res) => {
        if (alive && res.ok) setText({ id: evidenceId, blocks: res.synthesis.blocks.filter((b) => b.kind === "resumo_autor").map((b) => b.text) })
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [evidenceId, enabled, text?.id])
  return text && text.id === evidenceId ? text.blocks : []
}

/**
 * Selo da pista no telão. Fechado: selo e dica. Liberado: o público quebra o
 * seu no celular e o selo do telão racha junto. Aberto: só a referência.
 */
export function StageSeal({ seal, info, refs, evidenceId, hideText = false }: Props) {
  const fx = useFx()
  const open = seal === "aberto"
  const prd = usePrdText(evidenceId, open && !hideText)
  const total = prd.join(" ").length
  // Letras maiores (autor, 08/12/2026: no projetor da sala, tudo ficou pequeno).
  const prdSize = total > 420 ? "text-[2.25cqw]" : total > 260 ? "text-[2.65cqw]" : "text-[3.1cqw]"
  const share = info && info.players > 0 ? Math.min(1, info.opened / info.players) : 0
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[6cqw] text-center">
      {open && <GoldThread className="absolute inset-0 h-full w-full" d="M -20 640 C 300 300 520 760 800 450 S 1300 120 1620 300" duration={4} />}
      {info && (
        <p className="relative text-[1.6cqw] font-semibold uppercase tracking-[0.45em] text-gold [text-shadow:0_0_1.5cqw_rgba(0,0,0,0.9)]">{TRILHO.selo(info.trail.n)}</p>
      )}
      <SealBreak
        open={open}
        hint={info?.hint}
        cracks={seal === "liberado" ? share : 0}
        ready={seal === "liberado"}
        sealClassName="size-[19cqw]"
        hintClassName="max-w-[64cqw] text-[2.8cqw] leading-tight [text-shadow:0_0.2cqw_1.5cqw_rgba(0,0,0,0.9)]"
        className="relative mt-[1cqw]"
      >
        {refs && <p className={`font-display text-gold-bright [text-shadow:0_0_3cqw_rgba(216,169,72,0.6)] ${prd.length ? "text-[3.4cqw]" : "text-[5cqw]"}`}>{refs.join(" · ")}</p>}
        {prd.length > 0 && (
          <motion.div initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="relative z-10 mx-auto mt-[1.4cqh] max-w-[86cqw] space-y-[1.2cqh] rounded-[1.6cqw] border border-gold/30 bg-night/90 px-[3cqw] py-[2cqh] shadow-[0_0_4cqw_rgba(0,0,0,0.7)] backdrop-blur">
            <p className="text-[1.7cqw] font-semibold uppercase tracking-[0.3em] text-gold">Plano Redentor de Deus</p>
            {prd.map((t) => (
              <p key={t} className={`font-display leading-snug text-parchment [text-wrap:balance] [text-shadow:0_0.2cqw_1.5cqw_rgba(0,0,0,0.9)] ${prdSize}`}>
                {t}
              </p>
            ))}
          </motion.div>
        )}
        {open && hideText && evidenceId && <p className="mt-[1.4cqh] text-[1.8cqw] text-mist">O texto do PRD aparece no telão · aqui, só no ícone “PRD”</p>}
        {/* Autor (09/12/2026): o coro de cada pista, depois do PRD ("Eu vou vencer!"; depois de Jesus, "Ele venceu!"). */}
        {open && info?.trail && coroDaPista(info.trail.n) && (
          <motion.p
            initial={fx.motion ? { opacity: 0, scale: 0.9 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: fx.motion ? 2.2 : 0 }}
            className="mt-[2.6cqh] font-display text-[4.6cqw] font-semibold leading-none text-gold-bright [text-shadow:0_0_3cqw_rgba(244,210,122,0.5)]"
          >
            {coroDaPista(info.trail.n)}
          </motion.p>
        )}
      </SealBreak>
      <AnimatePresence>
        {seal === "liberado" && info && (
          <motion.div
            key="contagem"
            initial={fx.motion ? { opacity: 0, y: 20 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative mt-[1.5cqw] w-[38cqw] space-y-[0.8cqw]"
          >
            <p className="font-display text-[2.6cqw] italic text-gold-bright [text-shadow:0_0_2cqw_rgba(0,0,0,0.9)]">{TRILHO.telaoToque}</p>
            <div className="h-[0.7cqw] overflow-hidden rounded-full bg-gold/20">
              <motion.div className="h-full rounded-full bg-gold-bright shadow-[0_0_1cqw_#f4d27a]" initial={false} animate={{ width: `${share * 100}%` }} transition={{ duration: 0.5 }} />
            </div>
            <p className="text-[1.6cqw] tabular-nums text-sand">{TRILHO.telaoContagem(info.opened, info.players)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
