// Navegação da apresentação "Discipulado" (lógica pura, sem React).
// A posição é o slide (id) e o passo dentro dele: 0 = o slide acabou de
// aparecer; cada "Próxima" revela o passo seguinte e, no fim, vai ao próximo
// slide visível. Os slides ocultos são pulados.

export interface SlideNav {
  id: string
  passos: unknown[]
  segundos: number
}

export interface PosDiscipulado {
  id: string
  p: number
}

export function visiveis<T extends SlideNav>(slides: T[], ocultos: ReadonlySet<string>): T[] {
  return slides.filter((s) => !ocultos.has(s.id))
}

/** Corrige uma posição salva (slide que sumiu, passo além do fim). */
export function posValida(slides: SlideNav[], ocultos: ReadonlySet<string>, pos: PosDiscipulado | null): PosDiscipulado | null {
  const lista = visiveis(slides, ocultos)
  if (!lista.length) return null
  const slide = pos ? lista.find((s) => s.id === pos.id) : undefined
  if (!slide || !pos) return { id: lista[0].id, p: 0 }
  return { id: slide.id, p: Math.max(0, Math.min(pos.p, slide.passos.length)) }
}

export function proxima(slides: SlideNav[], ocultos: ReadonlySet<string>, pos: PosDiscipulado): PosDiscipulado | null {
  const lista = visiveis(slides, ocultos)
  const k = lista.findIndex((s) => s.id === pos.id)
  if (k < 0) return lista[0] ? { id: lista[0].id, p: 0 } : null
  if (pos.p < lista[k].passos.length) return { id: pos.id, p: pos.p + 1 }
  const seguinte = lista[k + 1]
  return seguinte ? { id: seguinte.id, p: 0 } : null
}

/** Voltar desfaz o último passo; no começo de um slide, volta ao anterior já completo. */
export function anterior(slides: SlideNav[], ocultos: ReadonlySet<string>, pos: PosDiscipulado): PosDiscipulado | null {
  const lista = visiveis(slides, ocultos)
  const k = lista.findIndex((s) => s.id === pos.id)
  if (k < 0) return lista[0] ? { id: lista[0].id, p: 0 } : null
  if (pos.p > 0) return { id: pos.id, p: pos.p - 1 }
  const antes = lista[k - 1]
  return antes ? { id: antes.id, p: antes.passos.length } : null
}

export function tempoTotal(slides: SlideNav[], ocultos: ReadonlySet<string>): number {
  return visiveis(slides, ocultos).reduce((t, s) => t + s.segundos, 0)
}

/** Tempo previsto até o começo do slide (para comparar com o relógio). */
export function tempoAte(slides: SlideNav[], ocultos: ReadonlySet<string>, id: string): number {
  let t = 0
  for (const s of visiveis(slides, ocultos)) {
    if (s.id === id) break
    t += s.segundos
  }
  return t
}

export function formatMin(segundos: number): string {
  const sinal = segundos < 0 ? "−" : ""
  const abs = Math.abs(Math.round(segundos))
  return `${sinal}${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, "0")}`
}
