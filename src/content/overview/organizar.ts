import type { Scene } from "../schema"
import { getTema, OCULTOS_PADRAO } from "./roteiro"

// "Organizar" (autor, 09/12/2026): a história completa numa lista, como uma planilha, para marcar o
// que aparece na sala. O que ele desmarca fica oculto (como ocultar slides no PowerPoint), nada some.

export interface LinhaOrganizar {
  id: string
  titulo: string
  tipo: string
  segundos: number
  /** Oculta por padrão (os cortes dos ensaios). */
  padraoOculta: boolean
}

export interface GrupoOrganizar {
  id: string
  titulo: string
  semana?: number
  linhas: LinhaOrganizar[]
}

function tipoDa(scene: Scene): string {
  const o = scene.overview
  if (o?.role === "tema") return "Título do tema"
  // Jogo que roda no próprio slide (Jogar agora) ou cena que é só o jogo (Etapa 1, a cruz).
  if (scene.game) return scene.game.startable ? "Slide e jogo" : "Jogo"
  if (o?.role === "versiculo") return "Versículo"
  if (o?.role === "pista") return "Selo"
  if (o?.role === "reflexao") return /-carater-natureza$/.test(o.slotId ?? "") ? "Caráter e Natureza" : "Pausa"
  if (o?.role === "linha") return "Linha do tempo"
  if (o?.role === "abertura") return "Abertura"
  if (o?.role === "conclusao") return "Conclusão"
  if (o?.role === "fechamento") return "Fechamento"
  return "Slide"
}

/** A história completa, agrupada por tema (antes do 1º tema, a abertura; depois da linha final, o fechamento). */
export function gruposOrganizar(scenes: Scene[]): GrupoOrganizar[] {
  const grupos: GrupoOrganizar[] = []
  let atual: GrupoOrganizar = { id: "abertura", titulo: "Abertura", linhas: [] }
  let fechou = false
  for (const s of scenes) {
    const o = s.overview
    if (o?.role === "tema" && o.tema) {
      if (atual.linhas.length) grupos.push(atual)
      atual = { id: o.tema.id, titulo: getTema(o.tema.id)?.title ?? s.title, semana: o.week, linhas: [] }
    } else if (!fechou && o?.role === "linha" && o.linha === "final") {
      if (atual.linhas.length) grupos.push(atual)
      atual = { id: "fechamento", titulo: "Fechamento", linhas: [] }
      fechou = true
    }
    atual.linhas.push({
      id: s.id,
      titulo: o?.role === "tema" ? `${s.title} (título)` : s.title,
      tipo: tipoDa(s),
      segundos: s.estimatedSeconds,
      padraoOculta: OCULTOS_PADRAO.has(s.id),
    })
  }
  if (atual.linhas.length) grupos.push(atual)
  return grupos
}
