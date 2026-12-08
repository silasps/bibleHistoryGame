"use client"

import { ChevronDown, Eye, EyeOff, LayoutList, MessageCircleQuestion } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { getEnfase } from "@/content/etapas/enfases"
import { getTema, perguntaKey, TEMPO_TEMA } from "@/content/overview/roteiro"
import { semanaDaCena, topicosDoTema } from "@/content/overview/sequence"
import { topicosDaCena } from "@/content/overview/topicos"
import type { Scene } from "@/content/schema"
import { PERGUNTA_MAX } from "@/domain/session"
import { cn } from "@/lib/utils"
import type { NotesApi } from "./PresenterNotes"

/**
 * O tema da cena atual: o dela ou, nas cenas que vêm depois de um tópico (jogo, versículo, pista), o último tema.
 * Na abertura e no fechamento (fora das semanas), nenhum.
 */
export function temaAtual(scenes: Scene[], index: number): { id: string; n: number } | undefined {
  if (!scenes[index] || semanaDaCena(scenes[index].id) === undefined) return undefined
  for (let i = index; i >= 0; i--) {
    const t = scenes[i]?.overview?.tema
    if (t) return i === index ? t : { id: t.id, n: topicosDoTema(t.id).length }
  }
  return undefined
}

/** O que a Próxima faz agora (só no painel). */
export function proximaLabel(scene: Scene | undefined, next: Scene | undefined, gameStarted: boolean): string | undefined {
  if (scene?.game?.startable && !gameStarted) return `Próxima: começar o jogo “${scene.game.title ?? scene.game.id}”`
  if (!next) return undefined
  const o = next.overview
  if (o?.role === "tema") return `Próxima: tema “${next.title}”`
  if (o?.tema) return `Próxima: imagem de ${next.title}`
  if (o?.role === "versiculo") return `Próxima: ${next.title.replace(/^Versículo do plano · /, "versículo ")}`
  if (o?.role === "pista") return `Próxima: ${next.title} (o selo)`
  if (o?.role === "reflexao") return `Próxima: ${next.title}`
  if (next.game) return `Próxima: ${next.title} (jogo no celular)`
  return `Próxima: ${next.title}`
}

/**
 * Rodada 7: o panorama do tema, só no painel. Todos os tópicos de uma vez, o
 * atual marcado; ao tocar, o seu resumo daquele tópico e a sua nota antiga.
 * Embaixo, a sua pergunta ao público (você escreve; vai ao telão só no botão).
 */
export function TemaPanorama({
  scenes,
  index,
  notes,
  next,
  pergunta,
  onPergunta,
  podeMostrar,
}: {
  scenes: Scene[]
  index: number
  notes: NotesApi
  next?: string
  pergunta: string | null
  onPergunta: (text: string | null) => void
  /** A pergunta aparece nas telas do tema (título e imagens), não no jogo nem no versículo. */
  podeMostrar: boolean
}) {
  const atual = temaAtual(scenes, index)
  const tema = atual ? getTema(atual.id) : undefined
  const [aberto, setAberto] = useState<string | null>(null)
  if (!tema || !atual) return null
  const topicos = topicosDoTema(tema.id)
  const byId = new Map(scenes.map((s) => [s.id, s]))
  const key = perguntaKey(tema.id)
  const texto = notes.notes[key] ?? ""
  const semNuvem = notes.status === "carregando" || notes.status === "sem-nuvem"

  return (
    <section className="space-y-3 rounded-2xl border border-gold/40 bg-ink p-4" aria-label="Panorama do tema">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-gold">
          <LayoutList className="size-4" aria-hidden /> Tema · só você vê o panorama
        </p>
        <p className="text-xs tabular-nums text-mist">{atual.n === 0 ? `${topicos.length} tópicos` : `tópico ${Math.min(atual.n, topicos.length)} de ${topicos.length}`}</p>
      </div>
      <h2 className="font-display text-2xl leading-tight text-gold-bright">{tema.title}</h2>
      {next && <p className="rounded-lg border border-gold/30 bg-gold/5 px-3 py-1.5 text-sm text-sand">{next}</p>}

      <ol className="space-y-1.5">
        {topicos.map((tp, i) => {
          const scene = byId.get(tp.sceneId)
          const current = i === atual.n - 1
          const done = i < atual.n - 1
          const marco = tp.cards.some((c) => c.marco)
          const enfase = tp.enfaseId ? getEnfase(tp.enfaseId) : undefined
          const open = aberto === tp.sceneId
          const nota = notes.notes[tp.sceneId]?.trim()
          const falar = open && scene ? topicosDaCena(scene).linhas : []
          return (
            <li key={tp.sceneId} className={cn("rounded-xl border", current ? "border-gold bg-gold/10" : "border-border", done && "opacity-60")}>
              <button type="button" onClick={() => setAberto(open ? null : tp.sceneId)} className="flex w-full items-start gap-3 px-3 py-2 text-left" aria-expanded={open}>
                <span className={cn("mt-0.5 w-5 shrink-0 text-right font-mono text-sm tabular-nums", current ? "text-gold-bright" : "text-mist")}>{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className={cn("font-semibold", current ? "text-parchment" : "text-parchment/90", done && "line-through decoration-mist/50")}>
                      {tp.cards.map((c) => c.label).join(" · ")}
                    </span>
                    {tp.cards[0]?.sub && <span className="text-xs tabular-nums text-sand">{tp.cards[0].sub}</span>}
                    <span className="text-xs text-gold-bright">
                      {[marco && `★ marco · ${TEMPO_TEMA.marco} s`, enfase && `✦ ênfase${enfase.contraexemplo ? " (contraexemplo)" : ""}`, tp.game && `🎮 ${tp.game}`, tp.verse && `📖 ${tp.verse}`, nota && "📝 nota"].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {tp.line && <span className="mt-0.5 block text-sm leading-snug text-mist">{tp.line}</span>}
                </span>
                <ChevronDown className={cn("mt-1 size-4 shrink-0 text-mist transition-transform", open && "rotate-180")} aria-hidden />
              </button>
              {open && (
                <div className="space-y-2 border-t border-border px-3 py-2 pl-11 text-sm">
                  {falar.length > 0 && (
                    <ul className="space-y-1">
                      {falar.map((l) => (
                        <li key={l} className="flex gap-2 leading-snug text-parchment/90">
                          <span className="text-gold" aria-hidden>
                            •
                          </span>
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {nota && <p className="whitespace-pre-line rounded-lg border border-sky-300/30 bg-sky-300/5 px-3 py-2 text-sky-100">{nota}</p>}
                  {!falar.length && !nota && <p className="text-mist">Sem tópicos do resumo nem nota neste item.</p>}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <div className="space-y-2 rounded-xl border border-sky-300/30 p-3">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-sky-200">
          <MessageCircleQuestion className="size-4" aria-hidden /> Pergunta ao público · você escreve
        </p>
        <textarea
          value={texto}
          onChange={(e) => notes.change(key, e.target.value.slice(0, PERGUNTA_MAX))}
          disabled={semNuvem}
          maxLength={PERGUNTA_MAX}
          rows={2}
          placeholder={semNuvem ? "Indisponível aqui (sem Supabase ou sem acesso de apresentador)." : `Uma pergunta para o público pensar neste tema (aparece no telão só quando você tocar em “Mostrar pergunta”). Cada uma soma uns ${TEMPO_TEMA.pergunta} s.`}
          className="w-full resize-y rounded-lg border border-border bg-night/70 px-3 py-2 text-base text-parchment placeholder:text-mist/60 focus:border-sky-300/60"
        />
        <div className="flex flex-wrap gap-2">
          {pergunta ? (
            <Button variant="outline" onClick={() => onPergunta(null)}>
              <EyeOff /> Esconder a pergunta
            </Button>
          ) : (
            <Button disabled={!texto.trim() || !podeMostrar} onClick={() => onPergunta(texto)}>
              <Eye /> Mostrar pergunta
            </Button>
          )}
          {pergunta && <p className="self-center text-sm text-sky-200">No telão agora. Some sozinha quando você avançar.</p>}
          {!pergunta && !podeMostrar && texto.trim() && <p className="self-center text-sm text-mist">A pergunta aparece nas telas do tema (título e imagens).</p>}
        </div>
      </div>
    </section>
  )
}
