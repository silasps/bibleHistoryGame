"use client"

import { AnimatePresence, motion } from "motion/react"
import { artFile } from "@/components/art/art-files"
import { ITEM_COLORS, ItemArt } from "@/components/art/ItemArt"
import { getEnfase, TEMA_ENFASE, type Enfase } from "@/content/etapas/enfases"
import { DESTAQUES, EU_SOU, JOAO_ESCREVE, OBRAS, MAPA_PROFETAS, MARTIRIO, PERDER, PROFETAS_DA_VINDA, QUEM_E_JESUS, REVELACAO, VENCER, type DestaqueId } from "@/content/overview/destaques"
import { formatRefs } from "@/content/refs"
import { getTema } from "@/content/overview/roteiro"
import { topicosDoTema, type TemaCard, type TemaTopico } from "@/content/overview/sequence"
import type { OverviewView } from "@/domain/projection"
import { useFx } from "@/fx/useFx"
import { cn } from "@/lib/utils"
import { EnfaseFrame, EnfasePassos } from "./EnfaseParts"

/**
 * Rodada 7 (autor, 08/12/2026). O telão é o apoio da fala dele: no título, o
 * tema e a frase de abertura sobre as imagens do tema, apagadas. A cada
 * "Próxima", a imagem do tópico ocupa o telão (a mesma imagem, desfocada, cobre
 * o fundo; ela inteira, grande, de um lado) e, do outro lado, o título, a data e
 * a frase do resumo dele, em letras grandes ("imagens bem fortes", para jovens).
 * Embaixo, a linha do tempo do tema acende ponto a ponto.
 */

const titleSize = (title: string) => (title.length <= 16 ? "text-[7cqw]" : title.length <= 24 ? "text-[5.8cqw]" : "text-[4.8cqw]")
const topicoSize = (label: string) => (label.length <= 14 ? "text-[6.2cqw]" : label.length <= 22 ? "text-[5cqw]" : "text-[4.2cqw]")

export function TemaStage({ overview }: { overview: OverviewView }) {
  const tema = overview.tema ? getTema(overview.tema.id) : undefined
  if (!tema || !overview.tema) return null
  const n = overview.tema.n
  // Só os tópicos que esta sala mostra (os desmarcados em "Organizar" saem da faixa e da contagem).
  const topicos = topicosDoTema(tema.id, overview.tema.ocultos)
  const all = topicos.flatMap((tp, i) => tp.cards.map((card) => ({ card, topico: i })))
  // A faixa do tema só tem os pontos da história (os destaques não são datas da linha do tempo).
  const naLinha = all.filter((a) => !a.card.key.startsWith("destaque-") && !a.card.semPonto)
  const atual = n > 0 ? topicos[n - 1] : undefined
  const enfase = atual?.enfaseId ? getEnfase(atual.enfaseId) : undefined

  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      <AnimatePresence initial={false}>
        {atual && (overview.destaque === "sarca" || overview.destaque === "ninive") ? (
          <TopicoTela key={atual.sceneId} topico={atual} lado={n % 2 ? "esquerda" : "direita"} tema={tema.title} overview={overview} enfase={enfase} />
        ) : atual && overview.destaque ? (
          <DestaqueTela key={atual.sceneId} id={overview.destaque} card={atual.cards[0]} depth={overview.depth.length} />
        ) : atual ? (
          <TopicoTela key={atual.sceneId} topico={atual} lado={n % 2 ? "esquerda" : "direita"} tema={tema.title} overview={overview} enfase={enfase} />
        ) : (
          <TituloTela key="titulo" title={tema.title} line={overview.stageLine} cards={all.map((a) => a.card)} depthLine={overview.depth.at(-1)} />
        )}
      </AnimatePresence>

      {/* A linha do tempo do tema: sobre a imagem, com as cores do telão escuro. */}
      <div data-escuro={atual ? "" : undefined} className="contents">
        {atual && overview.destaque !== "profetas" && <div aria-hidden className="absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-night via-night/80 to-transparent" />}
        {/* No mapa dos profetas, o tempo é a faixa do próprio mapa (antes, durante e depois do exílio). */}
        {overview.destaque !== "profetas" && (
          <LinhaDoTema cards={naLinha.map((a) => a.card)} lit={naLinha.filter((a) => a.topico < n).length} newest={new Set(naLinha.filter((a) => a.topico === n - 1).map((a) => a.card.key))} />
        )}
      </div>

      {/* Ênfase para jovens no tópico atual: a moldura (os passos ficam no texto do tópico). */}
      {enfase && <EnfaseFrame contraexemplo={enfase.contraexemplo} etiqueta="nenhuma" />}

      {overview.pergunta && <Pergunta text={overview.pergunta} />}
    </div>
  )
}

/** O título do tema, sobre as imagens do tema bem apagadas; antes da primeira imagem, a frase de abertura da semana. */
function TituloTela({ title, line, cards, depthLine }: { title: string; line?: string; cards: TemaCard[]; depthLine?: string }) {
  const fx = useFx()
  const files = [...new Set(cards.map((c) => artFile("items", c.art)).filter((f): f is string => Boolean(f)))].slice(0, 7)
  return (
    <motion.div className="absolute inset-0" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fx.motion ? 0.6 : 0 }}>
      {files.length > 0 && (
        <div aria-hidden className="absolute inset-0 flex opacity-[0.5]">
          {files.map((f) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={f} src={f} alt="" className="h-full min-w-0 flex-1 object-cover" draggable={false} />
          ))}
        </div>
      )}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_48%_34%_at_50%_45%,color-mix(in_oklab,var(--night)_88%,transparent)_0%,color-mix(in_oklab,var(--night)_55%,transparent)_70%,color-mix(in_oklab,var(--night)_25%,transparent)_100%)]" />
      <div className="absolute left-1/2 top-[45%] w-[80cqw] -translate-x-1/2 -translate-y-1/2 text-center">
        <motion.h2
          className={cn("font-display font-semibold leading-[1.05] text-gold-bright [text-shadow:0_0_3cqw_rgba(216,169,72,0.35)] [text-wrap:balance]", titleSize(title))}
          initial={fx.motion ? { opacity: 0, scale: 0.94 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
        >
          {title}
        </motion.h2>
        {(depthLine ?? line) && (
          <motion.p
            key={depthLine ?? line}
            className="mx-auto mt-[2.6cqh] max-w-[72cqw] font-display text-[3.1cqw] leading-snug text-parchment [text-wrap:balance]"
            initial={fx.motion ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: fx.motion ? 0.5 : 0, duration: 0.5 }}
          >
            {depthLine ?? line}
          </motion.p>
        )}
      </div>
    </motion.div>
  )
}

/** Um tópico: a imagem ocupa o telão, e o texto grande fica do outro lado. Sempre com as cores do telão escuro (texto sobre imagem). */
function TopicoTela({ topico, lado, tema, overview, enfase }: { topico: TemaTopico; lado: "esquerda" | "direita"; tema: string; overview: OverviewView; enfase?: Enfase }) {
  const fx = useFx()
  const main = topico.cards.find((c) => c.arquivo || artFile("items", c.art)) ?? topico.cards[0]
  const extras = topico.cards.filter((c) => c !== main)
  const file = main ? (main.arquivo ?? artFile("items", main.art)) : undefined
  const passos = enfase && overview.depth.length <= enfase.passos.length ? overview.depth.length : 0
  const depthLine = !passos && overview.depth.length ? overview.depth.at(-1) : undefined
  const texto = depthLine ?? overview.stageLine
  const esquerda = lado === "esquerda"
  if (!main) return null
  const marco = topico.cards.some((c) => c.marco)
  return (
    <motion.div data-escuro className="absolute inset-0 bg-night" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fx.motion ? 0.7 : 0 }}>
      {/* Fundo: a mesma imagem, desfocada e escurecida, cobrindo o telão; sem imagem, a cor do item. */}
      {file ? (
        <motion.img
          src={file}
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover blur-[2.4cqw] brightness-[0.5] saturate-[1.15] will-change-transform"
          initial={{ scale: 1.15 }}
          animate={{ scale: fx.motion ? 1.25 : 1.15 }}
          transition={{ duration: fx.motion ? 18 : 0, ease: "linear" }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 70% at ${esquerda ? "28%" : "72%"} 45%, ${ITEM_COLORS[main.color]}40, transparent 70%)` }} />
      )}
      <div aria-hidden className={cn("absolute inset-y-0 w-[68%] from-night via-night/75 to-transparent", esquerda ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r")} />

      {/* A imagem inteira, grande, de um lado. */}
      <motion.div
        className={cn("absolute top-[5cqh] h-[80cqh] w-[80cqh]", esquerda ? "left-[4cqw]" : "right-[4cqw]")}
        initial={fx.motion ? { opacity: 0, x: esquerda ? "-3cqw" : "3cqw", scale: 0.95 } : false}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: fx.motion ? 0.9 : 0, ease: [0.3, 0.7, 0.2, 1] }}
      >
        <motion.div className="h-full w-full" initial={{ scale: 1 }} animate={{ scale: fx.motion ? 1.05 : 1 }} transition={{ duration: fx.motion ? 16 : 0, ease: "linear" }}>
          {file && main.arquivo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={file} alt={main.label} className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,black_60%,transparent_100%)]" draggable={false} />
          ) : file ? (
            <ItemArt
              art={main.art}
              color={main.color}
              title={main.label}
              className="h-full w-full rounded-[2cqw] drop-shadow-[0_2cqh_3cqh_rgba(0,0,0,0.55)] [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,black_60%,transparent_100%)]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <ItemArt art={main.art} color={main.color} title={main.label} className="h-[60%] w-[60%]" />
            </div>
          )}
        </motion.div>
        {marco && (
          <span className="absolute left-[2cqw] top-[2cqh] rounded-full border border-gold-bright/60 bg-night/80 px-[1.2cqw] py-[0.6cqh] text-[1.5cqw] font-semibold uppercase tracking-[0.18em] text-gold-bright backdrop-blur">★ Grande marco</span>
        )}
      </motion.div>

      {/* O texto: tema, título, data e a frase (ou os passos da ênfase). */}
      <motion.div
        className={cn("absolute bottom-[19cqh] top-[6cqh] flex w-[44cqw] flex-col justify-center", esquerda ? "right-[4cqw]" : "left-[4cqw]")}
        initial={fx.motion ? { opacity: 0, y: 16 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: fx.motion ? 0.7 : 0, delay: fx.motion ? 0.25 : 0 }}
      >
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{tema}</p>
        {enfase && (
          <p className="mt-[1.4cqh] w-fit whitespace-nowrap rounded-full border border-gold/50 bg-night/70 px-[1.4cqw] py-[0.5cqh] text-[1.5cqw] font-semibold uppercase tracking-[0.2em] text-gold-bright">✦ {TEMA_ENFASE}</p>
        )}
        <h2 className={cn("mt-[1.6cqh] font-display font-semibold leading-[1.02] text-parchment [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)] [text-wrap:balance]", passos ? "text-[4cqw]" : topicoSize(main.label))}>{main.label}</h2>
        {/* Profetas: para quem e quando (o primeiro versículo de cada livro). */}
        {main.para && <p className="mt-[1cqh] text-[1.9cqw] font-semibold text-sand">{main.para}</p>}
        {main.sub && (
          <p className="mt-[1cqh] text-[2.5cqw] font-semibold tabular-nums" style={{ color: ITEM_COLORS[main.color] }}>
            {main.sub}
          </p>
        )}
        {passos > 0 && enfase ? (
          <div className="mt-[2.4cqh]">
            <EnfasePassos enfase={enfase} count={passos} narrow={false} />
          </div>
        ) : (
          texto && (
            <AnimatePresence mode="wait">
              <motion.p
                key={texto}
                className={cn("mt-[2.4cqh] font-display leading-snug text-parchment [text-shadow:0_0.2cqw_1.5cqw_rgba(0,0,0,0.9)] [text-wrap:pretty]", extras.length ? "text-[2.3cqw]" : "text-[2.7cqw]", depthLine && "rounded-[1cqw] border border-gold/30 bg-night/60 px-[1.4cqw] py-[1cqh]")}
                initial={fx.motion ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {texto}
              </motion.p>
            </AnimatePresence>
          )
        )}
        {/* Os outros itens do tópico (ex.: Oseias e Jonas junto de Amós), pequenos. */}
        {extras.length > 0 && !passos && (
          <div className="mt-[2.6cqh] flex gap-[1.6cqw]">
            {extras.map((c) => (
              <div key={c.key} className="flex min-w-0 max-w-[14cqw] items-center gap-[0.8cqw]">
                <div className="size-[9cqh] shrink-0 overflow-hidden rounded-[0.8cqw] border border-white/15 bg-ink/60">
                  <ItemArt art={c.art} color={c.color} title={c.label} className="h-full w-full" />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[1.5cqw] font-semibold text-parchment [text-wrap:balance]">{c.label}</p>
                  {c.sub && <p className="text-[1.2cqw] font-semibold tabular-nums" style={{ color: ITEM_COLORS[c.color] }}>{c.sub}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

/** Os destaques (autor, 08/12/2026): os "Eu sou" de Jesus e o mapa dos profetas. Cada "Aprofundar" mostra mais um. */
function DestaqueTela({ id, card, depth }: { id: DestaqueId; card?: TemaCard; depth: number }) {
  const fx = useFx()
  const file = card ? artFile("items", card.art) : undefined
  return (
    <motion.div data-escuro className="absolute inset-0 bg-night" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: fx.motion ? 0.7 : 0 }}>
      {file && (
        <motion.img
          src={file}
          alt=""
          aria-hidden
          draggable={false}
          className={cn("absolute inset-0 h-full w-full object-cover blur-[2.4cqw] saturate-[1.15] will-change-transform", id === "profetas" ? "opacity-40 brightness-[0.35]" : "brightness-[0.5]")}
          initial={{ scale: 1.15 }}
          animate={{ scale: fx.motion ? 1.25 : 1.15 }}
          transition={{ duration: fx.motion ? 18 : 0, ease: "linear" }}
        />
      )}
      {id === "eu-sou" ? (
        <EuSou file={file} card={card} depth={depth} />
      ) : id === "obras" ? (
        <EuSou file={file} card={card} depth={depth} id="obras" />
      ) : id === "quem-e-jesus" ? (
        <QuemEJesus file={file} card={card} depth={depth} />
      ) : id === "vencer" ? (
        <Vencer depth={depth} />

      ) : id === "perder" ? (
        <Perder depth={depth} />
      ) : id === "martirio" ? (
        <Martirio />
      ) : id === "joao-escreve" ? (
        <JoaoEscreve depth={depth} />
      ) : id === "revelacao" ? (
        <Revelacao depth={depth} />
      ) : (
        <Profetas />
      )}
    </motion.div>
  )
}

/** Uma lista que cresce a cada Próxima: os "Eu sou" (citações) e o que Jesus fez (paráfrases, autor 09/12/2026). */
function EuSou({ file, card, depth, id = "eu-sou" }: { file?: string; card?: TemaCard; depth: number; id?: "eu-sou" | "obras" }) {
  const fx = useFx()
  const ditos = (id === "obras" ? OBRAS : EU_SOU).slice(0, depth)
  const aspas = (t: string) => (id === "obras" ? t : `“${t}”`)
  return (
    <>
      <div aria-hidden className="absolute inset-y-0 right-0 w-[70%] bg-gradient-to-l from-night via-night/80 to-transparent" />
      {file && card && (
        <motion.div className="absolute left-[3cqw] top-[6cqh] h-[80cqh] w-[80cqh]" initial={fx.motion ? { opacity: 0, x: "-3cqw" } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: fx.motion ? 0.9 : 0 }}>
          <ItemArt art={card.art} color={card.color} title={card.label} className="h-full w-full rounded-[2cqw] drop-shadow-[0_2cqh_3cqh_rgba(0,0,0,0.55)] [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,black_60%,transparent_100%)]" />
        </motion.div>
      )}
      <div className="absolute bottom-[8cqh] right-[4cqw] top-[7cqh] flex w-[46cqw] flex-col justify-center">
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES[id].kicker}</p>
        <h2 className={cn("font-display font-semibold leading-none text-parchment transition-[font-size] duration-500", ditos.length ? "mt-[1cqh] text-[4.4cqw]" : "mt-[2cqh] text-[7cqw]")}>{id === "obras" ? DESTAQUES.obras.title : "“Eu sou”"}</h2>
        <ol className="mt-[2.4cqh] space-y-[1.1cqh]">
          <AnimatePresence initial={false}>
            {ditos.map((d, i) => {
              const current = i === ditos.length - 1
              return (
                <motion.li
                  key={d.text}
                  className="flex items-baseline gap-[1cqw]"
                  initial={fx.motion ? { opacity: 0, x: 16 } : false}
                  animate={{ opacity: current ? 1 : 0.72, x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <span className={cn("font-display leading-tight [text-wrap:balance] transition-[font-size] duration-500", current ? "text-[3.1cqw] font-semibold text-gold-bright" : "text-[2.1cqw] text-parchment")}>{aspas(d.text)}</span>
                  <span className={cn("shrink-0 tabular-nums text-mist", current ? "text-[1.5cqw]" : "text-[1.2cqw]")}>{formatRefs(d.refs, "short")}</span>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ol>
      </div>
    </>
  )
}

/** Quem é ele diante da história: uma frase por vez; as anteriores sobem como etiquetas. No fim, os profetas da vinda. */
function QuemEJesus({ file, card, depth }: { file?: string; card?: TemaCard; depth: number }) {
  const fx = useFx()
  const ditas = QUEM_E_JESUS.slice(0, depth)
  const atual = ditas.at(-1)
  const profetas = depth >= QUEM_E_JESUS.length
  // Com muitas frases (ou os profetas no fim), o texto ocupa a largura toda e a imagem fica atrás.
  const largo = profetas || ditas.length >= 6
  return (
    <>
      <div aria-hidden className={cn("absolute inset-y-0 right-0 bg-gradient-to-l from-night via-night/85 to-transparent transition-[width] duration-700", largo ? "w-full" : "w-[70%]")} />
      {file && card && (
        <motion.div
          className="absolute left-[3cqw] top-[6cqh] h-[80cqh] w-[80cqh]"
          initial={fx.motion ? { opacity: 0, x: "-3cqw" } : false}
          animate={{ opacity: largo ? 0.22 : 1, x: 0 }}
          transition={{ duration: fx.motion ? 0.9 : 0 }}
        >
          <ItemArt art={card.art} color={card.color} title={card.label} className="h-full w-full rounded-[2cqw] drop-shadow-[0_2cqh_3cqh_rgba(0,0,0,0.55)] [mask-image:radial-gradient(ellipse_72%_72%_at_50%_50%,black_60%,transparent_100%)]" />
        </motion.div>
      )}
      <div className={cn("absolute top-[5cqh] flex flex-col justify-center transition-[width] duration-700", profetas ? "bottom-[11cqh]" : "bottom-[8cqh]", largo ? "left-[6cqw] right-[6cqw]" : "right-[4cqw] w-[48cqw]")}>
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES["quem-e-jesus"].kicker}</p>
        <h2 className={cn("font-display font-semibold leading-none text-parchment", depth ? "mt-[0.8cqh] text-[3.6cqw]" : "mt-[2cqh] text-[7cqw]")}>{DESTAQUES["quem-e-jesus"].title}</h2>
        {/* As frases já ditas, em etiquetas. */}
        {ditas.length > 1 && (
          <ul className="mt-[2cqh] flex flex-wrap gap-[0.7cqw]">
            {ditas.slice(0, -1).map((d) => (
              <li key={d.curto} className={cn("rounded-full border border-gold/35 bg-night/70 px-[1cqw] py-[0.4cqh] text-sand", ditas.length > 10 ? "text-[1.15cqw]" : "text-[1.3cqw]")}>
                {d.curto}
              </li>
            ))}
          </ul>
        )}
        <AnimatePresence mode="wait">
          {atual && (
            <motion.div key={atual.curto} className="mt-[2.4cqh]" initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
              <p className={cn("font-display font-semibold leading-tight text-gold-bright [text-wrap:balance]", profetas ? "text-[2.8cqw]" : "text-[3.4cqw]")}>{atual.text}</p>
              <p className="mt-[1cqh] text-[1.4cqw] text-mist">
                {formatRefs(atual.refs, "short")}
                {atual.selo && <span className="ml-[1cqw] rounded-full border border-gold/40 px-[0.8cqw] py-[0.2cqh] text-gold">{atual.selo}</span>}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        {/* O último passo: os profetas que falaram da vinda dele. */}
        {profetas && (
          <ul className="mt-[2cqh] grid grid-cols-4 gap-x-[1.6cqw] gap-y-[1.4cqh]">
            {PROFETAS_DA_VINDA.map((pr, k) => (
              <motion.li key={pr.nome} className="leading-tight" initial={fx.motion ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ delay: fx.motion ? 0.15 * k : 0 }}>
                <p className="font-display text-[2.3cqw] font-semibold text-parchment">{pr.nome}</p>
                <p className="text-[1.5cqw] text-sand [text-wrap:balance]">{pr.msg}</p>
                <p className="text-[1.15cqw] tabular-nums text-mist">{formatRefs(pr.refs, "short")}</p>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

/** "Eu vou vencer!" (autor, 09/12/2026): o coro do público; depois, a virada com as palavras de Jesus. */
function Vencer({ depth, kicker }: { depth: number; kicker?: string }) {
  const fx = useFx()
  // Passo 1: o rosto de Jesus ressuscitado (autor, 09/12/2026); depois, as frases.
  const passos = VENCER.passos.slice(0, Math.max(0, depth - 1))
  const imagem = artFile("cenas", VENCER.rosto.arquivo)
  const reserva = imagem ? undefined : artFile("items", VENCER.rosto.reserva)
  const rosto = depth >= 1 && !!(imagem ?? reserva)
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,color-mix(in_oklab,var(--night)_30%,transparent)_0%,var(--night)_100%)]" />
      {/*
        O rosto aparece devagar, do fundo (retrato quadrado do autor): grande no centro, com as bordas
        se desfazendo no escuro e a própria imagem, desfocada, como luz ao redor. O texto fica embaixo;
        nas frases seguintes, o rosto fica mais apagado para o texto ler bem.
      */}
      <AnimatePresence>
        {rosto && (
          <motion.div
            key="rosto"
            aria-hidden
            className="absolute inset-0"
            initial={fx.motion ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: fx.motion ? 3.2 : 0, ease: "easeOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagem ?? reserva} alt="" draggable={false} className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[3cqw]" />
            <div className="absolute inset-x-0 top-[3cqh] flex justify-center">
              <motion.img
                src={imagem ?? reserva}
                alt=""
                draggable={false}
                className="h-[70cqh] w-[70cqh] object-cover [mask-image:radial-gradient(ellipse_50%_50%_at_50%_46%,black_52%,transparent_100%)]"
                initial={fx.motion ? { scale: 1.08 } : false}
                animate={{ scale: 1, opacity: passos.length ? 0.32 : 1 }}
                transition={{ scale: { duration: fx.motion ? 4 : 0, ease: "easeOut" }, opacity: { duration: fx.motion ? 0.8 : 0 } }}
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-night via-night/75 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className={cn("absolute inset-x-[7cqw] top-[6cqh] flex flex-col items-center text-center", rosto ? "bottom-[17cqh] justify-end" : "bottom-[7cqh] justify-center")}>
        {kicker && <p className="mb-[3cqh] text-[1.7cqw] font-semibold uppercase tracking-[0.25em] text-gold">{kicker}</p>}
        <motion.h2
          className={cn("font-display font-semibold leading-none text-gold-bright [text-shadow:0_0_4cqw_rgba(244,210,122,0.55)] transition-[font-size] duration-700", depth ? "text-[4.4cqw] [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.9)]" : "text-[10cqw]")}
          animate={!depth && fx.motion ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={!depth && fx.motion ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
        >
          {VENCER.coro}
        </motion.h2>
        <AnimatePresence mode="wait">
          {passos.length > 0 && (
            <motion.div key={passos.length} className="mt-[4cqh] space-y-[2.4cqh]" initial={fx.motion ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <p className="mx-auto max-w-[78cqw] font-display text-[3.6cqw] leading-tight text-parchment [text-wrap:balance] [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)]">{passos.at(-1)!.text}</p>
              {passos.at(-1)!.citacao && (
                <figure>
                  <blockquote className="mx-auto max-w-[74cqw] font-display text-[2.8cqw] italic leading-snug text-gold-bright [text-wrap:balance]">“{passos.at(-1)!.citacao!.text}”</blockquote>
                  <figcaption className="mt-[0.8cqh] text-[1.7cqw] text-sand">
                    {formatRefs(passos.at(-1)!.citacao!.refs, "long")} <span className="text-mist">(NAA)</span>
                  </figcaption>
                </figure>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/** "Ser perseguido é vencer?" (autor, 09/12/2026): a pergunta, o que se perde por Jesus e Mt 10:39. */
function Perder({ depth }: { depth: number }) {
  const fx = useFx()
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,color-mix(in_oklab,var(--night)_60%,transparent)_0%,var(--night)_100%)]" />
      <div className="absolute inset-x-[7cqw] bottom-[7cqh] top-[6cqh] flex flex-col items-center justify-center text-center">
        <h2 className={cn("font-display font-semibold leading-tight text-parchment [text-wrap:balance] [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)] transition-[font-size] duration-700", depth ? "text-[3.8cqw]" : "text-[7.4cqw]")}>{PERDER.pergunta}</h2>
        {depth >= 1 && (
          <motion.div className="mt-[3.4cqh]" initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: depth >= 2 ? 0.55 : 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className={cn("font-display text-gold-bright transition-[font-size] duration-500", depth >= 2 ? "text-[2.4cqw]" : "text-[3.4cqw]")}>{PERDER.convite}</p>
            <ul className="mt-[1.6cqh] space-y-[0.9cqh]">
              {PERDER.lista.map((item, k) => (
                <motion.li
                  key={item}
                  className={cn("font-display text-parchment transition-[font-size] duration-500", depth >= 2 ? "text-[2cqw]" : "text-[2.9cqw]")}
                  initial={fx.motion ? { opacity: 0, x: -12 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: fx.motion && depth === 1 ? 0.6 + k * 0.7 : 0, duration: 0.45 }}
                >
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
        {depth >= 2 && (
          <motion.figure className="mt-[3.4cqh]" initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <blockquote className="mx-auto max-w-[76cqw] font-display text-[3.4cqw] font-semibold leading-snug text-gold-bright [text-wrap:balance]">“{PERDER.citacao.text}”</blockquote>
            <figcaption className="mt-[1cqh] text-[1.8cqw] text-sand">
              {formatRefs(PERDER.citacao.refs, "long")} <span className="text-mist">(NAA)</span>
            </figcaption>
          </motion.figure>
        )}
      </div>
    </>
  )
}

/** O martírio dos apóstolos (autor, 09/12/2026): tudo de uma vez, com data só onde a fonte tem. */
function Martirio() {
  const fx = useFx()
  const entra = (k: number) => ({
    initial: fx.motion ? { opacity: 0, y: 10 } : false,
    animate: { opacity: 1, y: 0 },
    transition: { delay: fx.motion ? 0.4 + k * 0.18 : 0, duration: 0.45 },
  })
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_50%_45%,color-mix(in_oklab,var(--night)_55%,transparent)_0%,var(--night)_100%)]" />
      <div className="absolute inset-x-[6cqw] bottom-[6cqh] top-[5cqh] flex flex-col items-center justify-center text-center">
        <p className="text-[1.4cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES.martirio.kicker}</p>
        <h2 className="mt-[0.6cqh] font-display text-[4.2cqw] font-semibold leading-none text-parchment [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)]">{DESTAQUES.martirio.title}</h2>
        <ul className="mt-[3cqh] grid w-full grid-cols-3 gap-x-[2cqw]">
          {MARTIRIO.comData.map((a, k) => (
            <motion.li key={a.nome} className="leading-tight" {...entra(k)}>
              <p className="font-display text-[2.5cqw] font-semibold text-gold-bright">{a.nome}</p>
              <p className="text-[1.45cqw] text-sand">{a.como}</p>
              <p className="text-[1.45cqw] font-semibold tabular-nums text-parchment">{a.quando}</p>
            </motion.li>
          ))}
        </ul>
        <ul className="mt-[4cqh] grid w-full grid-cols-3 gap-x-[2cqw] gap-y-[1.4cqh]">
          {MARTIRIO.tradicao.map((a, k) => (
            <motion.li key={a.nome} className="leading-tight" {...entra(MARTIRIO.comData.length + k)}>
              <p className="font-display text-[2cqw] font-semibold text-parchment">{a.nome}</p>
              <p className="text-[1.3cqw] text-sand">{a.como}</p>
            </motion.li>
          ))}
        </ul>
        <motion.p className="mt-[3cqh] font-display text-[2.2cqw] italic text-gold-bright" {...entra(MARTIRIO.comData.length + MARTIRIO.tradicao.length + 1)}>
          {MARTIRIO.joao}
        </motion.p>
      </div>
    </>
  )
}

/** João escreve para a igreja (autor, 09/12/2026): uma frase por Próxima, que vão ficando. */
function JoaoEscreve({ depth }: { depth: number }) {
  const fx = useFx()
  const ditas = JOAO_ESCREVE.slice(0, depth)
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,color-mix(in_oklab,var(--night)_55%,transparent)_0%,var(--night)_100%)]" />
      <div className="absolute inset-x-[7cqw] bottom-[7cqh] top-[6cqh] flex flex-col items-center justify-center text-center">
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES["joao-escreve"].kicker}</p>
        <h2 className={cn("mt-[1cqh] font-display font-semibold leading-tight text-parchment [text-wrap:balance] [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)] transition-[font-size] duration-700", depth ? "text-[3.6cqw]" : "text-[6.4cqw]")}>
          {DESTAQUES["joao-escreve"].title}
        </h2>
        {ditas.length > 0 && (
          <ul className="mt-[4cqh] space-y-[2.6cqh]">
            {ditas.map((d, k) => (
              <motion.li key={d.text} initial={fx.motion ? { opacity: 0, y: 12 } : false} animate={{ opacity: k === ditas.length - 1 ? 1 : 0.7, y: 0 }} transition={{ duration: 0.5 }}>
                <p className={cn("font-display font-semibold leading-tight [text-wrap:balance] [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)]", k === ditas.length - 1 ? "text-[4cqw] text-gold-bright" : "text-[3cqw] text-parchment")}>{d.text}</p>
                <p className="mt-[0.4cqh] text-[1.5cqw] text-sand">{formatRefs(d.refs, "short")}</p>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

/** O Apocalipse é a revelação de Jesus (autor, 09/12/2026): "Ele é…" um por Próxima; depois, graça e juízo; por fim, "Ele venceu." */
function Revelacao({ depth }: { depth: number }) {
  const fx = useFx()
  const n = REVELACAO.eleE.length
  const itens = REVELACAO.eleE.slice(0, depth)
  const fins = REVELACAO.fim.slice(0, Math.max(0, depth - n))
  const venceu = fins.length === REVELACAO.fim.length
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,color-mix(in_oklab,var(--night)_50%,transparent)_0%,var(--night)_100%)]" />
      {/* Embaixo fica a faixa da linha do tema: o texto para antes dela. */}
      <div className="absolute inset-x-[7cqw] bottom-[13cqh] top-[4cqh] flex flex-col items-center justify-center text-center">
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES.revelacao.kicker}</p>
        <h2 className={cn("mt-[0.8cqh] font-display font-semibold leading-none text-parchment [text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.8)] transition-[font-size] duration-700", fins.length ? "text-[2.8cqw]" : depth ? "text-[3.4cqw]" : "text-[6.6cqw]")}>
          {DESTAQUES.revelacao.title}
        </h2>
        <p className={cn("mt-[1.4cqh] font-display italic text-sand [text-wrap:balance] transition-[font-size] duration-700", depth ? "text-[1.9cqw]" : "text-[2.8cqw]")}>{REVELACAO.sub.text}</p>
        {itens.length > 0 && (
          <div className={cn("mt-[2.6cqh] transition-opacity duration-700", fins.length && "opacity-60")}>
            <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">Ele é</p>
            <ul className={cn("mt-[0.8cqh]", fins.length ? "space-y-[0.2cqh]" : "space-y-[0.6cqh]")}>
              {itens.map((d, k) => (
                <motion.li
                  key={d.text}
                  className={cn("font-display font-semibold leading-tight [text-wrap:balance]", fins.length ? "text-[1.8cqw] text-parchment" : k === itens.length - 1 ? "text-[3.2cqw] text-gold-bright" : "text-[2.5cqw] text-parchment")}
                  initial={fx.motion ? { opacity: 0, y: 10 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {d.text}
                  <span className="ml-[0.8cqw] align-middle font-sans text-[1.2cqw] font-normal text-mist">{formatRefs(d.refs, "short")}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
        {fins.map((d, k) => (
          <motion.p
            key={d.text}
            className={cn(
              "mt-[2cqh] font-display font-semibold leading-tight [text-wrap:balance]",
              venceu && k === fins.length - 1 ? "text-[5cqw] text-gold-bright [text-shadow:0_0_4cqw_rgba(244,210,122,0.55)]" : "text-[2.8cqw] text-parchment",
            )}
            initial={fx.motion ? { opacity: 0, scale: 0.94 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            {d.text}
          </motion.p>
        ))}
      </div>
    </>
  )
}

function Profetas() {
  return (
    <div className="absolute inset-0 flex flex-col px-[4cqw] pb-[5cqh] pt-[5cqh]">
      <p className="text-center text-[1.5cqw] font-semibold uppercase tracking-[0.3em] text-gold">{DESTAQUES.profetas.kicker}</p>
      <h2 className="mt-[0.6cqh] text-center font-display text-[4.6cqw] font-semibold leading-none text-parchment">{DESTAQUES.profetas.title}</h2>
      <div className="mt-[3cqh] grid flex-1 grid-cols-5 gap-[1.2cqw]">
        {MAPA_PROFETAS.map((g) => {
          return (
            <section key={g.titulo} className="flex flex-col rounded-[1.2cqw] border border-white/12 bg-night/60 px-[1.1cqw] py-[1.6cqh]">
              <h3 className="text-[1.75cqw] font-semibold leading-tight text-gold-bright [text-wrap:balance]">{g.titulo}</h3>
              <p className="text-[1.3cqw] text-mist">{g.sub}</p>
              <ul className="mt-[1.8cqh] space-y-[1.4cqh]">
                {g.profetas.map((pr) => (
                  <li key={pr.itemId} className="leading-tight">
                    <p className="font-display text-[2.35cqw] font-semibold text-parchment">{pr.nome}</p>
                    <p className="text-[1.5cqw] text-sand [text-wrap:balance]">{pr.msg}</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {/* Embaixo, o tempo: antes, durante e depois do exílio. */}
      <div aria-hidden className="mt-[2cqh] grid grid-cols-5 gap-[1.2cqw] text-center text-[1.3cqw] font-semibold uppercase tracking-[0.18em]">
        <p className="col-span-3 border-t-2 border-gold/50 pt-[0.8cqh] text-gold">antes do exílio</p>
        <p className="border-t-2 border-[#e0715c]/70 pt-[0.8cqh] text-[#f0a090]">o exílio</p>
        <p className="border-t-2 border-sage/70 pt-[0.8cqh] text-sage">depois do exílio</p>
      </div>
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
            {on && year && <span className="absolute left-1/2 top-[2.2cqh] -translate-x-1/2 whitespace-nowrap text-[1.3cqw] font-semibold tabular-nums text-sand">{year}</span>}
          </div>
        )
      })}
    </div>
  )
}

/** A pergunta do autor para o público pensar e responder em voz alta (sem celular). */
export function Pergunta({ text }: { text: string }) {
  const fx = useFx()
  const size = text.length > 120 ? "text-[3.6cqw]" : text.length > 70 ? "text-[4.2cqw]" : "text-[5cqw]"
  return (
    <motion.div
      className="absolute inset-0 z-20 grid place-items-center bg-night/88 px-[10cqw] text-center backdrop-blur-sm"
      initial={fx.motion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      role="status"
    >
      <div>
        <p className="text-[1.8cqw] font-semibold uppercase tracking-[0.4em] text-gold">Pergunta</p>
        <p className={cn("mt-[3cqh] font-display leading-tight text-parchment [text-wrap:balance]", size)}>{text}</p>
      </div>
    </motion.div>
  )
}
