import { etapas, getEtapa } from "../etapas"
import type { Scene } from "../schema"
import { excerpts, excerptsForItem } from "."
import { aprofundarDe } from "./aprofundar"
import { getTema } from "./roteiro"

/**
 * Tópicos para falar: pontos do resumo do autor, por slide, SÓ no painel do
 * apresentador (nunca vão ao telão nem ao celular). Cada ponto é condensado das
 * palavras dele e aponta o trecho de origem (`de`). A chave é o id do item da
 * linha do tempo ou o id da abertura da etapa (`etapa-14`).
 *
 * Slides sem tópicos aqui usam as frases de palco do resumo daquele item
 * (as mesmas que aparecem no telão e no "Aprofundar").
 */
export type Topico = { text: string; de: string }

export const TOPICOS: Record<string, Topico[]> = {
  // ── Semana 8 · Jesus (Etapa 14) ──────────────────────────────────────────
  "etapa-14": [{ de: "r08-chegou", text: "Ele chegou: o anunciado desde o início, conhecido antes da fundação do mundo (1Pe 1:20)" }],
  augusto: [
    { de: "r08-plenitude", text: "Todo o cenário estava perfeitamente preparado para a chegada dele" },
    { de: "r08-plenitude", text: "A plenitude dos tempos: não havia momento mais propício na história (Profa. Ingrid)" },
  ],
  "nascimento-jesus": [
    { de: "r08-ministerio", text: "Anunciado a Maria e José (Lc 1:31–33)" },
    { de: "r08-reino", text: "Os Evangelhos mostram que um reino está chegando" },
    { de: "r08-reino", text: "Aos pastores: boas-novas de grande alegria para todo o povo; nasceu o Salvador, Cristo, o Senhor (Lc 2:10–11)" },
    { de: "r08-boas-novas", text: "“Boas-novas” era o anúncio de quando um rei vencia a guerra" },
    { de: "r08-boas-novas", text: "Este Rei veio para salvar; não tomou o trono, foi ungido (Cristo)" },
    { de: "r08-boas-novas", text: "Para os súditos do Reino, ele é Senhor (Kyrios): domínio total sobre a vida" },
    { de: "r08-ministerio", text: "Apresentado no templo (Lc 2:23)" },
  ],
  jesus: [
    { de: "r08-por-que", text: "Por que ele precisava vir? O maior problema ainda não tinha sido resolvido" },
    { de: "r08-por-que", text: "Depois do exílio, a idolatria acabou, mas o pecado continuava, na carne" },
    { de: "r08-por-que", text: "O salário do pecado é a morte: a morte de alguém perfeito precisava acontecer (Rm 6:23)" },
    { de: "r08-cristo", text: "Jesus é o Cristo, o Filho de Deus: sua vida e morte mudaram para sempre o curso da vida humana (Profa. Ingrid)" },
    { de: "r08-mateus", text: "Mateus, para o povo judeu: o Messias e Rei de Israel, que salva o seu povo dos pecados (Mt 1:21; 15:24)" },
    { de: "r08-marcos", text: "Marcos, para cristãos gentios em Roma, perseguidos: o Messias com autoridade e papel de servo (Mc 10:45)" },
    { de: "r08-lucas", text: "Lucas, um gentio, escreve a Teófilo (Lc 1:3): o Salvador compassivo que alcança os marginalizados" },
    { de: "r08-lucas", text: "Os pastores, a viúva (Lc 7:11–15) e a mulher pecadora que o ungiu com perfume (Lc 7:36–38)" },
  ],
  pilatos: [{ de: "r08-cruz", text: "A mensagem incomodou tanto os mestres da Lei que eles mandaram crucificar Jesus" }],
  "ministerio-jesus": [
    { de: "r08-ministerio", text: "Batizado (Mt 3:16), tentado (Mt 4:1), chama os primeiros discípulos (Mt 4:18–22)" },
    { de: "r08-ministerio", text: "Inicia o ministério com o primeiro sinal (Jo 2:9)" },
    { de: "r08-ministerio", text: "Ensina sobre o seu Reino (Mt 5–7)" },
    { de: "r08-ministerio", text: "Autoridade sobre a criação, as enfermidades e os demônios (Mt 8)" },
    { de: "r08-ministerio", text: "Os princípios do Reino chocam os estudiosos da Lei; os marginalizados os recebem de bom grado" },
  ],
  "morte-ressurreicao": [
    { de: "r08-cruz", text: "A mensagem incomodou os mestres da Lei, e eles mandaram crucificar Jesus" },
    { de: "r08-cruz", text: "O sacrifício necessário para que toda dívida fosse anulada de uma vez por todas" },
    { de: "r08-cruz", text: "Os discípulos ficam na dúvida: ele prometeu tudo aquilo… e agora?" },
    { de: "r08-ressurreicao", text: "O anjo às mulheres: “Não tenham medo! Ele não está aqui; ressuscitou, como tinha dito” (Mt 28:5–6)" },
    { de: "r08-ressurreicao", text: "Tenham calma: tudo o que foi anunciado e prometido está se realizando" },
  ],
  ascensao: [
    { de: "r08-fe", text: "Jesus chegou e apresentou um Reino eterno, que muda todas as expectativas" },
    { de: "r08-fe", text: "Ele chama a uma vida de fé, crendo no novo templo e no Reino, para tomar posse dele" },
  ],
  // ── Semana 9 · Igreja (Etapa 15) ─────────────────────────────────────────
  "etapa-15": [
    { de: "r09-ordenanca", text: "Os evangelhos terminam com a ordenança: vão e façam discípulos de todas as nações (Mt 28:19; Mc 16:15)" },
    { de: "r09-ordenanca", text: "Sobre o Cristo, Jesus edificaria a sua Igreja: a primeira vez que a palavra aparece no cânon (Mt 16:16–18)" },
    { de: "r09-ordenanca", text: "“Permaneçam na cidade até que sejam revestidos do poder que vem do alto” (Lc 24:49)" },
  ],
  pentecostes: [
    { de: "r09-espera", text: "Os discípulos obedeceram e continuaram em Jerusalém, aguardando o poder que viria do alto" },
    { de: "r09-pentecostes", text: "Em Atos 2 a promessa se cumpre: o Espírito enche a casa onde os 120 estavam sentados (At 2:4)" },
    { de: "r09-pentecostes", text: "Estavam sentados: não foi ação humana que fez o Espírito descer, foi obedecer a Jesus" },
  ],
  "ministerio-pedro": [
    { de: "r09-igreja-cresce", text: "O evangelho se espalha, a igreja se forma e o Senhor acrescenta pessoas" },
    { de: "r09-igreja-cresce", text: "Perseveravam na doutrina dos apóstolos, na comunhão, no partir do pão e nas orações (At 2:42–47)" },
  ],
  "conversao-paulo": [
    { de: "r09-perseguidor", text: "Com o crescimento surgem perseguidores, e destaca-se Paulo" },
    { de: "r09-perseguidor", text: "Um encontro com Jesus: de perseguidor a anunciador do evangelho (At 9:1–9)" },
    { de: "r09-perseguidor", text: "Paulo conta o seu testemunho nas sinagogas, e os seguidores têm medo pela fama dele" },
  ],
  "visao-pedro": [
    { de: "r09-visao-pedro", text: "Pedro, pregador para os judeus, vê animais impuros: não chame de impuro o que Deus purificou (At 10:15)" },
    { de: "r09-visao-pedro", text: "Cornélio, seus parentes e amigos, gentios, recebem o Espírito Santo (At 10:44)" },
  ],
  "primeira-viagem": [
    { de: "r09-gentios", text: "Paulo usa toda a narrativa bíblica para dizer que o Reino agora se expande aos gentios (At 13:46–47)" },
  ],
  concilio: [
    { de: "r09-discipulado", text: "Depois da pregação, o discipulado: como Jesus tinha predito que aconteceria" },
    { de: "r09-discipulado", text: "Dois grupos: judeus que deixam os rituais e gentios que deixam as práticas pagãs" },
    { de: "r09-discipulado", text: "A resposta: Pedro, Tiago, Judas e o escritor de Hebreus ensinam o verdadeiro evangelho" },
    { de: "r09-hebreus", text: "Hebreus: Cristo acima dos anjos, de Moisés e da Lei (Hb 1:5; 3:3; 7:22)" },
    { de: "r09-tiago", text: "Tiago: paciência na injustiça; a amizade do mundo é inimizade com Deus; fé com obras (Tg 4:4; 2:17)" },
    { de: "r09-1pedro", text: "1 Pedro: perseguidos por serem cristãos, sigam o exemplo de Cristo (1Pe 4:16; 2:21–25)" },
    { de: "r09-pedro-judas", text: "2 Pedro e Judas: contra os falsos mestres, o senhorio de Jesus e a fé entregue (2Pe 1:16–21; Jd 3)" },
  ],
  // ── Semana 10 · Paulo (Etapa 16) ─────────────────────────────────────────
  // Rm 5:10 (r10-romanos) fica fora: é o versículo do plano, e a explicação dele é o PRD, oculto no painel.
  "etapa-16": [
    { de: "r10-inimigo", text: "Paulo era inimigo declarado e perseguidor dos seguidores de Jesus" },
    { de: "r10-inimigo", text: "Conheceu pessoalmente Jesus como o rei ressurreto e se tornou um defensor fervoroso dele" },
  ],
  "segunda-viagem": [
    { de: "r10-viagens", text: "Diversas viagens missionárias, registradas no livro de Atos" },
    { de: "r10-viagens", text: "Elas o levaram por toda a Ásia Menor, Grécia e, finalmente, a Roma" },
    { de: "r10-viagens", text: "Estabeleceu igrejas, pregou a judeus e a gentios e escreveu cartas a várias congregações" },
  ],
  timoteo: [
    { de: "r10-timoteo", text: "Na caminhada, Paulo escolhe um jovem chamado Timóteo para acompanhá-lo" },
    { de: "r10-timoteo", text: "Provavelmente se converteu na primeira viagem: “meu verdadeiro filho na fé” (1Tm 1:2)" },
  ],
  "terceira-viagem": [
    { de: "r10-epistolas", text: "As epístolas abordam questões práticas da igreja e a vida cristã" },
    { de: "r10-epistolas", text: "Os escritos de Paulo são fundamentais para a doutrina cristã" },
    { de: "r10-epistolas", text: "A salvação pela graça mediante a fé em Jesus Cristo (Ef 2:8–9)" },
    { de: "r10-epistolas", text: "A universalidade do evangelho (Rm 1:16)" },
    { de: "r10-epistolas", text: "A unidade dos crentes no corpo de Cristo (1Co 12:12–13)" },
  ],
  "prisao-roma": [
    { de: "r10-prisao", text: "Paulo foi preso diversas vezes por sua fé" },
    { de: "r10-prisao", text: "Em Roma, escreveu as Epístolas da Prisão: Efésios, Filipenses, Colossenses e Filemom" },
  ],
  "martirio-paulo-pedro": [
    { de: "r10-martirio", text: "A tradição afirma: Paulo martirizado em Roma, sob o imperador Nero" },
    { de: "r10-martirio", text: "Provavelmente por decapitação, como era de praxe para um cidadão romano" },
  ],
}

const MAX = 10

const stageLines = (list: { stageLine?: string; pendingFact?: string }[]) =>
  list.filter((e) => e.stageLine && !e.pendingFact).map((e) => e.stageLine!)

/** Os tópicos do slide atual: os escritos aqui ou, sem eles, as frases de palco do resumo. */
export function topicosDaCena(scene: Scene): { linhas: string[]; proprios: boolean } {
  const o = scene.overview
  if (!o) return { linhas: [], proprios: false }
  let proprios = false
  let linhas: string[] = []
  // Rodada 7: o primeiro tema de cada semana usa os tópicos da abertura da etapa que ele abre.
  const temaIntro = o.role === "tema" && o.tema ? getTema(o.tema.id)?.intro : undefined
  const etapaDoTema = temaIntro ? etapas.find((e) => e.intros.includes(temaIntro)) : undefined
  const aberturaId = o.role === "abertura" ? scene.id : etapaDoTema ? `etapa-${String(etapaDoTema.n).padStart(2, "0")}` : undefined
  const aberturaEtapa = o.role === "abertura" ? o.etapa : etapaDoTema?.n
  if (aberturaId) {
    if (TOPICOS[aberturaId]) {
      proprios = true
      linhas = TOPICOS[aberturaId].map((t) => t.text)
    } else if (aberturaEtapa !== undefined) {
      const intros = getEtapa(aberturaEtapa)?.intros ?? []
      linhas = stageLines(intros.map((id) => excerpts.find((e) => e.id === id)).filter((e) => !!e))
    }
  } else if (o.itemId) {
    const group = [o.itemId, ...(o.alsoItemIds ?? [])]
    for (const id of group) {
      const own = TOPICOS[id]
      if (own) proprios = true
      // Como no "Aprofundar": no slide com a linha principal na frente, os trechos de outro slide ficam lá.
      const trechos = excerptsForItem(id).filter((e) => !aprofundarDe(id)?.principalPrimeiro || group.includes(e.itemIds[0]))
      linhas.push(...(own ? own.map((t) => t.text) : stageLines(trechos)))
    }
  }
  linhas = linhas.filter((l, i) => linhas.indexOf(l) === i).slice(0, MAX)
  return { linhas, proprios }
}

/** Problemas de conteúdo dos tópicos (usado nos testes). */
export function validateTopicos(itemIds: Set<string>, openingIds: Set<string>): string[] {
  const issues: string[] = []
  const excerptIds = new Set(excerpts.map((e) => e.id))
  for (const [key, list] of Object.entries(TOPICOS)) {
    if (!itemIds.has(key) && !openingIds.has(key)) issues.push(`tópicos: chave inexistente ${key}`)
    for (const t of list) {
      if (!excerptIds.has(t.de)) issues.push(`tópicos de ${key}: trecho inexistente ${t.de}`)
      if (t.text.length > 120) issues.push(`tópicos de ${key}: passa de 120 caracteres: ${t.text}`)
      if (/\bPRD\b|plano redentivo/i.test(t.text)) issues.push(`tópicos de ${key}: fala do PRD`)
    }
  }
  return issues
}
