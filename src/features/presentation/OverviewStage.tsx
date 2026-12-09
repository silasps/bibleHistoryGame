"use client"

import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { QRCodeSVG } from "qrcode.react"
import { useMemo } from "react"
import { ITEM_COLORS, ItemArt } from "@/components/art/ItemArt"
import { artFile } from "@/components/art/art-files"
import { ContextMap } from "@/components/art/maps/ContextMap"
import { getCharacter } from "@/content/characters"
import { etapaOfItem, getBeat, getEtapa, prdMoments, type Etapa } from "@/content/etapas"
import { getEnfase, TEMA_ENFASE } from "@/content/etapas/enfases"
import { getFechamento } from "@/content/overview/fechamento"
import { pontosItens } from "@/content/overview/linha"
import { getSlot } from "@/content/reflections"
import { cn } from "@/lib/utils"
import { atributosDoEspaco, useCnAtributos } from "./cn-atributos"
import { formatSpan, getItem, getWeek, reinoLabel, type TimelineItem } from "@/content/overview"
import type { TimelineWeek } from "@/content/overview/schema"
import { formatRef, formatRefs } from "@/content/refs"
import type { GameView, OverviewView } from "@/domain/projection"
import { GameStage } from "../etapas/etapa-1/GameStage"
import { ParticleField } from "@/fx/ParticleField"
import { SplitReveal } from "@/fx/SplitReveal"
import { useFx } from "@/fx/useFx"
import { BibleTimeline, EtapaStrip } from "../timeline/BibleTimeline"
import { LinhaUnica } from "../timeline/LinhaUnica"
import { BeatStage, CnSeal } from "./BeatCard"
import { EnfaseFrame, EnfasePassos } from "./EnfaseParts"
import { Pergunta, TemaStage } from "./TemaStage"
import { PlanThread } from "./PlanThread"

/**
 * Telão da Visão Geral: a linha do tempo é o palco. Em cada item, a
 * ilustração sai do cartão e ganha destaque com uma linha do resumo do autor.
 */
/** `hideVerse`: na prévia do painel, o versículo do PRD fica escondido (só a referência). */
/**
 * Temas que entram no slide e, se forem profetas do mesmo reino, em que reino
 * profetizam ("Amós · Oseias · Jonas" / "em Israel, reino do Norte").
 */
function alsoLine(also: TimelineItem[]): { names: string; reino?: string } {
  const reinos = [...new Set(also.map((i) => i.reino))]
  if (reinos.length === 1) {
    const r = reinoLabel(reinos[0])
    return { names: also.map((i) => i.label).join(" · "), reino: r && (reinos[0] === "exilio" ? r : `em ${r}`) }
  }
  return { names: also.map((i) => (i.reino ? `${i.label} (${reinoLabel(i.reino, true)})` : i.label)).join(" · ") }
}

export function OverviewStage({ overview, game, hideVerse = false }: { overview: OverviewView; game?: GameView; hideVerse?: boolean }) {
  const fx = useFx()
  const revealed = useMemo(() => new Set(overview.revealedItemIds), [overview.revealedItemIds])
  const week = overview.week ? getWeek(overview.week) : undefined
  const etapa = overview.etapa ? getEtapa(overview.etapa) : undefined
  const item = overview.itemId ? getItem(overview.itemId) : undefined
  const line = overview.depth.at(-1) ?? overview.stageLine
  const also = (overview.alsoItemIds ?? []).map((id) => getItem(id)).filter((i) => i !== undefined)
  const mapa = overview.mapa
  const skin = item?.characterId && overview.spotlightSkinId ? getCharacter(item.characterId)?.skin.find((s) => s.id === overview.spotlightSkinId) : undefined
  // Ênfase para jovens (Rodada 6): os primeiros passos do "Aprofundar" são os dela.
  const enfase = overview.enfaseId ? getEnfase(overview.enfaseId) : undefined
  const passos = enfase && overview.depth.length <= enfase.passos.length ? enfase.passos.slice(0, overview.depth.length) : []
  const shownLine = passos.length ? undefined : line
  // Rodízio de layout (pedido do autor, 03/12/2026): imagem à esquerda, à direita, e o texto
  // sobre a imagem (com fundo escurecido para não perder o contraste). Mapas alternam os lados.
  const ordem = item ? Math.max(0, overview.revealedItemIds.indexOf(item.id)) : 0
  const variante: "esquerda" | "direita" | "sobre" = mapa ? (ordem % 2 ? "direita" : "esquerda") : (["esquerda", "direita", "sobre"] as const)[ordem % 3]

  // A linha do tempo inteira em destaque: vazia no começo; até hoje no fechamento.
  if (overview.role === "linha" && overview.linha) {
    return <LinhaUnica variant={overview.linha} pontos={overview.pontos} depth={overview.depth} />
  }
  if (overview.role === "fechamento" && overview.fechamentoId) {
    return <FechamentoStage id={overview.fechamentoId} line={overview.stageLine} depth={overview.depth.length} />
  }

  // Jogos da Etapa 1: o jogo é a própria cena. Os das etapas 2–11 rodam por cima do tópico (cartão no canto).
  if (game && !game.startable) {
    return (
      <div data-escuro className="absolute inset-0 overflow-hidden bg-night">
        <GameStage game={game} line={line} />
        <div className="absolute inset-x-[3cqw] top-[1.6cqh]">
          <EtapaStrip current={overview.etapa} />
        </div>
      </div>
    )
  }

  // Rodada 7: apresentação por temas (o título no centro e as imagens dos tópicos em volta).
  if (overview.tema) return <TemaStage overview={overview} />

  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      <div className="stage-glow absolute inset-0" style={{ ["--illumination" as string]: item ? 0.45 : 0.3 }} />
      <ParticleField preset="stars" density={0.5} intensity={0.35} />

      <LayoutGroup>
        {etapa && (overview.role === "abertura" || overview.role === "item" || overview.role === "beat") && (
          // Sozinha (abertura da etapa), a linha fica em destaque: todos os itens da etapa, eixo forte, acima da legenda
          // (24%: folga para a legenda de duas linhas quando um cartão de baixo também tem duas, como na Etapa 16).
          // Com um slide na frente, ela vai para o fundo, apagada (pedido do autor, 03/12/2026).
          <motion.div
            className="absolute inset-x-0 top-[6cqh]"
            initial={false}
            animate={{ opacity: item || overview.beatId ? 0.32 : 1, filter: item || overview.beatId ? "blur(1.5px)" : "blur(0px)", bottom: overview.role === "abertura" ? "24%" : "0%" }}
            transition={{ duration: fx.motion ? 0.8 : 0 }}
          >
            <BibleTimeline
              etapa={etapa.n}
              revealed={overview.role === "abertura" ? undefined : revealed}
              focusId={item?.id}
              spotlightId={item?.id}
              showTitle={!item && !overview.beatId}
              emphasis={overview.role === "abertura"}
            />
          </motion.div>
        )}

        <div className="absolute inset-x-[3cqw] top-[1.6cqh]">
          <EtapaStrip current={overview.etapa} />
        </div>

        <AnimatePresence mode="popLayout">
          {item && (
            <motion.div
              key={item.id}
              className={`absolute inset-x-[6cqw] top-[12cqh] grid h-[64cqh] items-center gap-[4cqw] ${
                variante === "sobre" ? "grid-cols-1" : mapa ? (variante === "direita" ? "grid-cols-[1fr_1.35fr]" : "grid-cols-[1.35fr_1fr]") : variante === "direita" ? "grid-cols-[1fr_46cqh]" : "grid-cols-[46cqh_1fr]"
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: fx.motion ? 0.5 : 0 }}
            >
              {mapa ? (
                <div className={`mx-auto max-h-[64cqh] w-full ${variante === "direita" ? "order-2" : ""} ${mapa.id === "reinos" || mapa.id === "ara" ? "aspect-[600/650] max-w-[59cqh]" : "aspect-[1000/640]"}`}>
                  <ContextMap spec={mapa as Parameters<typeof ContextMap>[0]["spec"]} title={`Mapa · ${item.label}`} />
                </div>
              ) : (
                <>
                  <motion.div
                    layoutId={`art-${item.id}`}
                    className={
                      variante === "sobre"
                        ? "pointer-events-none absolute -right-[4cqw] -top-[8cqh] aspect-square h-[80cqh] [mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
                        : `aspect-square w-full ${variante === "direita" ? "order-2" : ""}`
                    }
                    style={{ filter: `drop-shadow(0 0 3cqh ${ITEM_COLORS[item.color]}66)` }}
                    transition={{ duration: fx.motion ? 0.8 : 0, ease: [0.3, 0.7, 0.2, 1] }}
                  >
                    <ItemArt art={item.art} color={item.color} title={item.label} className="h-full w-full" />
                  </motion.div>
                  {/* Texto sobre a imagem: um véu escuro à esquerda garante o contraste. */}
                  {variante === "sobre" && (
                    <div aria-hidden className="pointer-events-none absolute -bottom-[12cqh] -left-[6cqw] -top-[12cqh] right-[22%] bg-gradient-to-r from-night via-night/85 to-transparent" />
                  )}
                </>
              )}
              <div className={`space-y-[2cqh] ${variante === "sobre" ? "relative z-10 max-w-[52cqw]" : variante === "direita" ? "order-1" : ""}`}>
                <SplitReveal key={item.id} text={item.label} as="h2" by="words" className={`font-display leading-[1.02] [text-wrap:balance] transition-[font-size] duration-500 ${mapa || passos.length ? "text-[4.2cqw]" : "text-[6cqw]"}`} />
                {also.length > 0 && (
                  <div>
                    <p className="font-display text-[2.6cqw] leading-tight text-parchment/80">{alsoLine(also).names}</p>
                    {/* O reino só aparece aqui se for outro: o do slide já está na linha de baixo. */}
                    {alsoLine(also).reino && !also.every((i) => i.reino === item.reino) && <p className="text-[1.6cqw] text-sand">{alsoLine(also).reino}</p>}
                  </div>
                )}
                <p className="text-[2.6cqw] font-semibold tabular-nums" style={{ color: ITEM_COLORS[item.color] }}>
                  {[reinoLabel(item.reino) ?? item.sub, formatSpan(item)].filter(Boolean).join(" · ")}
                </p>
                {/* Sem frase do resumo (ex.: Novo Testamento, até chegar o material): a referência bíblica. */}
                {enfase?.idade && (
                  <p className="inline-flex items-center gap-[0.8cqw] rounded-full border border-gold/50 bg-gold/10 px-[1.4cqw] py-[0.6cqh] text-[1.7cqw] font-semibold text-gold-bright">
                    {enfase.idade.texto} <span className="font-normal text-sand">· {formatRef(enfase.idade.ref, "short")}</span>
                  </p>
                )}
                {!line && item.refs.length > 0 && <p className="text-[2.2cqw] text-sand">{formatRefs(item.refs, "long")}</p>}
                {!line && item.refs.length === 0 && item.historico && <p className="text-[1.8cqw] text-mist">Fonte: {item.historico}</p>}
                {passos.length > 0 && <EnfasePassos enfase={enfase!} count={passos.length} narrow={!!mapa} />}
                <AnimatePresence mode="wait">
                  {shownLine && (
                    <motion.p
                      key={shownLine}
                      initial={fx.motion ? { opacity: 0, y: 12 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.5, delay: overview.depth.length ? 0 : 0.6 }}
                      className={`font-display leading-snug text-parchment/95 ${mapa ? "max-w-[36cqw] text-[2.4cqw]" : "max-w-[46cqw] text-[2.9cqw]"}`}
                    >
                      {shownLine}
                    </motion.p>
                  )}
                </AnimatePresence>
                <AnimatePresence>
                  {skin && (
                    <motion.p
                      key={skin.id}
                      initial={fx.motion ? { opacity: 0, scale: 0.9 } : false}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex items-center gap-[1cqw] rounded-full border border-gold/60 bg-gold/15 px-[1.6cqw] py-[0.8cqh] text-[2cqw] text-gold-bright shadow-[0_0_3cqw_rgba(216,169,72,0.35)]"
                    >
                      ✦ {skin.label}
                      {skin.refs.length > 0 && <span className="text-[1.5cqw] text-sand">{formatRefs(skin.refs)}</span>}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      {overview.role === "abertura" && etapa && (
        <motion.div
          className="absolute inset-x-0 bottom-[3cqh] mx-auto max-w-[70cqw] rounded-[2cqw] bg-night/70 px-[3cqw] py-[1.6cqh] text-center backdrop-blur"
          initial={fx.motion ? { opacity: 0, y: 20 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-[1.6cqw] uppercase tracking-[0.4em]" style={{ color: ITEM_COLORS[etapa.color] }}>
            Etapa {etapa.n}
          </p>
          {line && <p className="mt-[0.6cqh] font-display text-[2.6cqw] leading-snug text-parchment">{line}</p>}
        </motion.div>
      )}

      {overview.role === "abertura" && !etapa && (
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[1.4cqw] uppercase tracking-[0.5em] text-gold">Visão Geral da Bíblia</p>
            <SplitReveal text="Bíblia" as="h1" className="mt-[1cqh] font-display text-[9cqw] font-semibold uppercase tracking-[0.2em] text-gold-bright [text-shadow:0_0_4cqw_rgba(216,169,72,0.4)]" />
            <p className="font-display text-[3.2cqw] italic text-parchment">Por trás da história</p>
            {line && <p className="mx-auto mt-[3cqh] max-w-[60cqw] font-display text-[2.8cqw] text-sand">{line}</p>}
          </div>
        </div>
      )}

      {overview.role === "beat" && overview.beatId && <BeatStage beatId={overview.beatId} line={line} />}

      {enfase && (overview.role === "item" || overview.role === "beat") && <EnfaseFrame contraexemplo={enfase.contraexemplo} />}

      {overview.role === "reflexao" && overview.pontos && <CnTrecho pontos={overview.pontos} slotId={overview.slotId} week={overview.week} />}

      {overview.role === "versiculo" && week && <StageVerse week={week} refIndex={overview.refIndex ?? 0} etapa={etapa} knot={overview.knot} hidden={hideVerse} />}

      {((overview.role === "reflexao" && !overview.pontos) || overview.role === "conclusao") && (
        <div className="absolute inset-0 grid place-items-center px-[10cqw] text-center">
          {line ? (
            <SplitReveal key={line} text={line} as="p" by="words" className="font-display text-[4cqw] leading-tight text-gold-bright [text-shadow:0_0_3cqw_rgba(0,0,0,0.8)]" />
          ) : (
            <span className="block size-[1.2cqw] animate-glow rounded-full bg-gold-bright shadow-[0_0_4cqw_1cqw_rgba(244,210,122,0.5)]" aria-hidden />
          )}
        </div>
      )}
    </div>
  )
}

/** A última tela (autor, 09/12/2026): "Obrigado!", o QR code bem grande e o endereço, para guardar o site. */
function Obrigado({ titulo, sub, url }: { titulo: string; sub: string; url: string }) {
  const fx = useFx()
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center gap-[5cqw] bg-night px-[6cqw]"
      initial={fx.motion ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: fx.motion ? 0.8 : 0 }}
    >
      {/* O cartão do QR mantém as cores (margem clara), também no telão claro: senão o celular não lê. */}
      <div data-escuro className="shrink-0 rounded-[1.4cqw] bg-parchment p-[1.4cqw] shadow-[0_0_6cqw_rgba(216,169,72,0.35)]">
        <QRCodeSVG value={url} size={720} bgColor="#f1e8d6" fgColor="#05070d" level="M" className="size-[34cqw] max-h-[72cqh] max-w-[72cqh]" aria-label={`QR code para ${url}`} />
      </div>
      <div className="min-w-0 space-y-[2cqh] text-left">
        <p className="font-display text-[7cqw] font-semibold leading-none text-gold-bright [text-shadow:0_0_4cqw_rgba(216,169,72,0.45)]">{titulo}</p>
        <p className="font-display text-[2.6cqw] italic text-sand">{sub}</p>
        <p className="break-all text-[2.6cqw] font-semibold text-parchment">{url.replace(/^https?:\/\//, "")}</p>
      </div>
    </motion.div>
  )
}

/** "Até o último chefão…" e "Se o Cordeiro venceu…": a primeira fica menor quando a segunda entra. */
function FrasesFinais({ chefoes, fecho, fechoRef, sobreImagem }: { chefoes?: string; fecho?: string; fechoRef?: string; sobreImagem?: boolean }) {
  const sombra = sobreImagem ? "[text-shadow:0_0.3cqw_2cqw_rgba(0,0,0,0.95)]" : "[text-shadow:0_0_4cqw_rgba(216,169,72,0.45)]"
  return (
    <div className="space-y-[1.4cqh]">
      {chefoes && (
        <SplitReveal
          key={chefoes}
          text={chefoes}
          as="p"
          by="words"
          className={cn("font-display font-semibold leading-tight text-parchment [text-wrap:balance] transition-[font-size] duration-500", sombra, fecho ? "text-[2.8cqw]" : sobreImagem ? "text-[4.2cqw]" : "text-[3.6cqw]")}
        />
      )}
      {fecho && <SplitReveal key={fecho} text={fecho} as="p" by="words" className={cn("font-display text-[4.6cqw] font-semibold leading-tight text-gold-bright [text-wrap:balance]", sombra)} />}
      {/* A referência logo depois da frase (autor, 09/12/2026: "Romanos 8:37"). */}
      {fecho && fechoRef && <p className={cn("text-[2.2cqw] font-semibold text-gold", sombra)}>{fechoRef}</p>}
    </div>
  )
}

/** Versículo para memorizar (NAA conferida): texto grande, referência e o fio do plano. Nunca a palavra PRD. */
function StageVerse({ week, refIndex, etapa, knot, hidden }: { week: TimelineWeek; refIndex: number; etapa?: Etapa; knot?: number; hidden: boolean }) {
  const fx = useFx()
  const text = hidden ? undefined : week.memoryVerseText?.[refIndex]
  const length = text?.length ?? 0
  // Letras maiores (autor, 08/12/2026: no projetor da sala, tudo ficou pequeno).
  const size = length > 260 ? "text-[2.9cqw]" : length > 160 ? "text-[3.5cqw]" : "text-[4.2cqw]"
  return (
    <div className="absolute inset-x-[8cqw] bottom-[6cqh] top-[10cqh] flex flex-col items-center justify-center gap-[3cqh] text-center">
      <p className="cor-item text-[1.9cqw] font-semibold uppercase tracking-[0.35em]" style={{ color: ITEM_COLORS[etapa?.color ?? week.color] }}>
        Versículo para memorizar
      </p>
      <motion.figure initial={fx.motion ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
        {text && <blockquote className={`font-display leading-snug text-parchment ${size}`}>“{text}”</blockquote>}
        {hidden && <p className="text-[1.8cqw] text-mist">Texto oculto no painel · use “Lembrar o versículo”</p>}
        <figcaption className="mt-[1.4cqh] text-[2.6cqw] text-gold-bright">
          {formatRef(week.memoryVerse[refIndex], "long")} <span className="text-mist">(NAA)</span>
        </figcaption>
      </motion.figure>
      {knot && <PlanThread current={knot} total={prdMoments.length} className="w-[56cqw]" />}
    </div>
  )
}

/** Etapas de um trecho, para o título da linha da semana: "O começo" ou "De “A” a “B”". */
function trechoTitle(ids: readonly string[]): string | undefined {
  const ns = [...new Set(ids.map((id) => (id.startsWith("m-") ? getBeat(id.slice(2))?.etapa : etapaOfItem(id)?.n)).filter((n): n is number => n !== undefined))]
  const first = ns.length ? getEtapa(Math.min(...ns)) : undefined
  const last = ns.length ? getEtapa(Math.max(...ns)) : undefined
  if (!first || !last) return undefined
  return first.n === last.n ? first.title : `De “${first.title}” a “${last.title}”`
}

/** C&N no fim da semana (Rodada 6): a linha de tudo o que foi apresentado no trecho, em destaque, com o selo do atributo que o autor disser. */
function CnTrecho({ pontos, slotId, week }: { pontos: readonly string[]; slotId?: string; week?: number }) {
  const fx = useFx()
  const items = useMemo(() => pontosItens(pontos), [pontos])
  // O atributo que o autor digitar no painel (nuvem) vale mais que o do código.
  const { map } = useCnAtributos("visao-geral", true)
  const doCodigo = ((slotId ? getSlot(slotId)?.cn : undefined) ?? []).map((a) => ({ tipo: a.tipo, nome: a.nome, refs: a.refs.length ? formatRefs(a.refs) : undefined, itemId: a.itemId }))
  const todos = atributosDoEspaco(slotId ? map[slotId] : undefined, doCodigo)
  // Autor (09/12/2026): o traço de Deus em cima do momento da semana em que ele aparece.
  const naLinha = todos.filter((a) => a.itemId && pontos.includes(a.itemId))
  const selos: Record<string, string[]> = {}
  for (const a of naLinha) (selos[a.itemId!] ??= []).push(a.nome)
  const atributos = todos.filter((a) => !naLinha.includes(a))
  const dois = atributos.length > 1
  const muitos = atributos.length > 2
  return (
    <>
      <motion.div className={cn("absolute inset-x-0 bottom-0", muitos ? "top-[25cqh]" : dois ? "top-[17cqh]" : "top-[13cqh]")} initial={fx.motion ? { opacity: 0, y: 20 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        {/* O nome da semana do Manual (a banca avalia por semana; pedido do autor, 03/12/2026). Nunca "Semana N". */}
        <BibleTimeline items={items} title={(week ? getWeek(week)?.title : undefined) ?? trechoTitle(pontos)} selos={selos} />
      </motion.div>
      {/* Caráter e natureza juntos: um embaixo do outro, cada um numa linha só (os nomes longos não cabem lado a lado). */}
      <div className={cn("absolute inset-x-0 top-[6.4cqh] flex items-center justify-center", dois ? "flex-col gap-[0.7cqh]" : "gap-[1.2cqw]")}>
        {atributos.length > 0 ? (
          atributos.map((a) => (
            <motion.span key={a.nome} initial={fx.motion ? { opacity: 0, scale: 0.9 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }}>
              <CnSeal
                text={a.nome}
                prefix={a.tipo === "natureza" ? "Natureza de Deus" : "Caráter de Deus"}
                refs={a.refs}
                className={muitos ? "whitespace-nowrap px-[1.2cqw] py-[0.45cqh] text-[1.05cqw] tracking-[0.1em]" : dois ? "whitespace-nowrap px-[1.4cqw] py-[0.55cqh] text-[1.15cqw] tracking-[0.14em]" : "px-[1.6cqw] py-[0.8cqh] text-[1.4cqw]"}
              />
            </motion.span>
          ))
        ) : naLinha.length ? null : (
          <span aria-hidden className="inline-flex items-center rounded-full border border-dashed border-gold/35 px-[2.4cqw] py-[0.8cqh] text-[1.4cqw] text-gold/40">
            ✦
          </span>
        )}
      </div>
    </>
  )
}

/** Fechamento (Rodada 6): a nossa responsabilidade, o que já temos em Cristo e, por último, o futuro (Cristo voltará). */
function FechamentoStage({ id, line, depth }: { id: string; line?: string; depth: number }) {
  const fx = useFx()
  const f = getFechamento(id)
  if (!f) return null
  const week = f.versiculoDaSemana ? getWeek(f.versiculoDaSemana) : undefined
  // Os passos do "Aprofundar": primeiro as outras citações; depois, na ordem, os chefões, o fecho e a pergunta.
  const extras = Math.max(0, f.citacoes.length - 1)
  const finais = [f.chefoes, f.fecho, f.perguntaFinal]
  const mostrado = (k: number) => {
    const b = finais[k]
    return b && depth > extras + finais.slice(0, k).filter(Boolean).length ? b.text : undefined
  }
  const chefoes = mostrado(0)
  const fecho = mostrado(1)
  // Só a primeira referência (Rm 8:37), como o autor pediu.
  const fechoRef = f.fecho?.refs?.length ? formatRefs(f.fecho.refs.slice(0, 1), "long") : undefined
  const perguntaFinal = mostrado(2)
  // Depois da pergunta, a última Próxima: "Obrigado!", com o QR code e o endereço (autor, 09/12/2026).
  const obrigado = f.obrigado && depth > extras + finais.filter(Boolean).length ? f.obrigado : undefined
  const fim = Boolean(chefoes || fecho)
  // A imagem do autor (Jesus, o Rei, e os inimigos caídos): fraca atrás do texto; com as frases finais, ela ocupa a tela.
  const fundo = f.fundo ? artFile("cenas", f.fundo) : undefined
  const vitoria = Boolean(fundo && fim)
  const quotes = [
    ...(week?.memoryVerseText?.[0] ? [{ text: week.memoryVerseText[0], ref: formatRef(week.memoryVerse[0], "long") }] : []),
    ...f.citacoes.slice(0, Math.min(depth, extras) + 1).map((c) => ({ text: c.text, ref: formatRefs(c.refs, "long") })),
  ]
  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      {fundo && (
        <motion.img
          src={fundo}
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          initial={false}
          animate={{ opacity: vitoria ? 1 : 0.2 }}
          transition={{ duration: fx.motion ? 1.6 : 0 }}
        />
      )}
      <div className="stage-glow absolute inset-0" style={{ ["--illumination" as string]: 0.35, opacity: vitoria ? 0 : 1 }} />
      {!vitoria && <ParticleField preset="stars" density={0.4} intensity={0.3} />}
      {vitoria && <div aria-hidden className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-night via-night/75 to-transparent" />}
      <motion.div
        className="absolute inset-x-[8cqw] bottom-[6cqh] top-[7cqh] flex flex-col items-center justify-center gap-[2.6cqh] text-center"
        animate={{ opacity: vitoria ? 0 : 1 }}
        transition={{ duration: fx.motion ? 0.8 : 0 }}
      >
        <p className="text-[1.5cqw] font-semibold uppercase tracking-[0.4em] text-gold">{f.rotulo}</p>
        {f.pergunta && <p className="font-display text-[2.6cqw] italic text-sand">{TEMA_ENFASE}</p>}
        {line && (
          <motion.div animate={{ opacity: fim ? 0.7 : 1 }} transition={{ duration: 0.6 }}>
            <SplitReveal
              key={line}
              text={line}
              as="p"
              by="words"
              className={cn("max-w-[76cqw] font-display leading-tight text-gold-bright [text-wrap:balance] [text-shadow:0_0_3cqw_rgba(0,0,0,0.8)] transition-[font-size] duration-500", fim ? "text-[2.6cqw]" : "text-[3.6cqw]")}
            />
          </motion.div>
        )}
        <div className="space-y-[2cqh]">
          <AnimatePresence>
            {quotes.map((q, i) => {
              const current = !fim && i === quotes.length - 1
              return (
                <motion.figure key={q.ref} initial={fx.motion ? { opacity: 0, y: 14 } : false} animate={{ opacity: current ? 1 : 0.6, y: 0 }} transition={{ duration: 0.6, delay: line && i === 0 ? 0.8 : 0 }}>
                  <blockquote className={`mx-auto max-w-[78cqw] font-display leading-snug text-parchment [text-wrap:balance] ${current ? (q.text.length > 120 ? "text-[2.5cqw]" : "text-[2.9cqw]") : "text-[1.9cqw]"}`}>“{q.text}”</blockquote>
                  <figcaption className="mt-[0.6cqh] text-[1.7cqw] text-gold-bright">
                    {q.ref} <span className="text-mist">(NAA)</span>
                  </figcaption>
                </motion.figure>
              )
            })}
          </AnimatePresence>
        </div>
        {/* As frases finais (autor, 08/12/2026). Sem a imagem, entram embaixo do versículo. */}
        {!fundo && <FrasesFinais chefoes={chefoes} fecho={fecho} fechoRef={fechoRef} />}
      </motion.div>
      {/* Com a imagem: só ela e as frases, embaixo, sobre a sombra. */}
      {fundo && fim && (
        <div className="absolute inset-x-[6cqw] bottom-[7cqh] text-center">
          <FrasesFinais chefoes={chefoes} fecho={fecho} fechoRef={fechoRef} sobreImagem />
        </div>
      )}
      {/* A pergunta de reflexão do autor: a última tela da apresentação. */}
      {perguntaFinal && !obrigado && <Pergunta text={perguntaFinal} />}
      {obrigado && <Obrigado {...obrigado} />}
    </div>
  )
}
