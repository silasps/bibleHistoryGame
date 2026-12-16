import type { Metadata } from "next"
import { FALA_DISCIPULADO } from "@/content/discipulado/fala"
import { PainelSoNoNavegador } from "@/features/discipulado/SoNoNavegador"

export const metadata: Metadata = { title: "Discipulado · Painel do pregador", robots: { index: false } }

// A fala vem do servidor (server-only) só para o painel; o telão nunca a recebe.
export default function DiscipuladoPage() {
  return <PainelSoNoNavegador fala={FALA_DISCIPULADO} />
}
