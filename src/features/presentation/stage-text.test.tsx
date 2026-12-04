import { render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { getEvidence, sequences } from "@/content"
import type { HostRoomApi } from "@/data/ports"
import { toProjectorView } from "@/domain/projection"
import { everyState, secretTexts } from "@/test/session-states"
import { PresenterConsole } from "./PresenterConsole"
import { ProjectorStage } from "./ProjectorStage"

vi.mock("@/app/actions/live", () => ({}))

const FORBIDDEN = /\bPRD\b|plano redentivo/i

describe("texto renderizado nas superfícies de palco", () => {
  for (const seq of sequences) {
    // Decisão do autor (03/12/2026): o PRD pode aparecer no telão, buscado do servidor só quando o selo da pista abre
    // (nunca na view nem no primeiro desenho). No painel, o texto do PRD só aparece quando ele toca em "Mostrar".
    it(`telão e painel não desenham o texto do PRD nem conteúdo server-only — ${seq.id}`, () => {
      let checked = 0
      // Sequências longas: estados essenciais (cena, enquete, liberação), sem momentos/pausa.
      for (const { state, scenes } of everyState(seq.id, seq.sceneIds.length > 40)) {
        const projector = render(<ProjectorStage view={toProjectorView(state, { scenes }, getEvidence)} joinUrl="http://x/join/TESTE1" />)
        const room: HostRoomApi = { mode: "demo", state, link: "conectado", command: async () => undefined }
        const presenter = render(<PresenterConsole room={room} code="TESTE1" joinUrl="http://x" projectorUrl="/projector/TESTE1" />)
        expect(projector.container.textContent ?? "").not.toMatch(FORBIDDEN)
        for (const text of [projector.container.textContent ?? "", presenter.container.textContent ?? ""]) {
          for (const secret of secretTexts) expect(text).not.toContain(secret)
        }
        projector.unmount()
        presenter.unmount()
        checked++
      }
      expect(checked).toBeGreaterThan(20)
    }, 240_000)
  }
})
