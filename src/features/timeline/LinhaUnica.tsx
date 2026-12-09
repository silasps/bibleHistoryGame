"use client"

import { AnimatePresence, motion } from "motion/react"
import { useMemo } from "react"
import { ITEM_COLORS } from "@/components/art/ItemArt"
import { LINHA_FINAL } from "@/content/overview/fechamento"
import { pontosItens } from "@/content/overview/linha"
import { useFx } from "@/fx/useFx"

// A linha do tempo inteira em destaque (Rodada 6, pedido do autor):
// - "vazia": no começo da história, só a linha se desenhando, sem texto;
// - "final": no fim, todos os tópicos da apresentação em pontos minúsculos,
//   Jesus em destaque, a.C. e d.C., e o ponto de hoje.
// A posição é pela ORDEM da apresentação, não pela escala dos anos.

const AXIS_Y = 46
const LEFT = 4
/** Onde termina a história bíblica; dali até "hoje", o trecho tracejado. */
const BIBLE_END = 80
const TODAY = 95
/** Pontos com nome no zoom out (rótulos que já estão na linha do tempo). Os outros ficam só como ponto. */
const MARCOS = new Set(["criacao", "abraao", "moises", "davi", "queda-jerusalem", "pentecostes", "patmos"])
const JESUS = "jesus"

export function LinhaUnica({ variant, pontos = [], depth = [] }: { variant: "vazia" | "final"; pontos?: readonly string[]; depth?: readonly string[] }) {
  const fx = useFx()
  const items = useMemo(() => pontosItens(pontos), [pontos])
  const n = items.length
  const x = (i: number) => (n > 1 ? LEFT + (i / (n - 1)) * (BIBLE_END - LEFT) : LEFT)
  const jesusAt = items.findIndex((i) => i.id === JESUS)
  const jx = jesusAt >= 0 ? x(jesusAt) : undefined
  const draw = { duration: fx.motion ? 2.6 : 0, ease: "easeInOut" as const }
  const final = variant === "final"
  // Rótulos dos marcos alternam acima e abaixo da linha, para não se sobreporem.
  const acima = useMemo(() => new Set(items.filter((i) => MARCOS.has(i.id)).filter((_, k) => k % 2 === 0).map((i) => i.id)), [items])

  return (
    <div className="absolute inset-0 overflow-hidden bg-night [container-type:size]">
      <div className="stage-glow absolute inset-0" style={{ ["--illumination" as string]: final ? 0.4 : 0.25 }} />
      {/* A linha cresce da esquerda para a direita (transform, sem tracejado do SVG). */}
      <motion.div
        aria-hidden
        className="absolute origin-left rounded-full bg-gradient-to-r from-[#a47551] via-[#d8a948] to-[#f4d27a]"
        style={{
          left: `${LEFT - 2}%`,
          width: `${(final ? BIBLE_END : TODAY) - LEFT + 2}%`,
          top: `${AXIS_Y}%`,
          height: final ? "0.32cqh" : "0.42cqh",
          marginTop: final ? "-0.16cqh" : "-0.21cqh",
          boxShadow: "0 0 1.6cqh rgba(244,210,122,0.55)",
        }}
        initial={fx.motion ? { scaleX: 0 } : false}
        animate={{ scaleX: 1 }}
        transition={draw}
      />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {!final && (
          <motion.path
            d={`M ${TODAY - 0.8} ${AXIS_Y - 2.4} L ${TODAY + 0.6} ${AXIS_Y} L ${TODAY - 0.8} ${AXIS_Y + 2.4}`}
            fill="none"
            stroke="#f4d27a"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            initial={fx.motion ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ delay: fx.motion ? 2.4 : 0 }}
          />
        )}
        {final && (
          <>
            {/* Do fim do Novo Testamento até hoje: tracejado. */}
            <motion.line
              x1={BIBLE_END + 1}
              y1={AXIS_Y}
              x2={TODAY}
              y2={AXIS_Y}
              stroke="#d8a948"
              strokeOpacity={0.7}
              strokeWidth={2}
              strokeDasharray="6 7"
              vectorEffect="non-scaling-stroke"
              initial={fx.motion ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ delay: fx.motion ? 2.6 : 0, duration: 0.8 }}
            />
            {jx !== undefined && (
              <>
                {/* a.C. e d.C.: chaves embaixo da linha, divididas em Jesus. */}
                <path d={`M ${LEFT} ${AXIS_Y + 7} L ${LEFT} ${AXIS_Y + 9} L ${jx - 1.2} ${AXIS_Y + 9} L ${jx - 1.2} ${AXIS_Y + 7}`} fill="none" stroke="#9aa3b8" strokeOpacity={0.6} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                <path d={`M ${jx + 1.2} ${AXIS_Y + 7} L ${jx + 1.2} ${AXIS_Y + 9} L ${BIBLE_END} ${AXIS_Y + 9} L ${BIBLE_END} ${AXIS_Y + 7}`} fill="none" stroke="#9aa3b8" strokeOpacity={0.6} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
              </>
            )}
          </>
        )}
      </svg>

      {final &&
        items.map((item, i) => {
          const isJesus = i === jesusAt
          const named = MARCOS.has(item.id)
          const up = acima.has(item.id)
          // Jesus: luz clara no telão escuro; no telão claro, dourado (--ponto-jesus em globals.css).
          const color = isJesus ? "var(--ponto-jesus)" : ITEM_COLORS[item.color]
          return (
            <motion.div
              key={item.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x(i)}%`, top: `${AXIS_Y}%` }}
              initial={fx.motion ? { opacity: 0, scale: 0 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: fx.motion ? 0.3 + (i / n) * 2.3 : 0, type: "spring", stiffness: 260, damping: 18 }}
            >
              <span
                className={isJesus ? "block size-[2.8cqw] rounded-full" : "block size-[0.85cqw] rounded-full"}
                style={{
                  background: color,
                  boxShadow: isJesus ? "0 0 2.4cqw 0.9cqw rgba(244,210,122,0.75)" : `0 0 0.6cqw ${color}88`,
                }}
                aria-hidden
              />
              {(named || isJesus) && (
                <span
                  className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-display leading-none ${isJesus ? "bottom-[3.6cqw] text-[3.2cqw] font-semibold text-gold-bright [text-shadow:0_0_2cqw_rgba(244,210,122,0.6)]" : up ? "bottom-[2cqw] text-[1.45cqw] text-parchment/85" : "top-[2cqw] text-[1.45cqw] text-parchment/85"}`}
                >
                  {item.label}
                </span>
              )}
            </motion.div>
          )
        })}

      {final && jx !== undefined && (
        <motion.div initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: fx.motion ? 2.8 : 0 }}>
          <p className="absolute -translate-x-1/2 whitespace-nowrap text-[1.6cqw] font-semibold tracking-wide text-sand" style={{ left: `${(LEFT + jx) / 2}%`, top: `${AXIS_Y + 10.5}%` }}>
            {LINHA_FINAL.antes}
          </p>
          <p className="absolute -translate-x-1/2 whitespace-nowrap text-[1.6cqw] font-semibold tracking-wide text-sand" style={{ left: `${(jx + BIBLE_END) / 2}%`, top: `${AXIS_Y + 10.5}%` }}>
            {LINHA_FINAL.depois}
          </p>
        </motion.div>
      )}

      {final && (
        <motion.div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${TODAY}%`, top: `${AXIS_Y}%` }}
          initial={fx.motion ? { opacity: 0, scale: 0.4 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: fx.motion ? 3.2 : 0, type: "spring", stiffness: 200, damping: 14 }}
        >
          <motion.span
            className="block size-[2.2cqw] rounded-full bg-[#9fe3c4]"
            style={{ boxShadow: "0 0 2cqw 0.7cqw rgba(159,227,196,0.7)" }}
            animate={fx.motion ? { scale: [1, 1.25, 1] } : undefined}
            transition={{ duration: 2, repeat: Infinity }}
            aria-hidden
          />
          <span className="absolute right-0 top-[3cqw] whitespace-nowrap cor-hoje font-display text-[2.4cqw] font-semibold text-[#bff0d8]">{LINHA_FINAL.hoje}</span>
        </motion.div>
      )}

      {final && (
        <div className="absolute inset-x-[8cqw] bottom-[5cqh] top-[66cqh] flex flex-col items-center justify-end gap-[1.2cqh] text-center">
          <AnimatePresence>
            {depth.map((line, i) => (
              <motion.p
                key={line}
                initial={fx.motion ? { opacity: 0, y: 12 } : false}
                animate={{ opacity: i === depth.length - 1 ? 1 : 0.7, y: 0 }}
                className={`font-display leading-snug [text-wrap:balance] ${i === depth.length - 1 ? "text-[2.6cqw] text-gold-bright" : "text-[2cqw] text-parchment"}`}
              >
                {line}
              </motion.p>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
