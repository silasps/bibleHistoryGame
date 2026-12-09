"use client"

import { motion } from "motion/react"
import { TEMA_ENFASE, type Enfase } from "@/content/etapas/enfases"
import { formatRefs } from "@/content/refs"
import { useFx } from "@/fx/useFx"

/** Moldura dourada e etiqueta do tema nos slides com ênfase para jovens (Rodada 6). */
/** `etiqueta`: "topo" (slide de item) ou "nenhuma" (Rodada 7: o telão por temas põe a etiqueta embaixo do título). */
export function EnfaseFrame({ contraexemplo, etiqueta = "topo" }: { contraexemplo: boolean; etiqueta?: "topo" | "nenhuma" }) {
  const fx = useFx()
  return (
    <>
      <motion.div
        aria-hidden
        className={`pointer-events-none absolute inset-[1.2cqw] rounded-[1.6cqw] border-2 ${contraexemplo ? "border-[#ff9d7a]/45" : "border-gold/55"}`}
        style={{ boxShadow: contraexemplo ? "inset 0 0 4cqw rgba(255,140,100,0.12)" : "inset 0 0 4cqw rgba(216,169,72,0.16), 0 0 2cqw rgba(216,169,72,0.18)" }}
        initial={fx.motion ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      {etiqueta === "topo" && (
        <p className="absolute left-1/2 top-[5.6cqh] -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/45 bg-night/80 px-[1.6cqw] py-[0.5cqh] text-[1.4cqw] font-semibold uppercase tracking-[0.25em] text-gold-bright">
          ✦ {TEMA_ENFASE}
        </p>
      )}
    </>
  )
}

/** Os passos da ênfase revelados até aqui: "A direção", "O que não sabia", "A resposta". */
export function EnfasePassos({ enfase, count, narrow }: { enfase: Enfase; count: number; narrow: boolean }) {
  const fx = useFx()
  return (
    <ol className={`space-y-[1.1cqh] ${narrow ? "max-w-[36cqw]" : "max-w-[46cqw]"}`}>
      {enfase.passos.slice(0, count).map((p, i) => {
        const current = i === count - 1
        return (
          <motion.li key={p.text} initial={fx.motion ? { opacity: 0, y: 10 } : false} animate={{ opacity: current ? 1 : 0.62, y: 0 }} transition={{ duration: 0.45 }}>
            <p className={`${narrow ? "text-[1.15cqw]" : "text-[1.35cqw]"} font-semibold uppercase tracking-[0.22em] ${enfase.contraexemplo && i === enfase.passos.length - 1 ? "text-[#ffb98a]" : "text-gold"}`}>
              {p.rotulo} <span className="font-normal normal-case tracking-normal text-mist">· {formatRefs(p.refs, "short")}</span>
            </p>
            <p className={`font-display leading-snug text-parchment ${current ? (narrow ? "text-[2.1cqw]" : "text-[2.6cqw]") : narrow ? "text-[1.6cqw]" : "text-[2cqw]"}`}>{p.text}</p>
          </motion.li>
        )
      })}
    </ol>
  )
}
