"use client"

import { AnimatePresence, motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { artFile } from "@/components/art/art-files"
import { ROTULOS, type ItemGaleria, type Passo, type Rotulo, type SlideDiscipulado } from "@/content/discipulado/roteiro"
import { useFx } from "@/fx/useFx"
import { cn } from "@/lib/utils"

// O telão do Discipulado. Unidades cqw/cqh: o mesmo palco serve para o telão
// (tela inteira) e para as prévias do painel. Imagens grandes e letras grandes,
// pensando num projetor fraco em sala clara (ver "Telão claro").

const arte = (nome?: string) => (nome ? artFile("items", nome) : undefined)

type Cartao = { rotulo?: Rotulo; texto: string; ref?: string }

/** O versículo ou a frase do passo atual (o mais recente até aqui). */
export function cartaoAtual(slide: SlideDiscipulado, passo: number): Cartao | undefined {
  for (let k = Math.min(passo, slide.passos.length) - 1; k >= 0; k--) {
    const p = slide.passos[k]
    if ("v" in p) return { rotulo: p.rotulo, texto: p.v.texto, ref: p.v.ref }
    if ("frase" in p) return { rotulo: p.rotulo, texto: p.frase }
  }
  return undefined
}

function itensAte(passos: Passo[], passo: number): { itens: ItemGaleria[]; novos: number } {
  const ate = passos.slice(0, passo)
  const itens = ate.flatMap((p) => ("itens" in p ? p.itens : []))
  const ultimo = ate.at(-1)
  return { itens, novos: ultimo && "itens" in ultimo ? ultimo.itens.length : 0 }
}

export function Palco({ slide, passo, lado = "esquerda", preto = false, className }: { slide: SlideDiscipulado; passo: number; lado?: "esquerda" | "direita"; preto?: boolean; className?: string }) {
  return (
    <div className={cn("relative aspect-video w-full overflow-hidden bg-night [container-type:size]", className)}>
      <AnimatePresence initial={false}>
        <Tela key={slide.id} slide={slide} passo={passo} lado={lado} />
      </AnimatePresence>
      {preto && <div className="absolute inset-0 z-20 bg-black" aria-label="Tela preta" />}
    </div>
  )
}

function Tela({ slide, passo, lado }: { slide: SlideDiscipulado; passo: number; lado: "esquerda" | "direita" }) {
  const fx = useFx()
  return (
    <motion.div className="absolute inset-0" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fx.motion ? 0.6 : 0 }}>
      {slide.tipo === "abertura" ? (
        <Abertura slide={slide} />
      ) : slide.tipo === "historia" ? (
        <Historia slide={slide} passo={passo} lado={lado} />
      ) : slide.tipo === "galeria" ? (
        <Galeria slide={slide} passo={passo} />
      ) : (
        <Versiculo slide={slide} passo={passo} />
      )}
    </motion.div>
  )
}

function Abertura({ slide }: { slide: SlideDiscipulado }) {
  const files = (slide.colagem ?? []).map(arte).filter((f): f is string => Boolean(f))
  return (
    <div data-escuro className="absolute inset-0 bg-night">
      <div aria-hidden className="absolute inset-0 grid grid-cols-4 grid-rows-2 opacity-60">
        {files.map((f) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={f} src={f} alt="" className="h-full w-full object-cover" draggable={false} />
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_50%,rgb(5_7_13/0.92)_0%,rgb(5_7_13/0.6)_65%,rgb(5_7_13/0.3)_100%)]" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-center">
        <p className="text-[1.8cqw] font-semibold uppercase tracking-[0.4em] text-gold">{slide.parte}</p>
        <h1 className="mt-[2cqh] font-display text-[8.5cqw] font-semibold leading-[1] text-gold-bright [text-shadow:0_0_3cqw_rgba(216,169,72,0.35)] [text-wrap:balance]">{slide.titulo}</h1>
        {slide.sub && <p className="mt-[3cqh] font-display text-[3.4cqw] text-parchment [text-wrap:balance]">{slide.sub}</p>}
      </div>
    </div>
  )
}

const tamanhoHistoria = (t: string) => (t.length <= 70 ? "text-[3.4cqw]" : t.length <= 130 ? "text-[2.95cqw]" : t.length <= 200 ? "text-[2.55cqw]" : "text-[2.25cqw]")
const tamanhoTitulo = (t: string, comCartao: boolean) =>
  comCartao ? (t.length <= 18 ? "text-[4.2cqw]" : "text-[3.5cqw]") : t.length <= 14 ? "text-[6.6cqw]" : t.length <= 22 ? "text-[5.4cqw]" : "text-[4.4cqw]"

/** Uma história: a imagem grande de um lado, o título e o versículo do outro. Sempre escuro (texto sobre imagem). */
function Historia({ slide, passo, lado }: { slide: SlideDiscipulado; passo: number; lado: "esquerda" | "direita" }) {
  const fx = useFx()
  const file = arte(slide.arte)
  const cartao = cartaoAtual(slide, passo)
  const esquerda = lado === "esquerda"
  return (
    <div data-escuro className="absolute inset-0 bg-night">
      {file && (
        <motion.img
          src={file}
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover blur-[2.4cqw] brightness-[0.45] saturate-[1.1]"
          initial={{ scale: 1.15 }}
          animate={{ scale: fx.motion ? 1.25 : 1.15 }}
          transition={{ duration: fx.motion ? 20 : 0, ease: "linear" }}
        />
      )}
      <div aria-hidden className={cn("absolute inset-y-0 w-[70%] from-night via-night/80 to-transparent", esquerda ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r")} />
      {file && (
        <motion.div
          className={cn("absolute top-[8cqh] h-[84cqh] w-[84cqh]", esquerda ? "left-[3cqw]" : "right-[3cqw]")}
          initial={fx.motion ? { opacity: 0, scale: 0.95 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: fx.motion ? 0.9 : 0 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={file} alt={slide.titulo} draggable={false} className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,black_60%,transparent_100%)]" />
        </motion.div>
      )}
      <div className={cn("absolute inset-y-[6cqh] flex w-[46cqw] flex-col justify-center", esquerda ? "right-[4cqw]" : "left-[4cqw]")}>
        <p className="text-[1.6cqw] font-semibold uppercase tracking-[0.3em] text-gold">{slide.parte}</p>
        <motion.h2 layout={fx.motion ? "position" : false} className={cn("mt-[1.2cqh] font-display font-semibold leading-[1.02] text-parchment [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)] [text-wrap:balance]", tamanhoTitulo(slide.titulo, !!cartao))}>
          {slide.titulo}
        </motion.h2>
        {slide.sub && <p className="mt-[1cqh] text-[2cqw] font-semibold text-sand">{slide.sub}</p>}
        <AnimatePresence mode="wait">
          {cartao && (
            <motion.div key={`${passo}-${cartao.ref ?? cartao.texto}`} className="mt-[3cqh]" initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: fx.motion ? 0.45 : 0 }}>
              <CartaoTela cartao={cartao} tamanho={tamanhoHistoria(cartao.texto)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Etiqueta({ rotulo }: { rotulo: Rotulo }) {
  const cristo = rotulo === "cristo"
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-full px-[1.3cqw] py-[0.6cqh] text-[1.45cqw] font-semibold uppercase tracking-[0.2em]",
        cristo ? "bg-gold-bright text-night" : "border border-gold/50 bg-night/60 text-gold-bright",
      )}
    >
      {cristo ? "✦ " : ""}
      {ROTULOS[rotulo]}
    </span>
  )
}

function CartaoTela({ cartao, tamanho, centro = false }: { cartao: Cartao; tamanho: string; centro?: boolean }) {
  return (
    <div className={cn(centro && "text-center")}>
      {cartao.rotulo && <Etiqueta rotulo={cartao.rotulo} />}
      <p className={cn("mt-[1.6cqh] font-display leading-snug text-parchment [text-shadow:0_0.2cqw_1.5cqw_rgba(0,0,0,0.85)] [text-wrap:pretty]", tamanho, centro && "[text-wrap:balance]")}>
        {cartao.ref ? `“${cartao.texto}”` : cartao.texto}
      </p>
      {cartao.ref && <p className="mt-[1.2cqh] text-[2cqw] font-semibold tracking-wide text-gold">{cartao.ref}</p>}
    </div>
  )
}

const tamanhoVerso = (t: string) => (t.length <= 90 ? "text-[4.6cqw]" : t.length <= 160 ? "text-[3.8cqw]" : t.length <= 240 ? "text-[3.2cqw]" : "text-[2.8cqw]")

/** Um versículo em destaque, no centro (fica claro no "Telão claro"). */
function Versiculo({ slide, passo }: { slide: SlideDiscipulado; passo: number }) {
  const fx = useFx()
  const cartao = cartaoAtual(slide, passo)
  return (
    <div className="stage-glow absolute inset-0">
      <div className="absolute inset-x-[7cqw] top-[7cqh] text-center">
        <p className="text-[1.6cqw] font-semibold uppercase tracking-[0.3em] text-gold">{slide.parte}</p>
        <h2 className={cn("mt-[1cqh] font-display font-semibold leading-tight text-gold-bright", cartao ? "text-[4cqw]" : "text-[7cqw]")}>{slide.titulo}</h2>
        {slide.sub && !cartao && <p className="mt-[1.5cqh] text-[2.2cqw] font-semibold text-sand">{slide.sub}</p>}
      </div>
      <AnimatePresence mode="wait">
        {cartao && (
          <motion.div
            key={`${passo}-${cartao.ref}`}
            className="absolute inset-x-[8cqw] bottom-[8cqh] top-[24cqh] flex flex-col items-center justify-center"
            initial={fx.motion ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: fx.motion ? 0.5 : 0 }}
          >
            <CartaoTela cartao={cartao} tamanho={tamanhoVerso(cartao.texto)} centro />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Itens que vão aparecendo (a caminhada, a história contada por Paulo, a nuvem de testemunhas). */
function Galeria({ slide, passo }: { slide: SlideDiscipulado; passo: number }) {
  const fx = useFx()
  const { itens, novos } = itensAte(slide.passos, passo)
  const cartao = cartaoAtual(slide, passo)
  const estilo = slide.estilo ?? "caminho"
  const comCentro = estilo === "nuvem" && cartao?.rotulo === "cristo" && arte(slide.centro)
  const tamanho = itens.length ? (cartao && cartao.texto.length > 150 ? "text-[2.5cqw]" : "text-[3cqw]") : tamanhoVerso(cartao?.texto ?? "")
  return (
    <div className="stage-glow absolute inset-0 flex flex-col items-center justify-center gap-[4cqh] px-[5cqw] py-[5cqh] text-center">
      <div>
        <p className="text-[1.6cqw] font-semibold uppercase tracking-[0.3em] text-gold">{slide.parte}</p>
        <h2 className={cn("mt-[1cqh] font-display font-semibold leading-tight text-gold-bright", itens.length || cartao ? "text-[4.2cqw]" : "text-[7cqw]")}>{slide.titulo}</h2>
        {slide.sub && !itens.length && !cartao && <p className="mt-[1.5cqh] text-[2.2cqw] font-semibold text-sand">{slide.sub}</p>}
      </div>

      {/* Na nuvem, no último passo, as testemunhas saem e fica só Jesus (Hb 12:2). */}
      {itens.length > 0 && !comCentro && (
        <div className={cn("flex items-start justify-center", estilo === "caminho" ? "gap-[1.2cqw]" : "gap-[1.4cqw]", estilo === "nuvem" && !cartao && "max-w-[60cqw] flex-wrap gap-y-[2cqh]")}>
          {itens.map((item, k) => {
            const novo = k >= itens.length - novos
            return (
              <motion.div
                key={`${item.rotulo}-${k}`}
                className="flex items-center gap-[1.2cqw]"
                initial={fx.motion ? { opacity: 0, y: 14, scale: 0.94 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: fx.motion ? 0.5 : 0, delay: fx.motion && novo && novos > 1 ? (k - (itens.length - novos)) * 0.12 : 0 }}
              >
                {estilo === "caminho" && k > 0 && <ArrowRight aria-hidden className="size-[3cqw] shrink-0 text-gold" />}
                <ItemTela item={item} estilo={estilo} total={itens.length} aceso={novo} compacto={!!cartao} />
              </motion.div>
            )
          })}
        </div>
      )}

      {comCentro && (
        <motion.div className="h-[42cqh] w-[42cqh]" initial={fx.motion ? { opacity: 0, scale: 0.9 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: fx.motion ? 0.8 : 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={arte(slide.centro)} alt="Jesus" draggable={false} className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black_55%,transparent_100%)]" />
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {cartao && (
          <motion.div
            key={`${passo}-${cartao.ref ?? cartao.texto}`}
            className="max-w-[80cqw]"
            initial={fx.motion ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: fx.motion ? 0.45 : 0 }}
          >
            <CartaoTela cartao={cartao} tamanho={tamanho} centro />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ItemTela({ item, estilo, total, aceso, compacto }: { item: ItemGaleria; estilo: "caminho" | "trilha" | "nuvem"; total: number; aceso: boolean; compacto: boolean }) {
  const file = arte(item.arte)
  if (estilo === "caminho" || !file) {
    const largo = total <= 3
    return (
      <div className={cn("rounded-[1.2cqw] border px-[1.6cqw] py-[1.6cqh] transition-colors duration-700", aceso ? "border-gold-bright bg-gold/15" : "border-gold/30 bg-navy/40")}>
        <p className={cn("font-display font-semibold leading-tight text-parchment [text-wrap:balance]", largo ? "max-w-[22cqw] text-[3.4cqw]" : "max-w-[17cqw] text-[2.6cqw]")}>{item.rotulo}</p>
        {item.nota && <p className="mt-[0.6cqh] text-[1.6cqw] font-semibold uppercase tracking-[0.15em] text-gold">{item.nota}</p>}
      </div>
    )
  }
  const lado = estilo === "nuvem" ? (compacto ? "w-[7.6cqw]" : "w-[10.4cqw]") : "w-[11.5cqw]"
  return (
    <figure className={cn("flex flex-col items-center", lado)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={file} alt="" draggable={false} className={cn("aspect-square w-full rounded-[1cqw] object-cover ring-[0.25cqw] transition-all duration-700", aceso ? "ring-gold-bright" : "ring-transparent")} />
      <figcaption className={cn("mt-[1cqh] font-semibold leading-tight text-parchment", compacto && estilo === "nuvem" ? "text-[1.4cqw]" : "text-[1.75cqw]")}>{item.rotulo}</figcaption>
      {item.nota && <p className="mt-[0.4cqh] text-[1.25cqw] font-semibold text-gold">{item.nota}</p>}
    </figure>
  )
}
