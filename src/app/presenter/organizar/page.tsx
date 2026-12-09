import type { Metadata } from "next"
import { AppHeader } from "@/components/app/AppHeader"
import { allSequenceScenes } from "@/content"
import { gruposOrganizar } from "@/content/overview/organizar"
import { PRESENTATION_MAX_MINUTES } from "@/content/rubric"
import { Organizar } from "@/features/presentation/Organizar"

export const metadata: Metadata = { title: "Organizar a apresentação" }

export default function OrganizarPage() {
  const sequenceId = "visao-geral"
  return (
    <div className="min-h-dvh bg-night">
      <AppHeader />
      <main id="conteudo" className="mx-auto max-w-3xl px-4 pb-20 pt-6 md:px-8">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Modo apresentação</p>
        <h1 className="mt-2 font-display text-4xl text-parchment md:text-5xl">Organizar a apresentação</h1>
        <p className="mt-3 max-w-2xl text-mist">
          A história completa, tema por tema. Marque o que aparece na apresentação. O que ficar desmarcado fica oculto, como ocultar slides no PowerPoint: nada é apagado, e você pode marcar de novo quando tiver mais tempo.
        </p>
        <div className="mt-6">
          <Organizar sequenceId={sequenceId} grupos={gruposOrganizar(allSequenceScenes(sequenceId))} limite={PRESENTATION_MAX_MINUTES} />
        </div>
      </main>
    </div>
  )
}
