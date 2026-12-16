"use client"

import dynamic from "next/dynamic"

// Painel e telão leem o que ficou salvo neste navegador (posição, slides
// marcados, relógio): sem render no servidor, para não haver diferença na hidratação.
export const PainelSoNoNavegador = dynamic(() => import("./Painel").then((m) => m.PainelDiscipulado), { ssr: false })
export const TelaoSoNoNavegador = dynamic(() => import("./Telao").then((m) => m.TelaoDiscipulado), { ssr: false })
