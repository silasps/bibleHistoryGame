import { z } from "zod"
import { BibleRef } from "../schema"
import { ref } from "../refs"

// ÊNFASES para jovens (Rodada 6, pedido do autor em 02–03/12/2026).
// Tema: "Como vai ser o meu futuro?". Conceito do autor, a partir de Abraão:
// quanto mais confiável é quem te dá a direção, menos instruções você precisa.
//
// Cada ênfase fica no slide da história que já existe (nenhum ponto sai) e
// ganha mais tempo. Os passos são RASCUNHOS (paráfrase curta da NAA, conferida
// no bible.com em 03/12/2026) para a revisão do autor: ele aprova ou muda.
// A idade só aparece quando a Bíblia diz.

export const TEMA_ENFASE = "Como vai ser o meu futuro?"

const Passo = z.object({
  /** Rótulo curto do passo no telão ("A direção", "O que não sabia", "A resposta"…). */
  rotulo: z.string().min(1).max(20),
  text: z.string().min(1).max(110),
  refs: z.array(BibleRef).min(1),
  kind: z.enum(["parafrase", "narracao", "interpretacao"]),
  fonte: z.string().min(1),
})
export type PassoEnfase = z.infer<typeof Passo>

const Enfase = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** Slide do item onde a ênfase entra… */
    itemId: z.string().optional(),
    /** …ou momento com slide próprio (os momentos novos de Jesus). */
    beatId: z.string().optional(),
    nivel: z.enum(["forte", "curta"]),
    /** Semana do Manual de onde vem a ênfase. */
    semana: z.number().int().min(1).max(11),
    /** Só quando a Bíblia diz a idade ("17 anos", "o mais moço"). */
    idade: z.object({ texto: z.string().max(24), ref: BibleRef }).optional(),
    /** Exemplo ruim: o último passo é "O que escolheu". */
    contraexemplo: z.boolean().default(false),
    /** Passos revelados com "Aprofundar". Nos momentos, o texto já é o do momento. */
    passos: z.array(Passo).max(3).default([]),
    status: z.enum(["rascunho", "aprovado"]).default("rascunho"),
  })
  .refine((e) => !e.itemId !== !e.beatId, { message: "ênfase precisa de um item OU de um momento" })
export type Enfase = z.infer<typeof Enfase>

/** Segundos de cada nível (a soma do roteiro precisa ficar abaixo de 45 min). */
// A revelação pessoal foi para junto do C&N (autor, 03/12/2026); as curtas ficam com 20 s.
export const ENFASE_SECONDS: Record<Enfase["nivel"], number> = { forte: 45, curta: 20 }

const ESCOLHA = "Sua escolha de ênfase (03/12/2026)"
const RESUMO = (w: number) => `Seu resumo (semana ${w})`
const p = (rotulo: string, text: string, refs: ReturnType<typeof ref>[], fonte: string, kind: PassoEnfase["kind"] = "parafrase") => ({ rotulo, text, refs, fonte, kind })

const ENFASES_INPUT: z.input<typeof Enfase>[] = [
  // Semana 1 · Abraão: o conceito do autor (sai sem saber para onde; entrega Isaque sem perguntar por quê).
  {
    id: "abraao-sai", itemId: "abraao", nivel: "forte", semana: 1,
    passos: [
      p("A direção", "Deus diz a Abrão: saia da sua terra e vá para a terra que eu lhe mostrarei.", [ref("Gen", 12, 1)], RESUMO(2)),
      p("O que não sabia", "Para onde ia: ele obedeceu e partiu sem saber para onde ia.", [ref("Heb", 11, 8)], ESCOLHA),
      p("A resposta", "Partiu, pois, Abrão, como o Senhor lhe havia ordenado.", [ref("Gen", 12, 4)], ESCOLHA),
    ],
  },
  {
    id: "isaque", itemId: "sacrificio-isaque", nivel: "forte", semana: 1,
    passos: [
      p("A direção", "Deus pede a Abraão o filho da promessa, Isaque.", [ref("Gen", 22, 2)], RESUMO(2), "narracao"),
      p("O que não sabia", "Isaque pergunta pelo cordeiro, e Abraão responde: Deus proverá para si o cordeiro.", [ref("Gen", 22, 7, 8)], ESCOLHA),
      p("A resposta", "Abraão obedece, e Deus providencia o cordeiro na hora exata: o Senhor proverá.", [ref("Gen", 22, 13, 14)], RESUMO(2)),
    ],
  },
  {
    id: "jose", itemId: "migracao-egito", nivel: "forte", semana: 1,
    idade: { texto: "17 anos", ref: ref("Gen", 37, 2) },
    passos: [
      p("A direção", "Aos dezessete anos, José recebe sonhos de Deus e os conta à família.", [ref("Gen", 37, 2, 9)], ESCOLHA, "narracao"),
      p("O que não sabia", "Que seria vendido pelos irmãos e passaria pela prisão antes de governar.", [ref("Gen", 37, 28), ref("Gen", 39, 20), ref("Gen", 41, 41)], RESUMO(2), "narracao"),
      p("A resposta", "O Senhor estava com José, e ele serviu fielmente; Deus tornou o mal em bem.", [ref("Gen", 39, 2), ref("Gen", 50, 20)], RESUMO(2)),
    ],
  },
  // Semana 2 · Josué, "o moço" que não se afastava da tenda.
  {
    id: "josue-jovem", itemId: "uncao-josue", nivel: "curta", semana: 2,
    idade: { texto: "o moço Josué", ref: ref("Exod", 33, 11) },
    passos: [
      p("A direção", "Moisés diz a Josué diante do povo: seja forte e corajoso.", [ref("Deut", 31, 7)], ESCOLHA),
      p("A promessa", "O Senhor é quem irá à sua frente; ele não o deixará, nem o abandonará.", [ref("Deut", 31, 8)], ESCOLHA),
      p("A resposta", "Josué, que servia Moisés de perto, assume a liderança do povo.", [ref("Josh", 1, 1, 2)], ESCOLHA, "narracao"),
    ],
  },
  // Semana 3 · Rute, Samuel e Davi.
  {
    id: "rute", itemId: "rute-boaz", nivel: "curta", semana: 3,
    passos: [
      p("A direção", "Noemi volta para Belém e pede que as noras fiquem na terra delas.", [ref("Ruth", 1, 8)], RESUMO(3), "narracao"),
      p("O que não sabia", "O que encontraria: viúva e estrangeira, numa terra que não conhecia.", [ref("Ruth", 1, 16, 22)], ESCOLHA, "narracao"),
      p("A resposta", "Rute diz: aonde quer que você for, irei eu.", [ref("Ruth", 1, 16)], ESCOLHA),
    ],
  },
  {
    id: "samuel", itemId: "samuel", nivel: "curta", semana: 3,
    idade: { texto: "o menino Samuel", ref: ref("1Sam", 3, 1) },
    passos: [
      p("A direção", "O Senhor chama o menino Samuel durante a noite.", [ref("1Sam", 3, 4, 10)], RESUMO(3), "narracao"),
      p("O que não sabia", "Samuel ainda não conhecia o Senhor nem tinha ouvido a sua palavra.", [ref("1Sam", 3, 7)], ESCOLHA),
      p("A resposta", "Fala, porque o teu servo ouve.", [ref("1Sam", 3, 10)], ESCOLHA),
    ],
  },
  {
    id: "davi", itemId: "davi-ungido", nivel: "forte", semana: 3,
    idade: { texto: "o mais moço", ref: ref("1Sam", 16, 11) },
    passos: [
      p("A direção", "Deus escolhe o mais moço, que estava apascentando as ovelhas.", [ref("1Sam", 16, 11, 13)], RESUMO(3), "narracao"),
      p("O que não sabia", "Que enfrentaria um gigante; o rei disse: você não poderá ir contra esse filisteu.", [ref("1Sam", 17, 33)], ESCOLHA),
      p("A resposta", "Davi enfrenta Golias em nome do Senhor dos Exércitos.", [ref("1Sam", 17, 45)], ESCOLHA),
    ],
  },
  // Semana 4 · Salomão jovem e Roboão (exemplo ruim: não ouviu bons conselhos).
  {
    id: "salomao-jovem", itemId: "salomao", nivel: "curta", semana: 4,
    passos: [
      p("A direção", "Deus aparece a Salomão e diz: peça o que você quiser.", [ref("1Kgs", 3, 5)], RESUMO(4)),
      p("O que não sabia", "Como reinar: eu não passo de uma criança, não sei como devo agir.", [ref("1Kgs", 3, 7)], RESUMO(4)),
      p("A resposta", "Salomão pede um coração compreensivo para governar o povo.", [ref("1Kgs", 3, 9)], RESUMO(4)),
    ],
  },
  {
    id: "roboao", itemId: "roboao", nivel: "curta", semana: 4, contraexemplo: true,
    passos: [
      p("O conselho", "Os anciãos aconselham Roboão a servir o povo e a falar com bondade.", [ref("1Kgs", 12, 7)], RESUMO(4)),
      p("O que escolheu", "Roboão despreza o conselho dos anciãos e ouve os jovens que cresceram com ele.", [ref("1Kgs", 12, 8)], ESCOLHA),
      p("O resultado", "Responde com dureza ao povo, e o reino se divide.", [ref("1Kgs", 12, 13, 16)], RESUMO(4), "narracao"),
    ],
  },
  // Semana 6 · Josias, Jeremias e Daniel.
  {
    id: "josias", itemId: "josias", nivel: "curta", semana: 6,
    idade: { texto: "rei aos 8 anos", ref: ref("2Chr", 34, 1) },
    passos: [
      p("A busca", "Sendo ainda moço, Josias começou a buscar o Deus de Davi, seu pai.", [ref("2Chr", 34, 3)], ESCOLHA),
      p("O que encontrou", "No templo, encontram o livro da Lei do Senhor.", [ref("2Kgs", 22, 8)], RESUMO(6), "narracao"),
      p("A resposta", "Josias renova a aliança diante do Senhor, com todo o povo.", [ref("2Kgs", 23, 3)], RESUMO(6), "narracao"),
    ],
  },
  {
    id: "jeremias", itemId: "jeremias", nivel: "curta", semana: 6,
    passos: [
      p("O medo", "Ah! Senhor Deus! Eis que não sei falar, porque não passo de uma criança.", [ref("Jer", 1, 6)], ESCOLHA),
      p("A direção", "Não tenha medo de ninguém, porque eu estou com você para livrá-lo.", [ref("Jer", 1, 8)], ESCOLHA),
      p("A promessa", "Ao povo no exílio: pensamentos de paz, para dar um futuro e uma esperança.", [ref("Jer", 29, 11)], "Aula de Jeremias (semana 6) · Jr 29"),
    ],
  },
  {
    id: "daniel", itemId: "daniel", nivel: "forte", semana: 6,
    idade: { texto: "jovens", ref: ref("Dan", 1, 4) },
    passos: [
      p("Onde estavam", "Jovens levados para a Babilônia para servir no palácio do rei.", [ref("Dan", 1, 3, 4)], RESUMO(6), "narracao"),
      p("A resposta", "Daniel resolveu não se contaminar com as finas iguarias do rei.", [ref("Dan", 1, 8)], RESUMO(6)),
      p("E se não…", "Os amigos, diante da fornalha: mesmo que ele não nos livre, não vamos adorar a imagem.", [ref("Dan", 3, 17, 18)], RESUMO(6)),
    ],
  },
  // Semana 7 · Ester ganha slide próprio.
  {
    id: "ester", itemId: "ester", nivel: "curta", semana: 7,
    passos: [
      p("Onde estava", "Órfã, criada por Mordecai, Ester chega a rainha no palácio do rei.", [ref("Esth", 2, 7, 17)], RESUMO(7), "narracao"),
      p("O que não sabia", "Mordecai pergunta: quem sabe se não foi para um momento como este?", [ref("Esth", 4, 14)], RESUMO(7)),
      p("A resposta", "Pede que o povo jejue por ela e vai até o rei.", [ref("Esth", 4, 16), ref("Esth", 5, 1)], RESUMO(7), "narracao"),
    ],
  },
  // Semana 8 · Maria, Jesus aos 12, os discípulos e três momentos do ministério.
  {
    id: "maria", itemId: "nascimento-jesus", nivel: "curta", semana: 8,
    passos: [
      p("A direção", "O anjo anuncia a Maria que ela terá um filho.", [ref("Luke", 1, 31)], RESUMO(8), "narracao"),
      p("O que não sabia", "Como isso aconteceria; Maria pergunta: como será isto?", [ref("Luke", 1, 34)], ESCOLHA),
      p("A resposta", "Aqui está a serva do Senhor; que aconteça comigo conforme a sua palavra.", [ref("Luke", 1, 38)], ESCOLHA),
    ],
  },
  {
    id: "jesus-12", itemId: "jesus", nivel: "curta", semana: 8,
    idade: { texto: "12 anos", ref: ref("Luke", 2, 42) },
    passos: [
      p("Onde estava", "Aos doze anos, Jesus vai com a família a Jerusalém para a festa.", [ref("Luke", 2, 42)], ESCOLHA, "narracao"),
      p("O que fazia", "Fica no templo, ouvindo os mestres e fazendo perguntas.", [ref("Luke", 2, 46)], ESCOLHA, "narracao"),
      p("A resposta", "Não sabiam que eu tinha de estar na casa de meu Pai?", [ref("Luke", 2, 49)], ESCOLHA),
    ],
  },
  {
    id: "discipulos", itemId: "ministerio-jesus", nivel: "forte", semana: 8,
    passos: [
      p("Onde estavam", "Pescadores, lançando as redes no mar da Galileia.", [ref("Matt", 4, 18)], RESUMO(8), "narracao"),
      p("A direção", "Venham comigo, e eu os farei pescadores de gente.", [ref("Matt", 4, 19)], RESUMO(8)),
      p("A resposta", "Então eles deixaram imediatamente as redes e o seguiram.", [ref("Matt", 4, 20)], RESUMO(8)),
    ],
  },
  { id: "nao-se-preocupem", beatId: "nao-se-preocupem", nivel: "curta", semana: 8 },
  { id: "cinco-paes", beatId: "cinco-paes", nivel: "curta", semana: 8 },
  { id: "jovem-rico", beatId: "jovem-rico", nivel: "curta", semana: 8, contraexemplo: true },
  // Semana 10 · Timóteo: o resumo diz que Paulo escolheu "um jovem chamado Timóteo" (06/12/2026).
  {
    id: "timoteo", itemId: "timoteo", nivel: "curta", semana: 10,
    passos: [
      p("O que Paulo escreve", "Ninguém o despreze por você ser jovem.", [ref("1Tim", 4, 12)], ESCOLHA),
      p("A direção", "Pelo contrário, seja um exemplo para os fiéis.", [ref("1Tim", 4, 12)], ESCOLHA),
    ],
  },
]

export const ENFASES: Enfase[] = z.array(Enfase).parse(ENFASES_INPUT)

export function enfaseDoItem(itemId: string): Enfase | undefined {
  return ENFASES.find((e) => e.itemId === itemId)
}

export function enfaseDoMomento(beatId: string): Enfase | undefined {
  return ENFASES.find((e) => e.beatId === beatId)
}

export function getEnfase(id: string): Enfase | undefined {
  return ENFASES.find((e) => e.id === id)
}

export const enfaseSeconds = (e: Enfase) => ENFASE_SECONDS[e.nivel]
