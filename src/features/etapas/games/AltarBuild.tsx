"use client"

import { motion } from "motion/react"
import { useCallback, useEffect, useRef, useState } from "react"
import type { AltarGame } from "@/content/etapas/jogos"
import { formatRef } from "@/content/refs"
import { stagedConta, stagedScore } from "@/domain/score"
import { HAPTIC, vibrate } from "@/fx/haptics"
import { useFx } from "@/fx/useFx"
import { useStinger } from "@/fx/useSound"
import { Backdrop } from "../etapa-1/art"
import { Finale } from "./Finale"
import { GAME_MS, GameHud, StepHint, seeded, svgObject, useCountdown } from "./kit"

// viewBox 100×150 (celular em pé). O altar fica no meio, com a valeta em volta.
type Pt = { x: number; y: number }
type Phase = "pedras" | "oferta" | "agua" | "orar" | "fogo" | "fim"
const PARTS = 4
const SLOTS: Pt[] = [100, 91, 82].flatMap((y) => [32, 44, 56, 68].map((x) => ({ x, y })))
const TOP_OF_ALTAR = { x: 50, y: 72 }
const SNAP = 8
// Rodada 6 (jogo de 15 s): orar segurando por 1,2 s; tocar numa pedra já a coloca; cada toque derrama uma rodada de talhas.
const HOLD_MS = 1200
/** Movimento menor que isto (no viewBox) conta como toque, não como arrasto. */
const TAP = 3
/** Tempo para ver o fogo cair e consumir tudo (1Rs 18:38) antes da pontuação. */
const FOGO_MS = 3600
/** Com movimento reduzido, o fogo aparece parado, mas também fica um tempo na tela. */
const FOGO_PARADO_MS = 2200
// As chamas sobre o altar: deslocamento, altura e largura (viewBox 100×150; a base fica no pé das pedras).
const FLAMES = [
  [-17, 20, 4],
  [-11, 30, 5],
  [-5, 40, 6],
  [0, 46, 6.5],
  [5, 40, 6],
  [11, 30, 5],
  [17, 20, 4],
] as const
const FLAME_BASE = 101
const flamePath = (dx: number, h: number, w: number) => {
  const x = 50 + dx
  return `M ${x - w} ${FLAME_BASE} Q ${x - w * 1.1} ${FLAME_BASE - h * 0.45} ${x} ${FLAME_BASE - h} Q ${x + w * 1.1} ${FLAME_BASE - h * 0.45} ${x + w} ${FLAME_BASE} Z`
}

/**
 * O fogo do Senhor (1Rs 18:38): cai do céu numa coluna, clareia tudo, acende o
 * altar e lambe a água da valeta. Fica aceso por baixo da pontuação.
 */
function FireFromHeaven({ motionOn }: { motionOn: boolean }) {
  const m = motionOn
  return (
    <g aria-hidden>
      <defs>
        <linearGradient id="fogo-coluna" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff2b8" />
          <stop offset="0.8" stopColor="#ffc04a" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
        <radialGradient id="fogo-brilho">
          <stop offset="0" stopColor="#fff2b8" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ffb040" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ff6a10" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* O brilho em volta do altar. */}
      <motion.ellipse cx="50" cy="84" rx="40" ry="34" fill="url(#fogo-brilho)" initial={m ? { opacity: 0 } : false} animate={{ opacity: m ? [0, 0, 1, 0.75, 1] : 1 }} transition={{ duration: 1.8, times: [0, 0.3, 0.45, 0.75, 1] }} />
      {/* A coluna de fogo que desce do céu. */}
      {m && (
        <motion.g initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={{ duration: 2.4, times: [0, 0.55, 1] }}>
          <motion.path d="M 36 -12 L 64 -12 L 58 76 L 42 76 Z" fill="#ffd27a" opacity="0.35" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.55, ease: "easeIn" }} style={{ transformOrigin: "50px -12px" }} />
          <motion.path d="M 42 -12 L 58 -12 L 54 76 L 46 76 Z" fill="url(#fogo-coluna)" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.55, ease: "easeIn" }} style={{ transformOrigin: "50px -12px" }} />
        </motion.g>
      )}
      {/* O clarão quando o fogo toca o altar. */}
      {m && <motion.rect x="-60" y="-60" width="220" height="270" fill="#fff2c0" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.75, 0] }} transition={{ duration: 1.5, times: [0, 0.34, 0.4, 0.8] }} />}
      {m && <motion.circle cx="50" cy="76" fill="none" stroke="#fff2b8" strokeWidth="1.6" initial={{ r: 0, opacity: 0 }} animate={{ r: [0, 0, 40], opacity: [0, 0.9, 0] }} transition={{ duration: 1.3, times: [0, 0.42, 1] }} />}
      {/* As chamas sobre o altar. */}
      {FLAMES.map(([dx, h, w], i) => (
        <motion.g key={dx} initial={m ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ delay: m ? 0.55 + i * 0.04 : 0, duration: 0.45, ease: "easeOut" }} style={{ transformOrigin: `${50 + dx}px ${FLAME_BASE}px` }}>
          <motion.g
            animate={m ? { scaleY: [1, 1.14, 0.9, 1.08, 1], scaleX: [1, 0.92, 1.05, 0.95, 1] } : undefined}
            transition={{ duration: 0.55 + (i % 3) * 0.12, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: `${50 + dx}px ${FLAME_BASE}px` }}
          >
            <path d={flamePath(dx, h, w)} fill={i % 2 ? "#ff7a2a" : "#ff9a3a"} opacity="0.92" />
            <path d={flamePath(dx, h * 0.62, w * 0.55)} fill="#ffe27a" />
          </motion.g>
        </motion.g>
      ))}
      {/* O fogo lambe a água da valeta. */}
      {[-30, -20, 20, 30].map((dx, i) => (
        <motion.path
          key={dx}
          d={`M ${50 + dx - 2.4} 105 Q ${50 + dx - 2.6} 100 ${50 + dx} 95 Q ${50 + dx + 2.6} 100 ${50 + dx + 2.4} 105 Z`}
          fill="#ffb040"
          initial={m ? { opacity: 0, scaleY: 0 } : false}
          animate={m ? { opacity: [0, 1, 1, 0.6], scaleY: [0, 1.2, 0.9, 1] } : { opacity: 0.8 }}
          transition={{ delay: m ? 1 + i * 0.1 : 0, duration: 0.9 }}
          style={{ transformOrigin: `${50 + dx}px 105px` }}
        />
      ))}
      {/* O vapor da água que seca. */}
      {m &&
        [24, 38, 50, 62, 76].map((x, i) => (
          <motion.circle key={x} cx={x} fill="#eef2f4" initial={{ cy: 104, r: 2, opacity: 0 }} animate={{ cy: [104, 78], r: [2, 7], opacity: [0, 0.55, 0] }} transition={{ delay: 1 + i * 0.12, duration: 1.4 }} />
        ))}
      {/* Fagulhas subindo. */}
      {m &&
        [38, 44, 49, 53, 58, 63].map((x, i) => (
          <motion.circle key={x} cx={x} r="0.7" fill="#fff2b8" initial={{ cy: 80, opacity: 0 }} animate={{ cy: [80, 44], opacity: [0, 1, 0] }} transition={{ delay: 0.8 + i * 0.17, duration: 1.1, repeat: Infinity, repeatDelay: 0.3 }} />
        ))}
    </g>
  )
}

function Stone({ placed }: { placed: boolean }) {
  return svgObject("pedra-altar", -5.6, -4, 11.2, 8) ?? <rect x="-5.6" y="-4" width="11.2" height="8" rx="1.6" fill={placed ? "#9a8a6a" : "#b0a080"} stroke="#4a3e2a" strokeWidth="0.7" />
}

/**
 * O altar no Carmelo (1Rs 18:30–38): Elias reconstrói o altar com doze pedras,
 * prepara a lenha e o novilho, derrama a água quatro talhas, três vezes, ora,
 * e o fogo do Senhor consome tudo, até a água da valeta.
 */
export function AltarBuild({ game, onProgress, stopped }: { game: AltarGame; onProgress: (value: number, done: boolean) => void; stopped: boolean }) {
  const fx = useFx()
  const stinger = useStinger()
  const report = useRef(onProgress)
  useEffect(() => {
    report.current = onProgress
  }, [onProgress])
  const svg = useRef<SVGSVGElement>(null)
  const [stones, setStones] = useState<{ at: Pt; slot: number | null }[]>(() => {
    // Espalhadas pelo chão, em grade com um pouco de desordem: nenhuma por cima da outra.
    const r = seeded(18)
    return Array.from({ length: game.stones }, (_, i) => ({ at: { x: 14 + (i % 4) * 24 + (r() - 0.5) * 6, y: 32 + Math.floor(i / 4) * 12 + (r() - 0.5) * 4 }, slot: null }))
  })
  const [phase, setPhase] = useState<Phase>("pedras")
  const [wood, setWood] = useState<Pt>({ x: 20, y: 44 })
  const [bull, setBull] = useState<Pt>({ x: 80, y: 44 })
  const [woodOn, setWoodOn] = useState(false)
  const [bullOn, setBullOn] = useState(false)
  const [pours, setPours] = useState(0)
  const [holding, setHolding] = useState(false)
  const [prayed, setPrayed] = useState(0)
  const [errors, setErrors] = useState(0)
  const [drag, setDrag] = useState<{ kind: "stone"; i: number } | { kind: "wood" | "bull" } | null>(null)
  const dragFrom = useRef<Pt | null>(null)
  const [final, setFinal] = useState<number | null>(null)
  const totalPours = game.jars.reduce((a, b) => a + b, 0)
  const placed = stones.filter((s) => s.slot !== null).length

  const partsDone = (p: Phase) =>
    p === "pedras" ? placed / game.stones : p === "oferta" ? 1 + (Number(woodOn) + Number(bullOn)) / 2 : p === "agua" ? 2 + pours / totalPours : p === "orar" ? 3 + prayed : 4
  const scoreNow = (leftMs = 0, p: Phase = phase) => stagedScore(partsDone(p), PARTS, leftMs, GAME_MS, errors * 10)

  const finish = useCallback((score: number) => {
    setFinal((f) => {
      if (f !== null) return f
      report.current(score, true)
      return score
    })
    setPhase("fim")
  }, [])
  const { left, leftRef } = useCountdown(GAME_MS, final === null && !stopped && phase !== "fogo", () => finish(scoreNow(0)))
  useEffect(() => {
    if (stopped && final === null) finish(scoreNow(0))
    // scoreNow lê o estado atual; o efeito só precisa reagir ao "parar".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopped, final, finish])

  const progress = (p: Phase) => report.current(scoreNow(0, p), false)

  const toSvg = (e: React.PointerEvent): Pt | null => {
    const m = svg.current?.getScreenCTM()
    if (!m) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }

  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    const p = toSvg(e)
    if (!p || final !== null) return
    e.currentTarget.setPointerCapture(e.pointerId)
    if (phase === "pedras") {
      const i = stones.findIndex((s) => s.slot === null && Math.hypot(s.at.x - p.x, s.at.y - p.y) < 8)
      if (i >= 0) {
        dragFrom.current = stones[i].at
        setDrag({ kind: "stone", i })
      }
    } else if (phase === "oferta") {
      if (!woodOn && Math.hypot(wood.x - p.x, wood.y - p.y) < 10) {
        dragFrom.current = { ...wood }
        setDrag({ kind: "wood" })
      } else if (woodOn && !bullOn && Math.hypot(bull.x - p.x, bull.y - p.y) < 10) {
        dragFrom.current = { ...bull }
        setDrag({ kind: "bull" })
      }
    }
  }
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag || (e.pointerType === "mouse" && e.buttons === 0)) return
    const p = toSvg(e)
    if (!p) return
    if (drag.kind === "stone") setStones((all) => all.map((s, j) => (j === drag.i ? { ...s, at: p } : s)))
    else if (drag.kind === "wood") setWood(p)
    else setBull(p)
  }
  const up = () => {
    if (!drag) return
    if (drag.kind === "stone") {
      const s = stones[drag.i]
      const free = SLOTS.map((slot, k) => ({ slot, k })).filter(({ k }) => !stones.some((x) => x.slot === k))
      // Toque (sem arrastar): a pedra vai para o próximo lugar livre do altar.
      const tapped = !!dragFrom.current && Math.hypot(dragFrom.current.x - s.at.x, dragFrom.current.y - s.at.y) < TAP
      dragFrom.current = null
      const near = tapped ? free[0] : free.sort((a, b) => Math.hypot(a.slot.x - s.at.x, a.slot.y - s.at.y) - Math.hypot(b.slot.x - s.at.x, b.slot.y - s.at.y))[0]
      if (near && (tapped || Math.hypot(near.slot.x - s.at.x, near.slot.y - s.at.y) < SNAP)) {
        const next = stones.map((x, j) => (j === drag.i ? { at: near.slot, slot: near.k } : x))
        setStones(next)
        vibrate(HAPTIC.vote)
        stinger("tap", next.filter((x) => x.slot !== null).length / game.stones)
        if (next.every((x) => x.slot !== null)) {
          setPhase("oferta")
          progress("oferta")
        } else report.current(stagedScore(next.filter((x) => x.slot !== null).length / game.stones, PARTS, 0, GAME_MS, errors * 10), false)
      } else if (s.at.y > 70) {
        // Largou perto do altar, mas fora do lugar: perde pontos.
        setErrors((n) => n + 1)
      }
    } else {
      const at = drag.kind === "wood" ? wood : bull
      // Toque (sem arrastar) também coloca, como nas pedras: não conta como erro.
      const tapped = !!dragFrom.current && Math.hypot(dragFrom.current.x - at.x, dragFrom.current.y - at.y) < TAP
      dragFrom.current = null
      if (tapped || Math.hypot(at.x - TOP_OF_ALTAR.x, at.y - TOP_OF_ALTAR.y) < 12) {
        vibrate(HAPTIC.vote)
        stinger("tap", 0.6)
        if (drag.kind === "wood") {
          setWood(TOP_OF_ALTAR)
          setWoodOn(true)
        } else {
          setBull({ x: TOP_OF_ALTAR.x, y: TOP_OF_ALTAR.y - 5 })
          setBullOn(true)
          setPhase("agua")
          progress("agua")
        }
      } else {
        setErrors((n) => n + 1)
        if (drag.kind === "wood") setWood({ x: 20, y: 44 })
        else setBull({ x: 80, y: 44 })
      }
    }
    setDrag(null)
  }

  const pour = () => {
    if (phase !== "agua") return
    // Cada toque derrama uma rodada inteira (quatro talhas), três vezes (1Rs 18:33–34).
    let done = 0
    const round = game.jars.findIndex((j) => (done += j) > pours)
    const n = Math.min(totalPours, pours + (game.jars[round] ?? 1))
    setPours(n)
    vibrate(HAPTIC.vote)
    stinger("tap", n / totalPours)
    if (n >= totalPours) {
      setPhase("orar")
      report.current(stagedScore(3, PARTS, 0, GAME_MS, errors * 10), false)
    }
  }

  // Orar: segurar o botão; o fogo cai quando a oração termina (1Rs 18:36–38).
  useEffect(() => {
    if (phase !== "orar" || !holding) return
    const start = performance.now() - prayed * HOLD_MS
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / HOLD_MS)
      setPrayed(k)
      if (k >= 1) {
        const score = stagedScore(4, PARTS, leftRef.current, GAME_MS, errors * 10)
        setPhase("fogo")
        vibrate(HAPTIC.seal)
        stinger("reveal")
        report.current(score, false)
        setTimeout(() => finish(score), fx.motion ? FOGO_MS : FOGO_PARADO_MS)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // `prayed` só serve para retomar de onde parou.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, holding])

  const hint =
    phase === "pedras" ? `${game.steps.stones} (${placed}/${game.stones})` : phase === "oferta" ? game.steps.wood : phase === "agua" ? `${game.steps.water} (${pours}/${totalPours})` : phase === "orar" ? game.steps.pray : ""
  const water = Math.min(1, pours / totalPours)
  const burning = phase === "fogo" || phase === "fim"

  return (
    <div className="relative h-full w-full touch-none overflow-hidden select-none">
      <Backdrop name={game.art} portrait palette={game.palette} />
      <div className="absolute inset-0 bg-black/30" />
      <svg ref={svg} viewBox="0 0 100 150" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label={hint}>
        {/* A valeta em volta do altar (1Rs 18:32), que vai enchendo de água. */}
        <ellipse cx="50" cy="104" rx="34" ry="9" fill="#3a2a1a" stroke="#2a1d10" strokeWidth="0.8" />
        <motion.ellipse cx="50" cy="104" rx="32" ry="7.5" fill="#3f8ac0" animate={{ opacity: burning ? 0 : water * 0.85 }} transition={{ duration: burning && fx.motion ? 1.4 : 0.3, delay: burning && fx.motion ? 1 : 0 }} />
        {/* Lugares das pedras. */}
        {phase === "pedras" && SLOTS.map((s, k) => !stones.some((x) => x.slot === k) && <rect key={k} x={s.x - 5.6} y={s.y - 4} width="11.2" height="8" rx="1.6" fill="none" stroke="#f4d27a" strokeOpacity="0.55" strokeDasharray="1.6 1.6" strokeWidth="0.5" />)}
        {stones.map((s, i) => (
          <motion.g
            key={i}
            animate={{ x: s.at.x, y: s.at.y, opacity: burning ? 0.3 : 1 }}
            transition={{ ...(drag?.kind === "stone" && drag.i === i ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 20 }), opacity: { delay: fx.motion ? 1.1 : 0, duration: fx.motion ? 1.6 : 0 } }}
          >
            <Stone placed={s.slot !== null} />
          </motion.g>
        ))}
        {/* Lenha e novilho. */}
        {phase !== "pedras" && (
          <>
            {woodOn ? null : <circle cx={TOP_OF_ALTAR.x} cy={TOP_OF_ALTAR.y} r="10" fill="none" stroke="#f4d27a" strokeOpacity="0.6" strokeDasharray="2 2" strokeWidth="0.6" />}
            <motion.g animate={{ x: wood.x, y: wood.y, opacity: burning ? 0.2 : 1 }} transition={{ ...(drag?.kind === "wood" ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 18 }), opacity: { delay: fx.motion ? 0.7 : 0, duration: fx.motion ? 1.2 : 0 } }}>
              {svgObject("lenha", -13, -6, 26, 12) ??
                [-4, 0, 4].map((dy) => <rect key={dy} x="-13" y={dy - 1.4} width="26" height="2.8" rx="1.2" fill="#7a5530" stroke="#3a2414" strokeWidth="0.4" />)}
            </motion.g>
            <motion.g animate={{ x: bull.x, y: bull.y, opacity: burning ? 0.15 : 1 }} transition={{ ...(drag?.kind === "bull" ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 18 }), opacity: { delay: fx.motion ? 0.7 : 0, duration: fx.motion ? 1.2 : 0 } }}>
              {svgObject("novilho", -10, -6, 20, 12) ?? (
                <>
                  <ellipse cx="0" cy="0" rx="9" ry="4.5" fill="#9a4a32" stroke="#4a1a0e" strokeWidth="0.6" />
                  <ellipse cx="-4" cy="0" rx="2" ry="1.6" fill="#e8d0b8" opacity="0.6" />
                </>
              )}
            </motion.g>
          </>
        )}
        {/* O fogo do Senhor (1Rs 18:38). */}
        {burning && <FireFromHeaven motionOn={fx.motion} />}
      </svg>

      <GameHud left={left} total={GAME_MS} score={final ?? scoreNow(0)} label={phase === "pedras" ? "1 · as pedras" : phase === "oferta" ? "2 · a oferta" : phase === "agua" ? "3 · a água" : "4 · a oração"} />
      <StepHint>
        {hint || game.finale.label}{" · "}<span className="whitespace-nowrap">{formatRef(phase === "orar" ? game.steps.prayer.ref : game.ref, "short")}</span>
      </StepHint>
      {errors > 0 && phase !== "fim" && <p className="pointer-events-none absolute right-3 top-[4.6rem] z-10 rounded-full bg-black/60 px-2 py-0.5 text-xs text-[#ffb98a]">fora do lugar: −{errors * 10}</p>}

      {phase === "agua" && (
        <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={pour} className="absolute bottom-6 right-5 z-10 grid size-20 place-items-center rounded-full border-2 border-sky-200/70 bg-sky-900/70 text-4xl" aria-label="Derramar quatro talhas de água">
          🏺
        </motion.button>
      )}
      {phase === "orar" && (
        <div className="absolute inset-x-5 bottom-5 z-10 space-y-2 text-center">
          <p className="rounded-xl bg-black/65 px-3 py-2 font-display text-lg leading-snug text-parchment">
            {game.steps.prayer.label} <span className="text-xs text-sand">· {formatRef(game.steps.prayer.ref, "short")}</span>
          </p>
          <button
            type="button"
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onClick={() => setHolding(true)}
            className="relative w-full overflow-hidden rounded-full border-2 border-gold-bright bg-night/80 py-3 text-lg font-semibold text-gold-bright"
          >
            <span className="absolute inset-y-0 left-0 bg-gold/40" style={{ width: `${prayed * 100}%` }} />
            <span className="relative">🙏 Segure para orar</span>
          </button>
        </div>
      )}
      {phase === "pedras" && (
        <button
          type="button"
          onClick={() => {
            const i = stones.findIndex((s) => s.slot === null)
            const k = SLOTS.findIndex((_, k) => !stones.some((x) => x.slot === k))
            if (i < 0 || k < 0) return
            const next = stones.map((x, j) => (j === i ? { at: SLOTS[k], slot: k } : x))
            setStones(next)
            if (next.every((x) => x.slot !== null)) {
              setPhase("oferta")
              progress("oferta")
            }
          }}
          className="absolute bottom-3 right-3 z-10 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 text-xs text-white"
        >
          Colocar pedra
        </button>
      )}
      {phase === "oferta" && (
        <button
          type="button"
          onClick={() => {
            if (!woodOn) {
              setWood(TOP_OF_ALTAR)
              setWoodOn(true)
            } else {
              setBull({ x: TOP_OF_ALTAR.x, y: TOP_OF_ALTAR.y - 5 })
              setBullOn(true)
              setPhase("agua")
              progress("agua")
            }
          }}
          className="absolute bottom-3 right-3 z-10 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 text-xs text-white"
        >
          {woodOn ? "Colocar o novilho" : "Colocar a lenha"}
        </button>
      )}
      {phase === "fim" && final !== null && <Finale label={game.finale.label} refs={game.finale.ref} relic={game.relic} score={final} conta={stagedConta(partsDone(phase), PARTS, 400, { count: errors, each: 10 })} leftMs={left} />}
    </div>
  )
}
