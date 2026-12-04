"use client"

import { Pencil } from "lucide-react"
import { useState } from "react"
import { saveCnAtributo } from "@/app/actions/cn"
import { buttonVariants } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { getSlot } from "@/content/reflections"
import { cn } from "@/lib/utils"
import { useCnAtributos } from "./cn-atributos"

/**
 * C&N do slide, direto no painel (pedido do autor, 03/12/2026): o lápis abre os
 * campos, você digita o caráter e/ou a natureza de Deus (com a referência, se
 * quiser) e salva. Vai para a nuvem e aparece no telão em poucos segundos.
 */
export function CnEditor({ sequenceId, slotId, week }: { sequenceId: string; slotId: string; week?: number }) {
  const { map, reload } = useCnAtributos(sequenceId)
  const salvo = map[slotId]
  const doCodigo = getSlot(slotId)?.cn ?? []
  const tem = !!(salvo?.carater || salvo?.natureza || doCodigo.length)
  const [open, setOpen] = useState(false)
  const [carater, setCarater] = useState("")
  const [natureza, setNatureza] = useState("")
  const [status, setStatus] = useState<"" | "salvando" | "salvo" | "erro">("")

  const abrir = (o: boolean) => {
    setOpen(o)
    if (o) {
      setCarater(salvo?.carater ?? doCodigo.find((a) => a.tipo === "carater")?.nome ?? "")
      setNatureza(salvo?.natureza ?? doCodigo.find((a) => a.tipo === "natureza")?.nome ?? "")
      setStatus("")
    }
  }
  const salvar = async () => {
    setStatus("salvando")
    const res = await saveCnAtributo(sequenceId, slotId, { carater, natureza }).catch(() => ({ ok: false }))
    setStatus(res.ok ? "salvo" : "erro")
    if (res.ok) {
      reload()
      setTimeout(() => setOpen(false), 600)
    }
  }
  const resumo = [salvo?.carater && `Caráter: ${salvo.carater}`, salvo?.natureza && `Natureza: ${salvo.natureza}`].filter(Boolean).join(" · ")

  return (
    <div className={cn("mt-2 flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm", tem ? "border-gold/50 bg-gold/10 text-sand" : "border-ember/60 bg-ember/15 text-[#f6c3ad]")}>
      <p className="min-w-0 flex-1">{tem ? resumo || doCodigo.map((a) => a.nome).join(" · ") : `Falta o atributo da semana ${week ?? ""}: toque no lápis e digite.`}</p>
      <Popover open={open} onOpenChange={abrir}>
        <PopoverTrigger className={cn(buttonVariants({ variant: "outline", size: "default" }), "h-9 shrink-0 gap-1.5 px-3")} aria-label="Escrever o caráter e a natureza de Deus desta semana">
          <Pencil aria-hidden /> {tem ? "Editar" : "Escrever"}
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[min(30rem,92vw)] gap-3 border border-gold/40 bg-ink p-4">
          <p className="text-xs uppercase tracking-[0.25em] text-gold">Caráter e Natureza de Deus · semana {week}</p>
          <label className="space-y-1 text-sm text-sand">
            Caráter de Deus
            <input autoFocus value={carater} onChange={(e) => setCarater(e.target.value)} maxLength={60} placeholder="Ex.: Fiel (Js 21:45)" className="h-11 w-full rounded-lg border border-border bg-night/70 px-3 text-base text-parchment placeholder:text-mist/60 focus:border-gold/60" />
          </label>
          <label className="space-y-1 text-sm text-sand">
            Natureza de Deus
            <input value={natureza} onChange={(e) => setNatureza(e.target.value)} maxLength={60} placeholder="Opcional" className="h-11 w-full rounded-lg border border-border bg-night/70 px-3 text-base text-parchment placeholder:text-mist/60 focus:border-gold/60" />
          </label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={salvar} disabled={status === "salvando"} className={cn(buttonVariants({ size: "default" }), "h-10")}>
              {status === "salvando" ? "Salvando…" : "Salvar"}
            </button>
            <p className={cn("text-xs", status === "erro" ? "text-[#f6c3ad]" : "text-mist")} role="status">
              {status === "salvo" ? "Salvo: aparece no telão." : status === "erro" ? "Não consegui salvar (sem nuvem ou sem acesso de apresentador)." : "Aparece no selo do telão, no slide de C&N."}
            </p>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
