import type { Metadata } from "next"
import { TelaoSoNoNavegador } from "@/features/discipulado/SoNoNavegador"

export const metadata: Metadata = { title: "Discipulado · Telão", robots: { index: false } }

export default function TelaoDiscipuladoPage() {
  return <TelaoSoNoNavegador />
}
