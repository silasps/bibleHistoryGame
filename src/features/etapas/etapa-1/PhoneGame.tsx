"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFx } from "@/fx/useFx";
import { HAPTIC, vibrate } from "@/fx/haptics";
import { ActionSound } from "@/fx/useSound";
import { CRUZ, PONTOS_TEXTOS } from "@/content/etapas/pontos";
import { formatRef } from "@/content/refs";
import type { GameView } from "@/domain/projection";
import { getRoomGame } from "@/content/etapas/jogos";
import { useInventory } from "@/stores/inventory";
import { RoomGamePlay } from "../games/RoomGamePlay";
import { AfterFallPhone } from "./AfterFall";
import { CreationReveal } from "./CreationReveal";
import { GardenWalk } from "./GardenWalk";
import { TreeAim } from "./TreeAim";
import { ContagemSemFim } from "../games/kit";

interface Props {
  game: GameView;
  line?: string;
  /** Inventário por sala (cada sala começa do zero). */
  scope: string;
  play: (gameId: string, value: number, done: boolean) => Promise<void>;
}

/**
 * Celular durante um minijogo. O jogo roda no aparelho; a sala só recebe o
 * resultado (no máximo um envio por segundo). Quando o apresentador avança,
 * esta tela sai e a brincadeira acaba.
 */
export function PhoneGame({ game, line, scope, play }: Props) {
  const [inventory, dispatch] = useInventory(scope);
  const pending = useRef<{ value: number; done: boolean } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(() => {
    timer.current = undefined;
    const p = pending.current;
    pending.current = null;
    if (p) play(game.id, p.value, p.done).catch(() => {});
  }, [game.id, play]);

  // A mensagem dos pontos aparece NA HORA em que a pessoa termina (sem esperar a sala).
  const [doneHere, setDoneHere] = useState<string | null>(null);
  const report = useCallback(
    (value: number, done: boolean) => {
      if (done) setDoneHere(game.id);
      pending.current = { value, done };
      if (done) flush();
      else timer.current ??= window.setTimeout(flush, 600);
    },
    [flush, game.id],
  );
  // Pódio: o que estava guardado vai na hora (é a pontuação final).
  const podium = game.phase === "podio";
  useEffect(() => {
    if (podium) {
      clearTimeout(timer.current);
      flush();
    }
  }, [podium, flush]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  const conquest = useCallback(
    (id: string) => dispatch({ type: "conquest", id }),
    [dispatch],
  );

  // A Queda vale mesmo para quem entrou depois: o jardim se fecha.
  useEffect(() => {
    if (game.kind === "queda" || game.kind === "vestes" || game.kind === "fora")
      dispatch({ type: "fall" });
    if (game.kind === "vestes") dispatch({ type: "relic", id: "vestes" });
  }, [game.kind, dispatch]);

  if (game.kind === "queda" || game.kind === "vestes" || game.kind === "fora") {
    return (
      <AfterFallPhone kind={game.kind} line={line} inventory={inventory} />
    );
  }

  const room = getRoomGame(game.id);
  if (room) {
    return (
      <div className="relative min-h-[24rem] flex-1 overflow-hidden rounded-3xl border border-border">
        <div className="absolute inset-0">
          {/* O som da ação (ex.: as trombetas de Jericó) toca no celular de quem tocou. */}
          <ActionSound.Provider value>
            {/* Ao vivo, a contagem não acaba o jogo: o apresentador decide quando seguir (autor, 09/12/2026). */}
            <ContagemSemFim.Provider value={true}>
              <RoomGamePlay
                key={room.id}
                game={room}
                stopped={podium}
                onProgress={(value, done) => {
                  report(value, done);
                  if (done) dispatch({ type: "relic", id: room.relic.id });
                }}
              />
            </ContagemSemFim.Provider>
          </ActionSound.Provider>
        </div>
      </div>
    );
  }

  // A cruz (Etapa 14): sem esforço e sem pontuação. Quem toca recebe tudo de volta.
  if (game.kind === "cruz") {
    return <CrossPhone received={!!game.mine?.done} onReceive={() => report(1, true)} />;
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="relative min-h-[24rem] flex-1 overflow-hidden rounded-3xl border border-border">
        <div className="absolute inset-0">
          {game.kind === "criacao" && (
            <CreationReveal onProgress={report} onConquest={conquest} />
          )}
          {game.kind === "jardim" && <GardenWalk />}
          {game.kind === "arvore" && (
            <TreeAim onProgress={report} onConquest={conquest} />
          )}
        </div>
        {(game.pontos === "infinito" || game.pontos === "zera") && (
          <PointsBurst kind={game.pontos} done={doneHere === game.id || !!game.mine?.done} />
        )}
      </div>
      {line && game.kind === "jardim" && (
        <p className="text-center font-display text-xl text-parchment">
          {line}
        </p>
      )}
    </div>
  );
}

/**
 * Ideia do autor (Rodada 6). A comunicação do jogo é no celular, na hora:
 * ao terminar a Criação, "Você tem pontos infinitos!"; ao acertar o fruto, o ∞
 * se desfaz em 0, "Você perdeu todos os pontos.", "Você precisa trabalhar para
 * conquistar seus pontos agora." e a meta impossível (a lei). O telão vem depois.
 */
function PointsBurst({ kind, done }: { kind: "infinito" | "zera"; done: boolean }) {
  const fx = useFx();
  const zero = kind === "zera";
  const after = (s: number) => ({ delay: fx.motion ? s : 0, duration: 0.5 });
  useEffect(() => {
    if (done) vibrate(zero ? HAPTIC.no : HAPTIC.light);
  }, [done, zero]);
  return (
    <AnimatePresence>
      {done && (
        <motion.div
          key={kind}
          className="absolute inset-0 z-30 grid place-items-center bg-black/70 p-4 backdrop-blur-[2px]"
          initial={fx.motion ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          aria-live="assertive"
        >
          <div
            className={
              zero
                ? "w-full max-w-xs space-y-3 rounded-3xl border border-white/20 bg-night/95 px-5 py-6 text-center text-white/90"
                : "w-full max-w-xs space-y-3 rounded-3xl border border-gold/70 bg-night/90 px-5 py-6 text-center text-gold-bright shadow-[0_0_40px_rgba(244,210,122,0.5)]"
            }
          >
            {zero ? (
              <>
                <span className="relative mx-auto inline-grid font-display text-7xl leading-none" aria-hidden>
                  <motion.span
                    className="col-start-1 row-start-1 text-gold-bright"
                    initial={{ opacity: 1, scale: 1 }}
                    animate={fx.motion ? { opacity: 0, scale: 1.8, filter: "blur(8px)" } : { opacity: 0 }}
                    transition={{ duration: 1.1, delay: 0.5 }}
                  >
                    ∞
                  </motion.span>
                  <motion.span
                    className="col-start-1 row-start-1 font-sans text-6xl font-semibold tabular-nums text-parchment"
                    initial={fx.motion ? { opacity: 0, scale: 0.6 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={after(1.4)}
                  >
                    0
                  </motion.span>
                </span>
                <motion.p className="font-display text-2xl leading-tight text-parchment" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={after(1.6)}>
                  {PONTOS_TEXTOS.perdeu}
                </motion.p>
                <motion.p className="text-base leading-snug text-sand" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={after(2.6)}>
                  {PONTOS_TEXTOS.trabalhar}
                </motion.p>
                <motion.p className="text-sm font-semibold tabular-nums text-[#ffb98a]" initial={fx.motion ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={after(3.6)}>
                  {PONTOS_TEXTOS.meta}
                </motion.p>
              </>
            ) : (
              <>
                <motion.span
                  className="block font-display text-7xl leading-none"
                  initial={fx.motion ? { scale: 0.4, rotate: -20 } : false}
                  animate={{ scale: [0.4, 1.3, 1], rotate: 0 }}
                  transition={{ duration: 0.9 }}
                  aria-hidden
                >
                  ∞
                </motion.span>
                <p className="font-display text-2xl">{PONTOS_TEXTOS.infinito}</p>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * A cruz (Rodada 6, pedido do autor): o convite e a cruz para tocar. Não há
 * pontuação por desempenho: quem toca recupera todos os pontos e alcança a meta.
 */
function CrossPhone({ received: confirmado, onReceive }: { received: boolean; onReceive: () => void }) {
  const fx = useFx();
  // Autor (08/12/2026): "cliquei várias vezes e só depois de muito tempo que apareceu a mensagem".
  // A resposta é na hora do toque; o ponto vai para o servidor em seguida (e de novo, se não confirmar).
  const [tocou, setTocou] = useState(false);
  const received = confirmado || tocou;
  const enviar = useRef(onReceive);
  useEffect(() => {
    enviar.current = onReceive;
  }, [onReceive]);
  useEffect(() => {
    if (!tocou || confirmado) return;
    const t = setTimeout(() => enviar.current(), 3000);
    return () => clearTimeout(t);
  }, [tocou, confirmado]);
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-5 px-4 text-center" aria-live="polite">
      {!received && <p className="font-display text-3xl leading-tight text-parchment [text-wrap:balance]">{CRUZ.convite}</p>}
      <motion.button
        type="button"
        onClick={() => {
          if (received) return;
          vibrate(HAPTIC.vote);
          setTocou(true);
          onReceive();
        }}
        disabled={received}
        whileTap={fx.motion && !received ? { scale: 0.94 } : undefined}
        animate={!received && fx.motion ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={!received ? { duration: 2.4, repeat: Infinity } : { duration: 0.4 }}
        className="relative grid size-56 place-items-center rounded-full disabled:cursor-default"
        aria-label={received ? "Você recebeu" : CRUZ.acao}
      >
        <span
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(244,210,122,0.45), rgba(244,210,122,0) 70%)", opacity: received ? 1 : 0.6 }}
        />
        <CrossMark className="relative h-44 w-auto" lit={received} />
      </motion.button>
      {!received ? (
        <p className="rounded-full border border-gold/60 bg-gold/15 px-5 py-2 text-base font-semibold text-gold-bright">{CRUZ.acao}</p>
      ) : (
        <motion.div className="space-y-3" initial={fx.motion ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="font-display text-4xl leading-none text-gold-bright">∞</p>
          <p className="font-display text-2xl text-parchment">{PONTOS_TEXTOS.recuperou}</p>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sage">{PONTOS_TEXTOS.metaAlcancada}</p>
          <blockquote className="mx-auto max-w-xs font-display text-lg leading-snug text-parchment/90">“{CRUZ.versiculo.text}”</blockquote>
          <p className="text-xs text-sand">{formatRef(CRUZ.versiculo.ref, "long")} (NAA)</p>
        </motion.div>
      )}
    </section>
  );
}

/** A cruz desenhada (dourada; acende quando a pessoa recebe). */
export function CrossMark({ className, lit = false }: { className?: string; lit?: boolean }) {
  return (
    <svg
      viewBox="0 0 60 90"
      className={className}
      overflow="visible"
      style={{ filter: lit ? "drop-shadow(0 0 14px rgba(255,241,194,0.9))" : "drop-shadow(0 0 8px rgba(216,169,72,0.6))" }}
      aria-hidden
    >
      <defs>
        <linearGradient id="cruz-ouro" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset="0.5" stopColor="#f4d27a" />
          <stop offset="1" stopColor="#a47551" />
        </linearGradient>
      </defs>
      <rect x="25" y="4" width="10" height="82" rx="2" fill="url(#cruz-ouro)" />
      <rect x="8" y="22" width="44" height="10" rx="2" fill="url(#cruz-ouro)" />
    </svg>
  );
}
