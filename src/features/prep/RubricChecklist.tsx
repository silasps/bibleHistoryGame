import "server-only"

import { sequenceScenes } from "@/content"
import { etapaBudgetSeconds, etapaOfItem, etapas } from "@/content/etapas"
import { excerpts, items, weeks } from "@/content/overview"
import { perguntaKey, TEMAS, TEMPO_TEMA } from "@/content/overview/roteiro"
import { getReflectionNotes } from "@/content/private/reflections"
import { getWeekConnection } from "@/content/released/overview"
import { reflectionSlots, isFilled, type ReflectionSlot } from "@/content/reflections"
import { PRESENTATION_MAX_MINUTES, PRESENTATION_MIN_MINUTES, RUBRIC, RUBRIC_DATES, RUBRIC_SOURCE } from "@/content/rubric"
import { formatDuration } from "@/domain/timing"
import { authorTaskLinks } from "@/lib/author-sources"
import { cn } from "@/lib/utils"
import { LiveGamesPicker } from "./LiveGamesPicker"
import { ManualChecks } from "./ManualChecks"

type Status = "ok" | "falta" | "lembrete"

const STATUS_STYLE: Record<Status, string> = {
  ok: "bg-sage/20 text-sage",
  falta: "bg-ember/20 text-[#f6c3ad]",
  lembrete: "bg-sand/15 text-sand",
}

/** Espaço do autor com conteúdo (texto do jogo ou notas faladas privadas). */
const written = (slot?: ReflectionSlot) => !!slot && (isFilled(slot) || getReflectionNotes(slot.id).length > 0)

function Pill({ status, children }: { status: Status; children: React.ReactNode }) {
  return <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLE[status])}>{children}</span>
}

/**
 * Folha de notas do Manual: o que a apresentação pede e o que ainda falta.
 * Só aponta; nunca preenche nada pelo autor.
 */
export function RubricChecklist({ cnDigitado = {}, notas = {} }: { cnDigitado?: Record<string, { carater?: string; natureza?: string }>; notas?: Record<string, string> }) {
  const slot = (id: string) => reflectionSlots.find((s) => s.id === id)
  // O que o autor escreveu em "Minhas notas" no painel, na cena do espaço (a revelação pessoal fica no slide de C&N).
  const comNota = (slotId: string) => !!notas[`pausa-${slotId}`]?.trim()
  const pronto = (slotId: string) => written(slot(slotId)) || comNota(slotId)
  // A apresentação final tem as 11 semanas: a semana conta como pronta pelo conteúdo, não pelo status antigo.
  const temResumo = (week: number) => excerpts.some((e) => e.week === week)
  const tasks = authorTaskLinks()
  const scenes = sequenceScenes("visao-geral")
  // Rodada 7: cada pergunta ao público que o autor escreveu soma uns 30 s.
  const perguntas = TEMAS.filter((t) => notas[perguntaKey(t.id)]?.trim()).length
  const minutes = Math.round((scenes.filter((s) => !s.optional).reduce((n, s) => n + s.estimatedSeconds, 0) + perguntas * TEMPO_TEMA.pergunta) / 60)
  const optionalMinutes = Math.round(scenes.filter((s) => s.optional).reduce((n, s) => n + s.estimatedSeconds, 0) / 60)
  // Tempo estimado × referência do Manual, por etapa.
  const timeRows = etapas.map((e) => ({
    etapa: e,
    estimated: scenes.filter((s) => s.overview?.etapa === e.n).reduce((n, s) => n + s.estimatedSeconds, 0),
    budget: etapaBudgetSeconds(e.n),
  }))

  const weekRows = weeks.map((w) => {
    const etapas = [...new Set(items.filter((i) => i.week === w.week).map((i) => etapaOfItem(i.id)?.n))].filter(Boolean)
    return {
      week: w,
      etapas,
      stories: temResumo(w.week) && etapas.length > 0,
      verse: !!w.memoryVerseText?.length,
      prd: (getWeekConnection(w.week)?.blocks.length ?? 0) > 0,
      // Conta também o atributo digitado pelo lápis no painel (nuvem).
      character: written(slot(`s${w.week}-carater-natureza`)) || !!(cnDigitado[`s${w.week}-carater-natureza`]?.carater || cnDigitado[`s${w.week}-carater-natureza`]?.natureza),
      personal: written(slot(`s${w.week}-revelacao-pessoal`)) || comNota(`s${w.week}-carater-natureza`),
      task: tasks[String(w.week)]?.carater,
    }
  })
  const characterDone = weekRows.filter((r) => r.character).length
  const personalDone = weekRows.filter((r) => r.personal).length
  const semResumo = weekRows.filter((r) => !r.stories).map((r) => r.week.week)
  const semPrd = weekRows.filter((r) => !r.prd).map((r) => r.week.week)
  const lista = (ns: number[]) => (ns.length > 1 ? `${ns.slice(0, -1).join(", ")} e ${ns[ns.length - 1]}` : String(ns[0]))

  const rows: { label: string; points: string; status: Status; note: string }[] = [
    { ...RUBRIC.intro, status: pronto("abertura") ? "ok" : "falta", note: pronto("abertura") ? "Abertura com texto seu (espaço ou “Minhas notas”). Ela precisa dizer a finalidade: mostrar o PRD." : "Falta o seu texto da abertura (no espaço “abertura” ou em “Minhas notas” da cena). Ela precisa dizer a finalidade: mostrar o PRD." },
    {
      ...RUBRIC.weeks,
      status: weekRows.every((r) => r.stories && r.verse && r.prd) ? "ok" : "falta",
      note: [
        semResumo.length ? `Sem o seu resumo: semana ${lista(semResumo)}.` : "Todas as semanas com o seu resumo.",
        semPrd.length ? `Sem PRD: semana ${lista(semPrd)}.` : "Todas as semanas com PRD.",
        "Versículos: as 11 semanas.",
      ].join(" "),
    },
    {
      ...RUBRIC.personal,
      status: personalDone > 0 ? "ok" : "lembrete",
      note: `Rodada 6: a revelação pessoal fica junto do C&N, no fim de cada semana (o slide de C&N tem 25 s). ${personalDone} de ${weekRows.length} semanas com nota sua (“Minhas notas” no slide de C&N).`,
    },
    { ...RUBRIC.character, status: characterDone === weekRows.length ? "ok" : "falta", note: `${characterDone} de ${weekRows.length} semanas com o atributo de C&N.` },
    { ...RUBRIC.conclusion, status: pronto("conclusao") ? "ok" : "falta", note: pronto("conclusao") ? "Conclusão com texto seu (espaço ou “Minhas notas”)." : "Falta o seu texto da conclusão (no espaço “conclusão” ou em “Minhas notas” da cena)." },
    { ...RUBRIC.timeline, status: "ok", note: "Em cada tema, a linha do tempo dele acende ponto a ponto, com os 18 marcos em destaque; no C&N, a linha da semana; no fim, a linha inteira até hoje." },
    {
      ...RUBRIC.time,
      status: minutes >= PRESENTATION_MIN_MINUTES && minutes <= PRESENTATION_MAX_MINUTES ? "ok" : "falta",
      note: `Estimativa da apresentação inteira (11 semanas): ${minutes} min${perguntas ? `, com ${perguntas} ${perguntas === 1 ? "pergunta" : "perguntas"} ao público` : ""}, sem contar os jogos (cada jogo ao vivo é uma parada de uns 20 s; marque abaixo)${optionalMinutes ? `, mais ${optionalMinutes} min de cenas opcionais` : ""}. O Manual pede entre ${PRESENTATION_MIN_MINUTES} e ${PRESENTATION_MAX_MINUTES} min.`,
    },
    { ...RUBRIC.guests, status: "lembrete", note: "Convide com antecedência." },
  ]

  return (
    <section aria-labelledby="folha-de-notas" className="space-y-5 rounded-2xl border border-gold/30 bg-ink p-5">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">{RUBRIC_SOURCE}</p>
        <h2 id="folha-de-notas" className="mt-1 font-display text-3xl text-parchment">
          Folha de notas: o que ainda falta
        </h2>
        <p className="mt-1 text-sm text-mist">O app só confere. O conteúdo de cada item é seu.</p>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.label} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-4">
            <div className="min-w-0">
              <p className="text-parchment">
                {r.label} <span className="font-mono text-xs text-gold">({r.points})</span>
              </p>
              <p className="text-sm text-mist">{r.note}</p>
            </div>
            <Pill status={r.status}>{r.status === "ok" ? "ok" : r.status === "falta" ? "falta" : "lembrete"}</Pill>
          </li>
        ))}
      </ul>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="text-left text-[0.65rem] uppercase tracking-[0.2em] text-mist">
              <th className="py-2 pr-3 font-medium">Semana</th>
              <th className="py-2 pr-3 font-medium">Etapas</th>
              <th className="py-2 pr-3 font-medium">Histórias</th>
              <th className="py-2 pr-3 font-medium">Versículo</th>
              <th className="py-2 pr-3 font-medium">PRD</th>
              <th className="py-2 pr-3 font-medium">C&amp;N</th>
              <th className="py-2 pr-3 font-medium">Revelação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {weekRows.map((r) => {
              const mark = (ok: boolean) => <Pill status={ok ? "ok" : "falta"}>{ok ? "ok" : "falta"}</Pill>
              return (
                <tr key={r.week.week}>
                  <td className="py-2 pr-3 text-parchment">
                    {r.week.week} · {r.week.title}
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs text-mist">{r.etapas.join(", ") || "—"}</td>
                  <td className="py-2 pr-3">{mark(r.stories)}</td>
                  <td className="py-2 pr-3">{mark(r.verse)}</td>
                  <td className="py-2 pr-3">{mark(r.prd)}</td>
                  <td className="py-2 pr-3">
                    {mark(r.character)}
                    {!r.character && r.task && (
                      <a href={r.task} target="_blank" rel="noreferrer" className="ml-2 text-xs text-gold underline">
                        sua Task 3
                      </a>
                    )}
                  </td>
                  <td className="py-2 pr-3">{mark(r.personal)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <caption className="pb-2 text-left text-xs uppercase tracking-[0.2em] text-mist">Tempo por etapa: estimado × referência do Manual</caption>
          <thead>
            <tr className="text-left text-[0.65rem] uppercase tracking-[0.2em] text-mist">
              <th className="py-2 pr-3 font-medium">Etapa</th>
              <th className="py-2 pr-3 font-medium">Estimado</th>
              <th className="py-2 pr-3 font-medium">Referência</th>
              <th className="py-2 pr-3 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono tabular-nums">
            {timeRows.map(({ etapa, estimated, budget }) => {
              const pending = etapa.status === "aguardando_material"
              const over = estimated - budget
              return (
                <tr key={etapa.n} className={pending ? "text-mist" : "text-parchment"}>
                  <td className="py-2 pr-3 font-sans">
                    {etapa.n} · {etapa.title}
                  </td>
                  <td className="py-2 pr-3">{pending ? "—" : formatDuration(estimated * 1000)}</td>
                  <td className="py-2 pr-3">{formatDuration(budget * 1000)}</td>
                  <td className="py-2 pr-3 font-sans">
                    {pending ? <span className="text-xs">aguarda material</span> : over > 15 ? <Pill status="falta">{`+${formatDuration(over * 1000)}`}</Pill> : <Pill status="ok">ok</Pill>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-mist">
          Referência: o tempo de compartilhamento de cada semana no Manual (10, 13, 16, 22, 25, 28, 31, 34, 37, 40 e 45 min, acumulados), dividido entre as etapas pela quantidade de itens. Abertura e conclusão saem desse mesmo total.
        </p>
      </div>

      <LiveGamesPicker baseSeconds={scenes.filter((s) => !s.optional).reduce((n, s) => n + s.estimatedSeconds, 0) + perguntas * TEMPO_TEMA.pergunta} maxMinutes={PRESENTATION_MAX_MINUTES} />
      <ManualChecks items={[{ id: "convidado-1", label: "1º convidado de fora da escola" }, { id: "convidado-2", label: "2º convidado de fora da escola" }, { id: "ensaio-at", label: RUBRIC_DATES.rehearsal }]} />
      <p className="text-sm text-sand">{RUBRIC_DATES.final}.</p>
    </section>
  )
}
