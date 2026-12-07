import { ref } from "../../refs"
import type { ResumoExcerptInput } from "../schema"

// Resumo do autor · Semana 10 · Paulo (Task 2 "Resumo", baixado em 06/12/2026).
// A linha do tempo dele (06/12/2026) tem os mesmos itens e datas da escola: Timóteo
// (50–81), 2ª viagem (50–52), 3ª viagem (53–57), prisão em Roma (60–62) e o martírio
// de Paulo e Pedro (64–68). O templo de Ártemis é só da escola e usa o relato bíblico.
// O versículo do plano é Rm 5:10: o trecho dele fica sem frase, porque tem o próprio
// slide, logo depois de Éfeso e antes da prisão em Roma (autor, 07/12/2026). As cartas
// ficam na 3ª viagem, quando Paulo escreve 1 Coríntios e Romanos. Tópicos em `../topicos.ts`.
export const resumo10: ResumoExcerptInput[] = [
  {
    id: "r10-inimigo",
    week: 10,
    text: "Paulo era um inimigo declarado e perseguidor dos seguidores de Jesus, até que conheceu pessoalmente Jesus como o rei ressurreto. E ele acabou se tornando um defensor fervoroso de Jesus.",
    stageLine: "Paulo, inimigo declarado dos seguidores de Jesus, conhece Jesus como o rei ressurreto e se torna um defensor fervoroso.",
    refs: [],
  },
  {
    id: "r10-viagens",
    week: 10,
    text: "O Apóstolo embarcou em diversas viagens missionárias, conforme registrado no livro de Atos. Suas viagens o levaram por toda a Ásia Menor, Grécia e, finalmente, a Roma. Paulo estabeleceu igrejas, pregou tanto a judeus quanto a gentios e escreveu cartas a várias congregações.",
    stageLine: "As viagens missionárias levam o apóstolo pela Ásia Menor e pela Grécia: Paulo estabelece igrejas e prega a judeus e a gentios.",
    refs: [],
    itemIds: ["segunda-viagem"],
  },
  {
    id: "r10-epistolas",
    week: 10,
    text: "Suas epístolas abordam questões práticas da igreja e a vida cristã. Os escritos de Paulo são fundamentais para a doutrina cristã. Ele enfatizou a salvação pela graça mediante a fé em Jesus Cristo (Ef 2:8-9), a universalidade do Evangelho (Rm 1:16) e a unidade dos crentes no corpo de Cristo (1Co 12:12-13).",
    stageLine: "Os escritos de Paulo são fundamentais: a salvação pela graça mediante a fé, o evangelho para todos e a unidade no corpo de Cristo.",
    refs: [ref("Eph", 2, 8, 9), ref("Rom", 1, 16), ref("1Cor", 12, 12, 13)],
    itemIds: ["terceira-viagem"],
  },
  {
    id: "r10-timoteo",
    week: 10,
    text: "Na sua caminhada, Paulo escolheu um jovem chamado Timóteo para acompanhá-lo. Timóteo provavelmente se converteu ao cristianismo durante a primeira viagem missionária do Apóstolo, pois ele se refere a ele como “meu verdadeiro filho na fé”.",
    stageLine: "Na sua caminhada, Paulo escolhe um jovem chamado Timóteo para acompanhá-lo: o seu verdadeiro filho na fé.",
    refs: [ref("Acts", 16, 1, 3), ref("1Tim", 1, 2)],
    itemIds: ["timoteo"],
  },
  {
    // Versículo do plano: sem frase de palco (tem o próprio slide). A explicação dele é o PRD da semana.
    // Romanos foi escrita na 3ª viagem (Paulo ainda vai a Jerusalém e depois a Roma, Rm 15:23–25).
    id: "r10-romanos",
    week: 10,
    text: "Em Romanos 5:10, Paulo vai explicar sobre a justificação pela fé e a paz com Deus, ele diz: “Porque, se nós, quando inimigos, fomos reconciliados com Deus mediante a morte do seu Filho, muito mais, estando já reconciliados, seremos salvos pela sua vida.” Através desse versículo, o Apóstolo mostra que a obra consumada de Deus em Cristo proporciona segurança duradoura. Tendo trazido paz aos Seus inimigos a um custo tão alto, Ele não abandonará aqueles que recebeu como Seus.",
    refs: [ref("Rom", 5, 10)],
    itemIds: ["terceira-viagem"],
  },
  {
    id: "r10-prisao",
    week: 10,
    text: "Paulo foi preso diversas vezes por sua fé. Sua última prisão foi em Roma, onde escreveu várias epístolas conhecidas como as “Epístolas da Prisão” (Efésios, Filipenses, Colossenses e Filemom).",
    stageLine: "Paulo é preso várias vezes por sua fé; em Roma, escreve as Epístolas da Prisão: Efésios, Filipenses, Colossenses e Filemom.",
    refs: [],
    itemIds: ["prisao-roma"],
  },
  {
    id: "r10-martirio",
    week: 10,
    text: "A tradição afirma que Paulo foi martirizado em Roma sob o imperador Nero, provavelmente por decapitação, como era de praxe para um cidadão romano.",
    stageLine: "A tradição afirma que Paulo foi martirizado em Roma sob o imperador Nero, provavelmente por decapitação.",
    refs: [],
    itemIds: ["martirio-paulo-pedro"],
  },
]
