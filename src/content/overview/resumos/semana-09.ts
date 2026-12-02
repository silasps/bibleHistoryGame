import { ref } from "../../refs"
import type { ResumoExcerptInput } from "../schema"

// Resumo do autor · Semana 9 · Igreja (Task 2 "Resumo", baixado em 01/12/2026).
// O versículo do plano é At 1:8, destacado em vermelho no resumo (já está na Etapa 14).
// Frases do telão (01/12/2026): o ponto alto de cada trecho, nas palavras do autor,
// conferido com Atos e as Classes. At 1:8 e a espera em Jerusalém ficam sem frase:
// são o versículo do plano, que tem o próprio slide. Tópicos em `../topicos.ts`.
// As cartas (Hebreus, Tiago, 1 e 2 Pedro, Judas) não têm slide na linha da escola.
// No resumo elas são a resposta à "segunda necessidade, o discipulado" (judeus e
// gentios na Igreja), logo depois da entrada dos gentios: por isso ficam no
// Concílio de Jerusalém (At 15), junto com o discipulado.
export const resumo09: ResumoExcerptInput[] = [
  {
    id: "r09-ordenanca",
    week: 9,
    text: "Os evangelhos terminaram com a ordenança de Jesus: “Portanto, vão e façam discípulos de todas as nações, batizando-os em nome do Pai, do Filho e do Espírito Santo, ensinando-os a guardar todas as coisas que tenho ordenado a vocês.” (Mt 28:19 e Mc 16:15) E, um pouco antes, Pedro afirmou que Jesus era o Cristo, Filho do Deus vivo e Jesus diz que sobre ele, ou seja, o Cristo, ele iria edificar sua Igreja (Mt 16:16-18), detalhe que aqui é a primeira vez que a palavra Igreja aparece no cânon. Outra fala marcante de Jesus, pouco antes de ser elevado aos céus, foi: “permaneçam, pois, na cidade (Jerusalém), até que vocês sejam revestidos do poder que vem do alto” (Lc 24:49).",
    stageLine: "Os evangelhos terminam com a ordenança de Jesus: vão e façam discípulos de todas as nações.",
    refs: [ref("Matt", 28, 19), ref("Mark", 16, 15), ref("Matt", 16, 16, 18), ref("Luke", 24, 49)],
  },
  {
    id: "r09-espera",
    week: 9,
    text: "Até aqui, essas palavras de Jesus criam um pano de fundo para o surgimento da Igreja. Mas algo vale destacar até aqui, os discípulos foram obedientes e continuaram em Jerusalém aguardando o poder que fora anunciado que viria do alto e os conduziria à pregação das boas novas do Reino de Jesus que havia sido inaugurado. Lucas vai trazer as palavras de Jesus explicando exatamente o que iria acontecer e o que eles deveriam fazer a partir disso. Mas vocês receberão poder, ao descer sobre vocês o Espírito Santo, e serão minhas testemunhas tanto em Jerusalém como em toda a Judeia e Samaria e até os confins da terra (At 1:8).",
    refs: [ref("Acts", 1, 8)],
    itemIds: ["pentecostes"],
  },
  {
    id: "r09-pentecostes",
    week: 9,
    text: "Em Atos 2 vemos essa promessa se cumprir no dia de Pentecostes quando o Espírito de Deus encheu toda a casa onde os 120 seguidores de Jesus estavam sentados. Todos ficaram cheios do Espírito Santo e começaram a falar em outras línguas, segundo o Espírito lhes concedia que falassem (At 2:4). Vale ressaltar um detalhe que Lucas faz questão de deixar registrado, eles estavam sentados, ou seja, não foi uma ação humana de movimentos, gritos, etc. que fez o Espírito descer sobre eles, mas foi o simples fato de obedecer à ordenança de Jesus: “Permaneçam em Jerusalém.”",
    stageLine: "No dia de Pentecostes, o Espírito encheu a casa onde estavam sentados: não foi ação humana, foi obedecer a Jesus.",
    refs: [ref("Acts", 2, 1, 4)],
    itemIds: ["pentecostes"],
  },
  {
    id: "r09-igreja-cresce",
    week: 9,
    text: "A partir daí vemos o evangelho se espalhando e a igreja se formando e um crescimento em número de pessoas que, graciosamente eram acrescentadas pelo Senhor à medida que os seguidores de Jesus, agora muitos, perseveravam na doutrina dos apóstolos, na comunhão, no partir do pão e nas orações (At 2:42-47).",
    stageLine: "O evangelho se espalha, e o Senhor acrescenta pessoas à igreja, que persevera na doutrina dos apóstolos e nas orações.",
    refs: [ref("Acts", 2, 42, 47)],
    itemIds: ["ministerio-pedro"],
  },
  {
    id: "r09-perseguidor",
    week: 9,
    text: "Diante desse grande crescimento começam também a surgir perseguidores, dos quais se destaca Paulo, que em uma de suas viagens de perseguição tem um encontro com Jesus que, de perseguidor é transformado em anunciador do evangelho (At 9:1-9). A partir desse encontro com Jesus, Paulo começa então a anunciar o evangelho contando o seu testemunho por todas as sinagogas onde os judeus se reuniam, o que trazia medo aos seguidores do evangelho, pois sabiam da fama dele.",
    stageLine: "Paulo, o perseguidor, tem um encontro com Jesus e é transformado em anunciador do evangelho.",
    refs: [ref("Acts", 9, 1, 9)],
    itemIds: ["conversao-paulo"],
  },
  {
    id: "r09-gentios",
    week: 9,
    text: "Até que chega o ponto de Paulo trazer toda a narrativa bíblica para dizer que este Reino estava sendo expandido agora para os gentios (At 13:46-47).",
    stageLine: "Paulo mostra, com toda a narrativa bíblica, que o Reino agora se expande para os gentios.",
    refs: [ref("Acts", 13, 46, 47)],
    itemIds: ["primeira-viagem"],
  },
  {
    id: "r09-visao-pedro",
    week: 9,
    text: "Pedro também, pregador do evangelho para os Judeus, tem uma visão de animais impuros e Deus o adverte a não chamar de impuro aquilo que ele purificou (At 10:15). Deus já estava direcionando Pedro sobre o que aconteceria, Cornélio, seus parentes e amigos, sendo gentios, receberiam o batismo do Espírito Santo (At 10:44).",
    stageLine: "Deus adverte Pedro a não chamar de impuro o que Ele purificou, e os gentios recebem o Espírito Santo.",
    refs: [ref("Acts", 10, 15), ref("Acts", 10, 44)],
    itemIds: ["visao-pedro"],
  },
  {
    id: "r09-discipulado",
    week: 9,
    text: "A igreja vinha crescendo muito através da pregação dos apóstolos e frente a esse crescimento viria a segunda necessidade, o discipulado, conforme Jesus tinha predito que aconteceria. Então dois grupos surgem dentro da Igreja: judeus que precisam entender e praticar o que Jesus ensinou e não mais seus rituais e gentios que não devem mais viver nas suas práticas pagãs. E para dar uma resposta a essa necessidade de discipulado, Pedro, Tiago, Judas e o Escritor de Hebreus trazem ensinamentos profundos sobre o que seria o verdadeiro evangelho e instruir os fiéis a se comprometerem apenas com aquilo que foi ensinado por Jesus.",
    stageLine: "Com o crescimento vem a segunda necessidade: o discipulado de judeus e de gentios dentro da Igreja.",
    refs: [],
    itemIds: ["concilio"],
  },
  {
    id: "r09-hebreus",
    week: 9,
    text: "O escritor de Hebreus vem trazer uma palavra diretamente para os judeus, os quais muitos estavam em situação de perseguição e crise de identidade religiosa. O autor traz a superioridade de Cristo em relação aos anjos, seres que os judeus consideravam mensageiros de Deus (Hb 1:5), sua superioridade em relação a Moisés e até a Lei (Hb 3:3, 7:22), pois ele havia cumprido toda a Lei. O autor também mostra o papel de Cristo como sumo sacerdote da ordem de Melquisedeque, um personagem que figurava Jesus: “Sem pai, sem mãe, sem genealogia, ele não teve princípio de dias nem fim de existência, mas, feito semelhante ao Filho de Deus, permanece sacerdote para sempre.” O autor vai seguir para o fim da epístola apresentando uma galeria de heróis da fé que creram em uma promessa, mas não a viram se cumprir, e conclui que toda essa nuvem de testemunhas deveria ser um incentivo para deixar todo peso e pecado e correr com perseverança olhando para o Autor e Consumador da fé, Jesus, que está sentado à direita do trono de Deus.",
    stageLine: "Hebreus: Cristo é superior aos anjos, a Moisés e até à Lei, pois cumpriu toda a Lei.",
    refs: [ref("Heb", 1, 5), ref("Heb", 3, 3), ref("Heb", 7, 22), ref("Heb", 7, 3)],
    itemIds: ["concilio"],
  },
  {
    id: "r09-tiago",
    week: 9,
    text: "Os leitores da carta de Tiago estavam sendo oprimidos e injustiçados por ricos senhores de terras (Tg 5:4-6). Eles eram arrastados para os tribunais por pessoas abastadas (Tg 2:6), que ainda zombavam da sua fé (Tg 2:7). Em meio a tudo isso, Tiago exorta os leitores à paciência e lembra que a vinda do Senhor, o Juiz e Libertador, está próxima (Tg 5:7-11). Enquanto essa vinda não acontece, eles devem enfrentar as provações que estão sofrendo com firme perseverança. Assim o caráter cristão chega à plena maturidade e a recompensa deles fica assegurada (Tg 1:2-4, 12). A preocupação de Tiago é com o mundo que está entrando na Igreja. Ele adverte seus leitores que a amizade do mundo é inimizade com Deus (Tg 4:4). Enfatiza o guardar-se incontaminado do mundo, como um ingrediente chave da religião pura e sem mácula (Tg 1:27). Tiago ressalta também a necessidade de adicionar obras à fé para que ela seja, de fato, efetiva e viva (Tg 2:17).",
    stageLine: "Tiago: a amizade do mundo é inimizade com Deus, e a fé precisa de obras para ser viva.",
    refs: [ref("Jas", 5, 4, 6), ref("Jas", 2, 6, 7), ref("Jas", 5, 7, 11), ref("Jas", 1, 2, 4), ref("Jas", 1, 12), ref("Jas", 4, 4), ref("Jas", 1, 27), ref("Jas", 2, 17)],
    itemIds: ["concilio"],
  },
  {
    id: "r09-1pedro",
    week: 9,
    text: "Pedro vai escrever para o mesmo público de Tiago, talvez com um pouco mais de gentios, por causa da linguagem utilizada, mas ainda com judeus envolvidos. Havia perseguição pelo simples fato de serem cristãos (1Pe 4:16). Havia tentação de voltar às velhas práticas (1Pe 4:3-4). Possivelmente, uma vida íntegra e separada poderia estar causando desconforto aos incrédulos como, por exemplo, deixar de cultuar os ídolos pagãos, inclusive o próprio imperador. Diante disso, Pedro os instrui a seguir o exemplo de Cristo e viver uma vida de santidade, como ele viveu (1Pe 2:21-25). A pressão externa poderia começar a causar comportamentos e conflitos internos (1Pe 2:1, 11, 16). Pedro os desafia a olhar para o cumprimento das profecias que eles estavam vivendo (1Pe 1:10-12) e para olharem para o Pai deles que é o Criador e Juiz do mundo (1Pe 1:17), pois sua identidade deveria estar firmada nEle.",
    stageLine: "1 Pedro: perseguidos por serem cristãos, sigam o exemplo de Cristo numa vida de santidade.",
    refs: [ref("1Pet", 4, 16), ref("1Pet", 4, 3, 4), ref("1Pet", 2, 21, 25), ref("1Pet", 2, 1), ref("1Pet", 2, 11), ref("1Pet", 2, 16), ref("1Pet", 1, 10, 12), ref("1Pet", 1, 17)],
    itemIds: ["concilio"],
  },
  {
    id: "r09-gnosticismo",
    week: 9,
    text: "Os livros de 2 Pedro e Judas vão ser direcionados para um público predominantemente gentio e que estava em um contexto de pré-gnosticismo (gnose = conhecimento): acreditava-se que existia uma força (éon) que vinha sobre o corpo e dava a capacidade de ter entendimento e vida. Eles criam que Jesus recebeu esse éon quando o Espírito desceu sobre ele, e que essa força o deixou na cruz quando ele morreu e disse: “Está consumado”. (Prof. Ireu) Esse público se dividia em dois: Ascetas e libertinos imorais. O primeiro, um grupo que tinha o flagelo como uma forma de amortecer os desejos da carne e o segundo, se entregava à libertinagem, pois Deus salvaria a alma, não o corpo.",
    refs: [],
    itemIds: ["concilio"],
  },
  {
    id: "r09-falsos-mestres",
    week: 9,
    text: "Esse contexto no qual eles estavam vivendo começou a atingir o pensamento dos cristãos que começaram a negar o senhorio de Jesus (2Pe 2:1; Jd 4) e se tornar arrogantes e cínicos com o Senhor e com a liderança (Judas 8). Os falsos mestres distorciam tanto as Escrituras do Antigo Testamento quanto os ensinos do apóstolo Paulo (especialmente sobre a graça) para justificar seus próprios interesses e suas práticas imorais (2 Pedro 1:18-2:1; 3:15-16; Judas 4).",
    refs: [ref("2Pet", 2, 1), ref("Jude", 1, 4), ref("Jude", 1, 8), ref("2Pet", 3, 15, 16)],
    itemIds: ["concilio"],
  },
  {
    id: "r09-pedro-judas",
    week: 9,
    text: "Pedro responde a isso reafirmando o senhorio de Jesus (2Pe 1:16-21) e desafiando o povo a manter-se na esperança da segunda vinda de Cristo. Já Judas desafia a igreja a não cair nas tentações das ideias dos falsos profetas desafiando-os a lutar pela fé entregue a eles (Jd 3). Por fim, Judas destaca três verdades para os cristãos manterem a fé sem vacilar: relembrar quem deu a palavra (Jd 17); relembrar o que foi dito para eles (Jd 18); relembrar por que foi dito (Jd 19).",
    stageLine: "2 Pedro e Judas: diante dos falsos mestres, o senhorio de Jesus e a luta pela fé entregue.",
    refs: [ref("2Pet", 1, 16, 21), ref("Jude", 1, 3), ref("Jude", 1, 17, 19)],
    itemIds: ["concilio"],
  },
]
