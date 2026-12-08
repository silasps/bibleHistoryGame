"use client"

import { AnimatePresence, motion } from "motion/react"
import { ITEM_COLORS, ItemArt } from "@/components/art/ItemArt"
import { getEnfase, TEMA_ENFASE } from "@/content/etapas/enfases"
import { getTema } from "@/content/overview/roteiro"
import { topicosDoTema, type TemaCard } from "@/content/overview/sequence"
import type { OverviewView } from "@/domain/projection"
import { ParticleField } from "@/fx/ParticleField"
import { useFx } from "@/fx/useFx"
import { cn } from "@/lib/utils"
import { EnfaseFrame, EnfasePassos } from "./EnfaseParts"

/**
 * Rodada 7 (autor, 08/12/2026): o tema no centro do telão. A cada "Próxima",
 * entra em volta dele a imagem do tópico de que o autor está falando, com um
 * título pequeno; as anteriores ficam, menores, até o tema estar completo.
 * Embaixo, a linha do tempo do tema acende ponto a ponto.
 */

/** Centro de cada cartão (x, y em % do telão), pelo total de cartões do tema: o lugar não muda quando entram novos. */
const SLOTS: Record<number, [number, number][]> = {
  1: [[22, 44]],
  2: [[19, 44], [81, 44]],
  3: [[19, 30], [81, 30], [50, 73]],
  4: [[18, 28], [82, 28], [82, 66], [18, 66]],
  5: [[17, 27], [50, 15], [83, 27], [83, 66], [17, 66]],
  6: [[17, 27], [50, 15], [83, 27], [83, 64], [50, 74], [17, 64]],
  7: [[15, 25], [50, 14], [85, 25], [86, 58], [65, 76], [35, 76], [14, 58]],
}

function slotsFor(total: number): [number, number][] {
  if (SLOTS[total]) return SLOTS[total]
  // Mais de 7 (não acontece hoje): em volta do título, numa elipse.
  return Array.from({ length: total }, (_, i) => {
    const a = Math.PI + (i / total) * Math.PI * 2
    return [50 + Math.cos(a) * 36, 44 + Math.sin(a) * 30] as [number, number]
  })
}

/** O título de cada imagem cabe em uma linha: quanto mais longo, menor. */
const labelSize = (label: string) => (label.length <= 16 ? "text-[1.35cqw]" : label.length <= 22 ? "text-[1.15cqw]" : "text-[1cqw]")
const titleSize = (title: string) => (title.length <= 16 ? "text-[5.4cqw]" : title.length <= 24 ? "text-[4.4cqw]" : "text-[3.6cqw]")

export function TemaStage({ overview }: { overview: OverviewView }) {
  const fx = useFx()
  const tema = overview.tema ? getTema(overview.tema.id) : undefined
  if (!tema || !overview.tema) return null
  const n = overview.tema.n
  const topicos = topicosDoTema(tema.id)
  const all = topicos.flatMap((tp, i) => tp.cards.map((card) => ({ card, topico: i })))
  const slots = slotsFor(all.length)
  const big = all.length <= 5
  const atual = n > 0 ? topicos[n - 1] : undefined
  const enfase = atual?.enfaseId ? getEnfase(atual.enfaseId) : undefined
  const passos = enfase && overview.depth.length <= enfase.passos.length ? overview.depth.length : 0
  // Outras linhas do "Aprofundar" (as suas falas): aparecem embaixo do título, uma por vez.
  const depthLine = !passos && overview.depth.length ? overview.depth.at(-1) : undefined

  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      <div className="stage-glow absolute inset-0" style={{ ["--illumination" as string]: 0.35 }} />
      <ParticleField preset="stars" density={0.45} intensity={0.3} />

      {/* O título do tema, no centro. Antes da primeira imagem, a frase de abertura da semana (do seu resumo). */}
      <div className="absolute left-1/2 top-[44%] w-[44cqw] -translate-x-1/2 -translate-y-1/2 text-center">
        <motion.h2
          key={tema.id}
          className={cn("font-display font-semibold leading-[1.05] text-gold-bright [text-shadow:0_0_3cqw_rgba(216,169,72,0.35)] [text-wrap:balance]", titleSize(tema.title))}
          initial={fx.motion ? { opacity: 0, scale: 0.94 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
        >
          {tema.title}
        </motion.h2>
        {/* Ênfase para jovens: a etiqueta do tema fica embaixo do título, longe das imagens. */}
        {enfase && (
          <p className="mx-auto mt-[1.6cqh] w-fit whitespace-nowrap rounded-full border border-gold/45 bg-night/80 px-[1.6cqw] py-[0.5cqh] text-[1.3cqw] font-semibold uppercase tracking-[0.25em] text-gold-bright">
            ✦ {TEMA_ENFASE}
          </p>
        )}
        <AnimatePresence mode="wait">
          {n === 0 && overview.stageLine && (
            <motion.p
              key="intro"
              className="mt-[2cqh] font-display text-[1.9cqw] leading-snug text-parchment/90 [text-wrap:balance]"
              initial={fx.motion ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: fx.motion ? 0.6 : 0, duration: 0.5 }}
            >
              {overview.stageLine}
            </motion.p>
          )}
          {depthLine && (
            <motion.p
              key={depthLine}
              className="mt-[2cqh] rounded-[1cqw] bg-night/75 px-[1.4cqw] py-[1cqh] font-display text-[1.8cqw] leading-snug text-parchment [text-wrap:balance]"
              initial={fx.motion ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {depthLine}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* As imagens dos tópicos, em volta do título. */}
      {all.map(({ card, topico }, k) => {
        const visible = topico < n
        const newest = topico === n - 1
        const [x, y] = slots[k]
        return (
          <AnimatePresence key={card.key}>
            {visible && (
              <motion.figure
                className="absolute flex w-[22cqw] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${x}%`, top: `${y}%`, zIndex: newest ? 3 : 2 }}
                initial={fx.motion ? { opacity: 0, scale: 0.7 } : false}
                animate={{ opacity: newest ? 1 : 0.78, scale: newest ? 1.12 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: fx.motion ? 0.55 : 0, ease: [0.3, 0.7, 0.2, 1] }}
              >
                <Imagem card={card} big={big} newest={newest} />
                <figcaption className="mt-[0.8cqh] w-full text-center leading-tight">
                  <span className={cn("block whitespace-nowrap font-semibold text-parchment [text-shadow:0_1px_1cqw_rgba(0,0,0,0.9)]", labelSize(card.label))}>{card.label}</span>
                  {card.sub && (
                    <span className="block whitespace-nowrap text-[1cqw] font-semibold tabular-nums" style={{ color: ITEM_COLORS[card.color] }}>
                      {card.sub}
                    </span>
                  )}
                </figcaption>
              </motion.figure>
            )}
          </AnimatePresence>
        )
      })}

      <LinhaDoTema cards={all.map((a) => a.card)} lit={all.filter((a) => a.topico < n).length} newest={new Set(all.filter((a) => a.topico === n - 1).map((a) => a.card.key))} />

      {/* Ênfase para jovens no tópico atual: a moldura e, com "Aprofundar", os passos dela no centro. */}
      {enfase && <EnfaseFrame contraexemplo={enfase.contraexemplo} etiqueta="nenhuma" />}
      {enfase && passos > 0 && (
        <div className="absolute left-1/2 top-[44%] z-10 w-[44cqw] -translate-x-1/2 -translate-y-1/2 rounded-[1.6cqw] border border-gold/40 bg-night px-[3cqw] py-[3cqh] shadow-[0_0_4cqw_rgba(0,0,0,0.6)]">
          <EnfasePassos enfase={enfase} count={passos} narrow />
        </div>
      )}

      {overview.pergunta && <Pergunta text={overview.pergunta} />}
    </div>
  )
}

function Imagem({ card, big, newest }: { card: TemaCard; big: boolean; newest: boolean }) {
  return (
    <div
      className={cn("relative aspect-square overflow-hidden rounded-[1.2cqw] border-2 bg-ink/60", big ? "h-[20cqh]" : "h-[17cqh]", card.marco ? "border-gold-bright" : newest ? "border-gold/60" : "border-white/15")}
      style={{ boxShadow: newest || card.marco ? `0 0 2.6cqw ${ITEM_COLORS[card.color]}66` : undefined }}
    >
      <ItemArt art={card.art} color={card.color} title={card.label} className="h-full w-full" />
      {card.marco && (
        <span className="absolute left-[0.5cqw] top-[0.5cqw] rounded-full bg-night/85 px-[0.6cqw] py-[0.2cqh] text-[0.95cqw] font-semibold uppercase tracking-[0.18em] text-gold-bright">★ Marco</span>
      )}
    </div>
  )
}

/** A linha do tempo do tema: um ponto por imagem, na ordem da história; acende quando a imagem aparece. */
function LinhaDoTema({ cards, lit, newest }: { cards: TemaCard[]; lit: number; newest: Set<string> }) {
  const fx = useFx()
  const x = (i: number) => (cards.length === 1 ? 50 : 10 + (i * 80) / (cards.length - 1))
  const lastLit = lit > 0 ? x(lit - 1) : 10
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-[2.5cqh] h-[8cqh]">
      <div className="absolute left-[8%] right-[8%] top-[2.2cqh] border-t-2 border-dashed border-white/15" />
      <motion.div
        className="absolute left-[8%] top-[2.2cqh] h-[0.35cqh] -translate-y-1/2 rounded-full bg-gold/80"
        initial={false}
        animate={{ width: `${Math.max(0, lastLit - 8)}%` }}
        transition={{ duration: fx.motion ? 0.6 : 0 }}
      />
      {cards.map((c, i) => {
        const on = i < lit
        const size = c.marco ? "size-[1.5cqw]" : "size-[0.9cqw]"
        const year = /\d/.test(c.sub) ? c.sub : ""
        return (
          <div key={c.key} className="absolute top-[2.2cqh] -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${x(i)}%` }}>
            <span
              className={cn("mx-auto block rounded-full border transition-colors duration-500", size, on ? "border-gold-bright" : "border-white/25 bg-night")}
              style={on ? { backgroundColor: ITEM_COLORS[c.color], boxShadow: newest.has(c.key) ? `0 0 1.4cqw ${ITEM_COLORS[c.color]}` : undefined } : undefined}
            />
            {on && year && <span className="absolute left-1/2 top-[2.2cqh] -translate-x-1/2 whitespace-nowrap text-[0.95cqw] tabular-nums text-sand">{year}</span>}
          </div>
        )
      })}
    </div>
  )
}

/** A pergunta do autor para o público pensar e responder em voz alta (sem celular). */
export function Pergunta({ text }: { text: string }) {
  const fx = useFx()
  const size = text.length > 120 ? "text-[3cqw]" : text.length > 70 ? "text-[3.6cqw]" : "text-[4.4cqw]"
  return (
    <motion.div
      className="absolute inset-0 z-20 grid place-items-center bg-night/88 px-[10cqw] text-center backdrop-blur-sm"
      initial={fx.motion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      role="status"
    >
      <div>
        <p className="text-[1.4cqw] font-semibold uppercase tracking-[0.4em] text-gold">Pergunta</p>
        <p className={cn("mt-[3cqh] font-display leading-tight text-parchment [text-wrap:balance]", size)}>{text}</p>
      </div>
    </motion.div>
  )
}
