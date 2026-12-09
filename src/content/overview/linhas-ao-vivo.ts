import { z } from "zod"
import { ContentBlock } from "../schema"
import { chapters, ref } from "../refs"

/**
 * A frase do slide, na fala do autor, só na apresentação ao vivo (o modo solo continua com a
 * frase do resumo). Chave: o id da cena. Autor, 09/12/2026 (semanas 9 a 11).
 */
export const LINHAS_AO_VIVO: Record<string, ContentBlock> = z.record(z.string(), ContentBlock).parse({
  "item-ministerio-pedro": {
    kind: "parafrase",
    text: "O evangelho se espalha, e o Senhor acrescenta pessoas à igreja, que persevera na doutrina dos apóstolos e nas orações.",
    refs: [ref("Acts", 2, 42), ref("Acts", 2, 47)],
  },
  "item-estevao": { kind: "narracao", text: "Estêvão é apedrejado, e a perseguição começa.", refs: [ref("Acts", 7, 59, 60), ref("Acts", 8, 1)] },
  "item-visao-pedro": {
    kind: "interpretacao",
    text: "Deus já mostrava que queria ir até os gentios: a promessa se expande, não é mais só para os judeus, mas para todos.",
    refs: [ref("Acts", 10, 34, 35), ref("Acts", 10, 44, 45)],
  },
  // O resumo de Paulo num slide só (no título do tema, a frase de abertura dele: "inimigo declarado").
  "item-ministerio-paulo": {
    kind: "narracao",
    text: "Paulo viaja pelo Império Romano pregando o evangelho e dando suporte às igrejas.",
    refs: [chapters("Acts", 13, 21), ref("Acts", 15, 41)],
  },
  // Domiciano junto: a tradição põe o exílio de João no tempo dele.
  "item-patmos": {
    kind: "narracao",
    text: "Sob o domínio do imperador Domiciano, João é exilado e, na ilha de Patmos, recebe a revelação.",
    refs: [ref("Rev", 1, 9, 10)],
  },
})
