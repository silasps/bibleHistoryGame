import { AlertTriangle } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { unlockPresenter } from "@/app/actions/presenter"
import { getEvidence, getSceneEntry, getSequence, sequences, sequenceScenes } from "@/content"
import { CONNECTION_LABEL } from "@/content/labels"
import { getPresenterNotes } from "@/content/private"
import { formatRefs } from "@/content/refs"
import { getReleasedSynthesis } from "@/content/released"
import { excerptsForItem } from "@/content/overview"
import { getSlot, isFilled } from "@/content/reflections"
import { getReflectionNotes } from "@/content/private/reflections"
import { getBeat, getEtapaById } from "@/content/etapas"
import { APOIO } from "@/content/etapas/apoio"
import { MOMENTOS } from "@/content/etapas/momentos"
import { aprofundarDe } from "@/content/overview/aprofundar"
import { FALAS } from "@/content/etapas/falas"
import { enfaseSeconds, getEnfase, TEMA_ENFASE } from "@/content/etapas/enfases"
import { getFechamento, LINHA_FINAL } from "@/content/overview/fechamento"
import { formatRef } from "@/content/refs"
import { RubricChecklist } from "@/features/prep/RubricChecklist"
import { authorTaskLinks } from "@/lib/author-sources"
import { presenterUnlocked } from "@/lib/presenter-access"
import { readCnAtributos, readPresenterNotes } from "@/data/supabase/notes"

export const metadata: Metadata = { title: "Área de preparação", robots: { index: false } }
export const dynamic = "force-dynamic"

type Props = { searchParams: Promise<{ seq?: string }> }

/**
 * Roteiro privado para estudo ANTES da apresentação. Renderizado só no
 * servidor; nunca é aberto pelo painel de palco nem pelo telão.
 */
export default async function PrepPage({ searchParams }: Props) {
  const seq = getSequence((await searchParams).seq ?? "") ?? sequences[0]
  const tasks = authorTaskLinks()

  if (!(await presenterUnlocked())) {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-16">
        <h1 className="font-display text-4xl text-parchment">Área de preparação</h1>
        <form action={unlockPresenter} className="space-y-3">
          <input type="hidden" name="seq" value={seq.id} />
          <input name="code" type="password" required placeholder="Código do apresentador" aria-label="Código do apresentador" className="h-12 w-full rounded-xl border border-input bg-night/60 px-3" />
          <button className="h-12 w-full rounded-full bg-gold font-semibold text-primary-foreground">Entrar</button>
        </form>
      </main>
    )
  }

  // O que o autor escreveu em "Minhas notas" no painel (Supabase).
  const cloudNotes = await readPresenterNotes(seq.id)
  // C&N digitado pelo lápis no painel.
  const cnDigitado = await readCnAtributos(seq.id)

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div role="alert" className="flex items-start gap-3 rounded-2xl border-2 border-ember bg-ember/15 p-4 text-[#f6c3ad]">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p>
          <strong>Não projete esta página.</strong> É o roteiro privado para estudo. Durante a apresentação, as conexões são faladas de memória; o telão mostra só as imagens.
        </p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Área de preparação</p>
        <h1 className="mt-2 font-display text-5xl text-parchment">{seq.title}</h1>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {sequences.filter((s) => s.presentable).map((s) => (
            <Link key={s.id} href={`/presenter/prep?seq=${s.id}`} className={s.id === seq.id ? "rounded-full bg-gold px-3 py-1 text-primary-foreground" : "rounded-full border border-border px-3 py-1 text-mist"}>
              {s.title}
            </Link>
          ))}
        </nav>
      </div>
      {seq.id === "visao-geral" && <RubricChecklist cnDigitado={cnDigitado} notas={cloudNotes ?? {}} />}
      <ol className="space-y-4">
        {sequenceScenes(seq.id).map((scene, i) => {
          const notes = getPresenterNotes(scene.id)
          const ev = scene.releases ? getEvidence(scene.releases) : undefined
          const synthesis = ev ? getReleasedSynthesis(ev.id) : undefined
          return (
            <li key={scene.id} className="rounded-2xl border border-border bg-ink p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-mist">
                {i + 1} · {getSceneEntry(scene.id)?.episode.title} · ~{Math.round(scene.estimatedSeconds / 60)} min
              </p>
              <h2 className="mt-1 font-display text-2xl text-parchment">{scene.title}</h2>
              {notes ? (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-parchment/90">
                  {notes.talkingPoints.map((t, j) => (
                    <li key={j}>{t}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-mist">Sem notas para esta cena.</p>
              )}
              {notes?.transitionHint && <p className="mt-2 text-sm italic text-sand">Transição: {notes.transitionHint}</p>}
              {cloudNotes?.[scene.id] && (
                <div className="mt-3 rounded-lg border border-sky-300/30 bg-night/50 p-3 text-sm text-parchment/90">
                  <p className="text-[0.65rem] uppercase tracking-widest text-sky-200">Minhas notas (escritas no painel)</p>
                  <p className="mt-1 whitespace-pre-wrap">{cloudNotes[scene.id]}</p>
                </div>
              )}
              {scene.overview?.itemId && (
                <ul className="mt-3 space-y-2 text-sm">
                  {excerptsForItem(scene.overview.itemId).map((e) => (
                    <li key={e.id} className="rounded-lg border border-border bg-night/50 p-3 text-parchment/90">
                      <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-sand">Do resumo · semana {e.week}{e.pendingFact ? " · em revisão" : ""}</span>
                      {e.text}
                    </li>
                  ))}
                </ul>
              )}
              {(() => {
                // Rascunhos da Rodada 4 (aprofundar e momentos novos), com a fonte. Aguardam a revisão do autor.
                const ids = scene.overview?.itemId ? [scene.overview.itemId, ...(scene.overview.alsoItemIds ?? [])] : []
                const beat = scene.overview?.beatId ? getBeat(scene.overview.beatId) : undefined
                const momento = beat?.momento ? MOMENTOS[beat.momento] : undefined
                const lines = [
                  ...ids.flatMap((id) => {
                    const a = aprofundarDe(id)
                    return [...(a?.principal ? [{ tag: "Linha principal", l: a.principal }] : []), ...(a?.passos ?? []).map((l) => ({ tag: "Aprofundar", l })), ...(a?.apoio ?? []).map((l) => ({ tag: "Apoio · não vai ao telão nem ao painel", l }))]
                  }),
                  ...(momento?.principal ? [{ tag: "Momento · linha principal", l: momento.principal }] : []),
                  ...(momento?.passos ?? []).map((l) => ({ tag: "Momento · aprofundar", l })),
                ]
                if (beat?.momento && !momento?.principal) return <p className="mt-3 rounded-lg border border-dashed border-gold/40 p-3 text-sm text-sand">Aguardando o seu texto: por enquanto este momento mostra só a imagem.</p>
                if (!lines.length) return null
                return (
                  <ul className="mt-3 space-y-2 text-sm">
                    {lines.map(({ tag, l }, i) => (
                      <li key={i} className="rounded-lg border border-gold/25 bg-night/50 p-3 text-parchment/90">
                        <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Rascunho · {tag}</span>
                        {l.text}
                        <span className="mt-1 block text-xs text-mist">
                          {l.refs.length > 0 && <>{formatRefs(l.refs, "long")} · </>}
                          {l.kind === "interpretacao" ? "interpretação · " : l.kind === "contexto" ? "contexto histórico · " : ""}
                          {l.fonte}
                        </span>
                      </li>
                    ))}
                  </ul>
                )
              })()}
              {(() => {
                // Rodada 6: ênfase para jovens, linha final e fechamento. Tudo em rascunho, com a fonte, para a sua revisão.
                const enfase = scene.overview?.enfaseId ? getEnfase(scene.overview.enfaseId) : undefined
                const fech = scene.overview?.fechamentoId ? getFechamento(scene.overview.fechamentoId) : undefined
                const linhaFinal = scene.overview?.role === "linha" && scene.overview.linha === "final"
                if (!enfase && !fech && !linhaFinal) return null
                return (
                  <div className="mt-3 space-y-2 rounded-xl border border-gold/40 bg-night/50 p-4 text-sm">
                    {enfase && (
                      <>
                        <p className="text-xs uppercase tracking-[0.25em] text-gold">
                          Ênfase para jovens · {enfase.nivel} · {enfaseSeconds(enfase)} s · etiqueta “{TEMA_ENFASE}” · {enfase.status}
                        </p>
                        {enfase.contraexemplo && <p className="text-mist">Exemplo ruim: o último passo é o que a pessoa escolheu.</p>}
                        {enfase.idade && <p className="text-parchment/90">Idade no telão: {enfase.idade.texto} · {formatRef(enfase.idade.ref, "long")}</p>}
                        {enfase.passos.length === 0 && <p className="text-parchment/90">Os passos são os do momento (acima).</p>}
                        <ol className="space-y-2">
                          {enfase.passos.map((p) => (
                            <li key={p.text} className="rounded-lg border border-gold/25 p-3 text-parchment/90">
                              <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Rascunho · {p.rotulo}</span>
                              {p.text}
                              <span className="mt-1 block text-xs text-mist">
                                {formatRefs(p.refs, "long")} · {p.kind === "interpretacao" ? "interpretação" : p.kind === "parafrase" ? "paráfrase da NAA" : "narração"} · {p.fonte}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                    {linhaFinal && (
                      <>
                        <p className="text-xs uppercase tracking-[0.25em] text-gold">Linha final · {LINHA_FINAL.hoje} · {LINHA_FINAL.antes} · {LINHA_FINAL.depois}</p>
                        {LINHA_FINAL.passos.map((l) => (
                          <p key={l.text} className="rounded-lg border border-gold/25 p-3 text-parchment/90">
                            <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Rascunho · interpretação</span>
                            {l.text} <span className="block text-xs text-mist">{l.label}</span>
                          </p>
                        ))}
                      </>
                    )}
                    {fech && (
                      <>
                        <p className="text-xs uppercase tracking-[0.25em] text-gold">Fechamento · {fech.rotulo}{fech.pergunta ? ` · pergunta do tema: “${TEMA_ENFASE}”` : ""}</p>
                        {fech.frase && (
                          <p className="rounded-lg border border-gold/25 p-3 text-parchment/90">
                            <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Rascunho · interpretação</span>
                            {fech.frase.text} <span className="block text-xs text-mist">{formatRefs(fech.frase.refs, "long")} · {fech.frase.label}</span>
                          </p>
                        )}
                        {fech.versiculoDaSemana && <p className="text-mist">Retoma o versículo do plano da semana {fech.versiculoDaSemana} (texto da NAA já conferido).</p>}
                        {fech.citacoes.map((c) => (
                          <p key={c.text} className="rounded-lg border border-border p-3 font-display text-lg text-parchment">
                            “{c.text}” <span className="block font-sans text-xs text-mist">{formatRefs(c.refs, "long")} · NAA conferida em 03/12/2026</span>
                          </p>
                        ))}
                        {fech.chefoes && (
                          <p className="rounded-lg border border-gold/25 p-3 text-parchment/90">
                            <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Chefões · escolhida por você</span>
                            {fech.chefoes.text} <span className="block text-xs text-mist">{formatRefs(fech.chefoes.refs, "long")} · {fech.chefoes.label} · entra com a imagem, antes da frase final</span>
                          </p>
                        )}
                        {fech.fecho && (
                          <p className="rounded-lg border border-gold/25 p-3 text-parchment/90">
                            <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-gold">Frase final · interpretação</span>
                            {fech.fecho.text} <span className="block text-xs text-mist">{formatRefs(fech.fecho.refs, "long")} · {fech.fecho.label} · aparece no “Aprofundar” (ou na Próxima)</span>
                          </p>
                        )}
                        {fech.perguntaFinal && (
                          <p className="rounded-lg border border-sky-300/30 p-3 text-parchment/90">
                            <span className="mr-2 text-[0.65rem] uppercase tracking-widest text-sky-200">Pergunta de reflexão · sua</span>
                            {fech.perguntaFinal.text} <span className="block text-xs text-mist">{fech.perguntaFinal.label} · depois da frase final, é a última tela da apresentação</span>
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )
              })()}
              {(() => {
                // A fala do autor deste momento (texto completo, para ensaiar).
                const id = scene.overview?.beatId ? getBeat(scene.overview.beatId)?.fala : getEtapaById("o-comeco")?.games.find((g) => `jogo-${g.id}` === scene.id)?.fala
                const fala = id ? FALAS[id] : undefined
                if (!fala) return null
                return (
                  <div className="mt-3 space-y-1 rounded-lg border border-border bg-night/50 p-3 text-sm text-parchment/90">
                    <p className="text-[0.65rem] uppercase tracking-widest text-sand">Sua fala{fala.kind === "interpretacao" ? " · interpretação sua" : ""}</p>
                    <p>{fala.text}</p>
                    {id && APOIO[id] && (
                      <>
                        <p className="pt-2 text-[0.65rem] uppercase tracking-widest text-sand">Material de apoio · interpretação · não vai ao telão</p>
                        <p>{APOIO[id].text}</p>
                        <p className="text-mist">{formatRefs(APOIO[id].refs, "long")}</p>
                      </>
                    )}
                  </div>
                )
              })()}
              {scene.overview?.slotId && (() => {
                const slot = getSlot(scene.overview.slotId)
                const week = scene.overview.week
                const links = week ? tasks[String(week)] : undefined
                const notes = getReflectionNotes(scene.overview.slotId)
                return (
                  <div className="mt-3 space-y-2 rounded-xl border border-dashed border-gold/40 p-4 text-sm">
                    <p className="text-xs uppercase tracking-[0.25em] text-gold">Espaço do autor · {slot && isFilled(slot) ? "preenchido" : "vazio (pausa só com imagem)"}</p>
                    {scene.overview.pontos && (
                      <p className="text-parchment/90">
                        Caráter e Natureza: {slot?.cn.length ? slot.cn.map((a) => `${a.tipo === "natureza" ? "natureza" : "caráter"} · ${a.nome}${a.refs.length ? ` (${formatRefs(a.refs, "long")})` : ""}`).join("; ") : "falta o atributo que você vai dizer"}. A linha do telão mostra {scene.overview.pontos.length} tópicos deste trecho. A sua revelação pessoal da semana entra aqui, junto do C&N.
                      </p>
                    )}
                    {slot?.pergunta && <p className="font-display text-xl text-parchment">{slot.pergunta}</p>}
                    {notes.map((n, i) => <p key={i} className="text-parchment/90">{n}</p>)}
                    {links && (
                      <p className="text-mist">
                        Referência:{" "}
                        {links.carater && <a className="text-gold underline" href={links.carater} target="_blank" rel="noreferrer">Task 3 · Caráter e Natureza</a>}
                        {links.principios && <> · <a className="text-gold underline" href={links.principios} target="_blank" rel="noreferrer">Task 5 · Princípios</a></>}
                      </p>
                    )}
                    <p className="text-xs text-mist">Para preencher: src/content/reflections/index.ts (veja docs/reflexoes.md).</p>
                  </div>
                )
              })()}
              {ev?.connection && synthesis && (
                <div className="mt-4 space-y-2 rounded-xl border border-gold/30 bg-night/60 p-4 text-sm">
                  <p className="text-xs uppercase tracking-[0.25em] text-gold">
                    {ev.showClassification ? `Conexão · ${CONNECTION_LABEL[ev.connection.primary].label}` : "Versículo e conexão da semana"} · {formatRefs(ev.connection.basis)}
                  </p>
                  {ev.showClassification ? (
                    <p className="text-parchment/90">{synthesis.classificationNote}</p>
                  ) : (
                    synthesis.blocks.map((b, i) => <p key={i} className={b.kind === "texto_biblico" ? "font-display text-lg text-parchment" : "text-parchment/90"}>{b.text}</p>)
                  )}
                  <p className="text-mist">Liberada no celular só depois que você terminar de falar (botão “Liberar pista”).</p>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </main>
  )
}
