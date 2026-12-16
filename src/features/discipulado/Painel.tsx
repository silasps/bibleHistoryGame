"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, FileText, Monitor, Moon, RotateCcw, Square, Sun, Timer } from "lucide-react"
import type { NotaDaFala } from "@/content/discipulado/fala"
import { getSlide, ROTEIRO, ROTULOS, type SlideDiscipulado } from "@/content/discipulado/roteiro"
import { anterior, formatMin, posValida, proxima, tempoAte, tempoTotal, visiveis, type PosDiscipulado } from "@/domain/discipulado"
import { clickerAction } from "@/features/presentation/clicker"
import { cn } from "@/lib/utils"
import { abrirCanal, CHAVE_ESTADO, gravarLocal, lerLocal, type EstadoTelao } from "./canal"
import { Palco } from "./Palco"

// O painel do pregador: o que falar agora (clique a clique), o versículo para
// ler, a prévia do telão, o que vem a seguir, o relógio e a lista de slides
// (marque o que entra hoje). Tudo fica salvo neste navegador.

const CHAVES = { pos: "discipulado-pos", marcados: "discipulado-marcados", claro: "discipulado-claro", fonte: "discipulado-fonte", inicio: "discipulado-inicio" }
const FONTES = ["text-base", "text-lg", "text-xl", "text-2xl", "text-3xl"]

const ladoDe = (slide: SlideDiscipulado) => (ROTEIRO.indexOf(slide) % 2 ? "direita" : "esquerda")

function descreverPasso(slide: SlideDiscipulado, k: number): string {
  if (k === 0) return "O slide aparece"
  const p = slide.passos[k - 1]
  if ("v" in p) return `${p.rotulo ? `${ROTULOS[p.rotulo]} · ` : ""}${p.v.ref}`
  if ("frase" in p) return `Frase: ${p.frase}`
  return `Aparece: ${p.itens.map((i) => i.rotulo).join(", ")}`
}

const ocultosDe = (m: Record<string, boolean>) => new Set(ROTEIRO.filter((s) => !(m[s.id] ?? !s.extra)).map((s) => s.id))

/** Roda só no navegador (ver SoNoNavegador): o estado inicial vem do que ficou salvo aqui. */
export function PainelDiscipulado({ fala }: { fala: Record<string, NotaDaFala[][]> }) {
  const [marcados, setMarcados] = useState<Record<string, boolean>>(() => lerLocal(CHAVES.marcados, {}))
  const [pos, setPos] = useState<PosDiscipulado>(
    () => posValida(ROTEIRO, ocultosDe(lerLocal(CHAVES.marcados, {})), lerLocal<PosDiscipulado | null>(CHAVES.pos, null)) ?? { id: ROTEIRO[0].id, p: 0 },
  )
  const [claro, setClaro] = useState(() => lerLocal(CHAVES.claro, false))
  const [preto, setPreto] = useState(false)
  const [fonte, setFonte] = useState(() => lerLocal(CHAVES.fonte, 2))
  const [inicio, setInicio] = useState<number | null>(() => lerLocal<number | null>(CHAVES.inicio, null))
  const [agora, setAgora] = useState(() => Date.now())

  const ocultos = useMemo(() => ocultosDe(marcados), [marcados])

  useEffect(() => {
    if (!inicio) return
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [inicio])

  // O telão recebe o estado a cada mudança (e quando abre, pelo "ola").
  const estado: EstadoTelao = useMemo(() => ({ id: pos.id, p: pos.p, claro, preto }), [pos, claro, preto])
  const estadoRef = useRef(estado)
  const canal = useRef<ReturnType<typeof abrirCanal> | null>(null)
  const comandoRef = useRef<(cmd: "next" | "prev" | "blank") => void>(() => {})

  useEffect(() => {
    const c = abrirCanal((m) => {
      if (m.t === "ola") c.post({ t: "estado", estado: estadoRef.current })
      if (m.t === "cmd") comandoRef.current(m.cmd)
    })
    canal.current = c
    return () => c.close()
  }, [])

  useEffect(() => {
    estadoRef.current = estado
    canal.current?.post({ t: "estado", estado })
    gravarLocal(CHAVE_ESTADO, estado)
    gravarLocal(CHAVES.pos, pos)
    gravarLocal(CHAVES.claro, claro)
  }, [estado, pos, claro])

  const ir = useCallback(
    (nova: PosDiscipulado | null) => {
      if (!nova) return
      setPreto(false)
      setPos(nova)
      if (!inicio) {
        const t = Date.now()
        setInicio(t)
        setAgora(t)
        gravarLocal(CHAVES.inicio, t)
      }
    },
    [inicio],
  )
  const avancar = useCallback(() => ir(proxima(ROTEIRO, ocultos, pos)), [ir, ocultos, pos])
  const voltar = useCallback(() => ir(anterior(ROTEIRO, ocultos, pos)), [ir, ocultos, pos])

  useEffect(() => {
    comandoRef.current = (cmd) => (cmd === "next" ? avancar() : cmd === "prev" ? voltar() : setPreto((b) => !b))
  }, [avancar, voltar])

  // Passador de slides com o foco no painel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const acao = clickerAction(e, { verticalArrows: false })
      if (!acao || acao === "fullscreen") return
      e.preventDefault()
      comandoRef.current(acao)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const marcar = (id: string, visivel: boolean) => {
    const m = { ...marcados, [id]: visivel }
    setMarcados(m)
    gravarLocal(CHAVES.marcados, m)
    if (!visivel && id === pos.id) {
      const oc = ocultosDe(m)
      setPos(proxima(ROTEIRO, oc, { id, p: getSlide(id)!.passos.length }) ?? posValida(ROTEIRO, oc, null) ?? pos)
    }
  }
  const mudarFonte = (d: number) => {
    const f = Math.max(0, Math.min(FONTES.length - 1, fonte + d))
    setFonte(f)
    gravarLocal(CHAVES.fonte, f)
  }
  const zerarRelogio = () => {
    setInicio(null)
    gravarLocal(CHAVES.inicio, null)
  }
  const abrirTelao = () => window.open("/discipulado/telao", "telao-discipulado", "popup,width=1280,height=720")

  const slide = getSlide(pos.id) ?? ROTEIRO[0]
  const lista = visiveis(ROTEIRO, ocultos)
  const numero = lista.findIndex((s) => s.id === slide.id) + 1
  const seguinte = proxima(ROTEIRO, ocultos, pos)
  const slideSeguinte = seguinte ? getSlide(seguinte.id) : undefined
  const notas = fala[slide.id]?.[pos.p] ?? []
  const passoAtual = pos.p > 0 ? slide.passos[pos.p - 1] : undefined
  const total = tempoTotal(ROTEIRO, ocultos)
  const decorrido = inicio ? (agora - inicio) / 1000 : 0
  const previsto = tempoAte(ROTEIRO, ocultos, slide.id)
  const diferenca = decorrido - previsto

  return (
    <div className="flex min-h-dvh flex-col bg-night pb-24 text-parchment">
      <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-ink/95 px-4 py-2 backdrop-blur">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Discipulado · painel do pregador</p>
          <p className="truncate font-display text-xl">De volta às bases</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm tabular-nums">
          <Timer className="size-4 text-gold" aria-hidden />
          {inicio ? (
            <>
              <span className="font-semibold">{formatMin(decorrido)}</span>
              <span className="text-mist">/ previsto {formatMin(previsto)}</span>
              <span className={cn("font-semibold", diferenca > 60 ? "text-rose" : diferenca < -60 ? "text-sage" : "text-mist")}>
                {diferenca >= 0 ? "+" : ""}
                {formatMin(diferenca)}
              </span>
              <button type="button" onClick={zerarRelogio} className="ml-1 rounded-full p-1 text-mist hover:text-parchment" aria-label="Zerar o relógio" title="Zerar o relógio">
                <RotateCcw className="size-3.5" />
              </button>
            </>
          ) : (
            <span className="text-mist">o relógio começa na 1ª Próxima</span>
          )}
          <span className="text-mist">· total {formatMin(total)}</span>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Botao onClick={abrirTelao} icone={<Monitor className="size-4" />}>
            Abrir telão
          </Botao>
          <Botao onClick={() => setClaro((b) => !b)} icone={claro ? <Sun className="size-4" /> : <Moon className="size-4" />} ativo={claro}>
            Telão {claro ? "claro" : "escuro"}
          </Botao>
          <Botao onClick={() => setPreto((b) => !b)} icone={<Square className="size-4" />} ativo={preto}>
            Tela preta
          </Botao>
          <div className="flex overflow-hidden rounded-full border border-border">
            <button type="button" onClick={() => mudarFonte(-1)} className="px-3 py-1.5 text-sm hover:bg-navy-2" aria-label="Letra menor">
              A−
            </button>
            <button type="button" onClick={() => mudarFonte(1)} className="border-l border-border px-3 py-1.5 text-sm hover:bg-navy-2" aria-label="Letra maior">
              A+
            </button>
          </div>
          <Link href="/discipulado/roteiro" target="_blank" className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm text-mist hover:bg-navy-2 hover:text-parchment">
            <FileText className="size-4" /> Roteiro
          </Link>
        </div>
      </header>

      <main className="grid flex-1 gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_440px]">
        <section className="min-w-0">
          <p className="text-sm text-mist">
            <span className="font-semibold uppercase tracking-[0.2em] text-gold">{slide.parte}</span> · slide {numero} de {lista.length} · passo {pos.p} de {slide.passos.length}
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold md:text-5xl">{slide.titulo}</h1>
          {slide.sub && <p className="mt-1 text-sand">{slide.sub}</p>}

          {passoAtual && "v" in passoAtual && (
            <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                Ler · {passoAtual.v.ref}
                {passoAtual.rotulo ? ` · ${ROTULOS[passoAtual.rotulo]}` : ""}
              </p>
              <p className={cn("mt-2 font-display leading-snug", FONTES[Math.min(fonte + 1, FONTES.length - 1)])}>{passoAtual.v.texto}</p>
            </div>
          )}
          {passoAtual && "itens" in passoAtual && (
            <p className="mt-5 rounded-2xl border border-border bg-navy/40 px-5 py-3 text-mist">
              No telão agora: <strong className="text-parchment">{passoAtual.itens.map((i) => i.rotulo).join(", ")}</strong>
            </p>
          )}
          {passoAtual && "frase" in passoAtual && (
            <p className="mt-5 rounded-2xl border border-border bg-navy/40 px-5 py-3 text-mist">
              No telão agora: <strong className="text-parchment">{passoAtual.frase}</strong>
            </p>
          )}

          <ul className={cn("mt-5 space-y-3", FONTES[fonte])}>
            {notas.map((n, k) => (
              <LinhaNota key={k} nota={n} />
            ))}
            {!notas.length && <li className="text-mist">Sem fala neste passo.</li>}
          </ul>

          <div className="mt-6 rounded-2xl border border-border bg-ink/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-mist">Neste slide</p>
            <ol className="mt-2 space-y-1">
              {Array.from({ length: slide.passos.length + 1 }, (_, k) => (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => ir({ id: slide.id, p: k })}
                    className={cn("w-full rounded-lg px-3 py-1.5 text-left text-sm", k === pos.p ? "bg-gold/15 font-semibold text-parchment" : k < pos.p ? "text-mist" : "text-sand hover:bg-navy-2")}
                  >
                    {k}. {descreverPasso(slide, k)}
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-mist">
              Próxima:{" "}
              <strong className="text-parchment">
                {seguinte && seguinte.id === slide.id ? descreverPasso(slide, seguinte.p) : slideSeguinte ? `slide “${slideSeguinte.titulo}”` : "fim da apresentação"}
              </strong>
            </p>
          </div>
          <p className="mt-4 text-xs text-mist">
            Legenda: <span className="text-sage">sua fala</span> = palavras suas da apresentação da escola · <span className="text-clay">interpretação</span> = leitura que pode ser
            contestada · <span className="text-rose">sugestão</span> = troque pela sua · sem marca = rascunho a partir do texto citado.
          </p>
        </section>

        <aside className="min-w-0 space-y-4">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-mist">No telão</p>
            <div data-telao={claro ? "claro" : undefined} className="overflow-hidden rounded-xl border border-border">
              <Palco slide={slide} passo={pos.p} lado={ladoDe(slide)} preto={preto} />
            </div>
          </div>
          {seguinte && slideSeguinte && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-mist">A seguir</p>
              <div data-telao={claro ? "claro" : undefined} className="w-2/3 overflow-hidden rounded-lg border border-border opacity-80">
                <Palco slide={slideSeguinte} passo={seguinte.p} lado={ladoDe(slideSeguinte)} />
              </div>
            </div>
          )}
          <div className="rounded-xl border border-border bg-ink/70">
            <p className="flex items-center justify-between border-b border-border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-mist">
              <span>Slides de hoje</span>
              <span className="normal-case tracking-normal">
                {lista.length} de {ROTEIRO.length} · {formatMin(total)}
              </span>
            </p>
            <ul className="max-h-[48dvh] overflow-y-auto py-1">
              {ROTEIRO.map((s) => {
                const visivel = !ocultos.has(s.id)
                return (
                  <li key={s.id} className={cn("flex items-center gap-2 px-3 py-1", s.id === slide.id && "bg-gold/15")}>
                    <input type="checkbox" checked={visivel} onChange={(e) => marcar(s.id, e.target.checked)} className="size-4 accent-[var(--gold)]" aria-label={`Mostrar “${s.titulo}”`} />
                    <button type="button" disabled={!visivel} onClick={() => ir({ id: s.id, p: 0 })} className={cn("min-w-0 flex-1 truncate text-left text-sm", visivel ? "text-parchment hover:text-gold-bright" : "text-mist/60 line-through")}>
                      <span className="text-mist">{s.parte} · </span>
                      {s.titulo}
                      {s.extra && <span className="ml-1.5 rounded-full border border-border px-1.5 text-[10px] uppercase tracking-wider text-mist">extra</span>}
                    </button>
                    <span className="text-xs tabular-nums text-mist">{formatMin(s.segundos)}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-ink/95 px-4 py-3 backdrop-blur">
        <button type="button" onClick={voltar} className="flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-lg hover:bg-navy-2">
          <ChevronLeft className="size-5" /> Voltar
        </button>
        <p className="hidden flex-1 text-center text-xs text-mist md:block">Passador ou teclado: → / espaço / Page Down avança · ← / Page Up volta · B deixa o telão preto</p>
        <button type="button" onClick={avancar} disabled={!seguinte} className="ml-auto flex items-center gap-2 rounded-xl bg-gold px-8 py-3 text-lg font-semibold text-night hover:bg-gold-bright disabled:opacity-40">
          Próxima <ChevronRight className="size-5" />
        </button>
      </footer>
    </div>
  )
}

function Botao({ onClick, icone, ativo, children }: { onClick: () => void; icone: React.ReactNode; ativo?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm", ativo ? "border-gold bg-gold/15 text-gold-bright" : "border-border text-mist hover:bg-navy-2 hover:text-parchment")}>
      {icone}
      {children}
    </button>
  )
}

const MARCA: Record<NonNullable<NotaDaFala["tipo"]>, { rotulo: string; cor: string }> = {
  autor: { rotulo: "sua fala", cor: "text-sage border-sage/50" },
  int: { rotulo: "interpretação", cor: "text-clay border-clay/50" },
  sugestao: { rotulo: "sugestão", cor: "text-rose border-rose/50" },
  confira: { rotulo: "confira", cor: "text-mist border-border" },
}

function LinhaNota({ nota }: { nota: NotaDaFala }) {
  if (nota.tipo === "confira") {
    return (
      <li className="rounded-xl border border-border bg-navy/40 px-4 py-2 text-[0.8em] text-mist">
        <span className="font-semibold text-sand">Confira: </span>
        {nota.t}
        {nota.ref && <span className="ml-1.5 text-gold">{nota.ref}</span>}
      </li>
    )
  }
  const marca = nota.tipo ? MARCA[nota.tipo] : undefined
  return (
    <li className="flex gap-3 leading-snug">
      <span aria-hidden className="mt-[0.55em] size-2 shrink-0 rounded-full bg-gold" />
      <span>
        {nota.t}
        {nota.ref && <span className="ml-2 whitespace-nowrap text-[0.75em] font-semibold text-gold">{nota.ref}</span>}
        {marca && <span className={cn("ml-2 whitespace-nowrap rounded-full border px-2 py-0.5 align-middle text-[11px] uppercase tracking-wider", marca.cor)}>{marca.rotulo}</span>}
      </span>
    </li>
  )
}
