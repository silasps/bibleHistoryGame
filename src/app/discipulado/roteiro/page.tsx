import type { Metadata } from "next"
import { FALA_DISCIPULADO } from "@/content/discipulado/fala"
import { ROTEIRO, ROTULOS } from "@/content/discipulado/roteiro"
import { formatMin, tempoTotal } from "@/domain/discipulado"

export const metadata: Metadata = { title: "Discipulado · Roteiro completo", robots: { index: false } }

const MARCA = { autor: "sua fala", int: "interpretação", sugestao: "sugestão", confira: "confira" } as const

// O sermão inteiro numa página, para revisar ou imprimir (um papel de reserva no púlpito).
export default function RoteiroDiscipuladoPage() {
  const extras = new Set(ROTEIRO.filter((s) => s.extra).map((s) => s.id))
  return (
    <main className="min-h-dvh bg-[#fbf8f2] px-5 py-8 text-[#111a2e] print:p-0">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5806]">Discipulado · roteiro completo · rascunho</p>
        <h1 className="mt-1 font-display text-4xl font-semibold">De volta às bases</h1>
        <p className="mt-1 text-sm text-[#485165]">
          {ROTEIRO.length} slides · previsto {formatMin(tempoTotal(ROTEIRO, extras))} sem os extras, {formatMin(tempoTotal(ROTEIRO, new Set()))} com todos. Versículos: NAA.
        </p>
        <ol className="mt-8 space-y-8">
          {ROTEIRO.map((s, k) => (
            <li key={s.id} className="break-inside-avoid border-t border-[#d9ccb4] pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5806]">
                {k + 1}. {s.parte} · {formatMin(s.segundos)}
                {s.extra ? " · extra (oculto por padrão)" : ""}
              </p>
              <h2 className="font-display text-2xl font-semibold">
                {s.titulo}
                {s.sub && <span className="ml-2 text-base font-normal text-[#485165]">{s.sub}</span>}
              </h2>
              <ol className="mt-2 space-y-2">
                {(FALA_DISCIPULADO[s.id] ?? []).map((notas, p) => {
                  const passo = p > 0 ? s.passos[p - 1] : undefined
                  return (
                    <li key={p} className="text-sm">
                      {passo && (
                        <p className="mt-2 rounded-md bg-[#efe6d4] px-3 py-1.5">
                          <span className="font-semibold">Clique {p} · telão: </span>
                          {"v" in passo ? (
                            <>
                              {passo.rotulo && <span className="text-[#8a5806]">{ROTULOS[passo.rotulo]} · </span>}
                              <strong>{passo.v.ref}</strong> “{passo.v.texto}”
                            </>
                          ) : "frase" in passo ? (
                            passo.frase
                          ) : (
                            passo.itens.map((i) => i.rotulo).join(" → ")
                          )}
                        </p>
                      )}
                      <ul className="mt-1 list-disc space-y-0.5 pl-5">
                        {notas.map((n, j) => (
                          <li key={j}>
                            {n.tipo === "confira" ? <em>Confira: {n.t}</em> : n.t}
                            {n.ref && <span className="ml-1 text-[#8a5806]">({n.ref})</span>}
                            {n.tipo && n.tipo !== "confira" && <span className="ml-1 text-xs uppercase tracking-wider text-[#485165]">[{MARCA[n.tipo]}]</span>}
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ol>
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}
