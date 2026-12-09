import "server-only"

import { z } from "zod"

// A FALA DO AUTOR, tema por tema (mensagem dele em 08/12/2026: "Essa foi a minha
// apresentação... é mais ou menos assim que eu quero discorrer na história. Então
// eu preciso só de um apoio daquilo que eu escrevi"). As palavras são dele, só
// organizadas em tópicos e com a pontuação acertada. As referências e as notas
// "confira" são minhas (ele pediu: "confere isso para mim"): só apontam o texto
// bíblico ou o material dele, para ele decidir.
//
// Só no painel e no controle do celular, para quem tem acesso de apresentador
// (src/app/actions/fala.ts). Nunca no telão.

const Linha = z.object({
  text: z.string().min(1),
  refs: z.string().optional(),
  /** Nota para conferir (dado bíblico ou do material), nunca uma correção do texto dele. */
  confira: z.string().optional(),
})
export type LinhaDaFala = z.infer<typeof Linha>

const l = (text: string, refs?: string, confira?: string): LinhaDaFala => ({ text, refs, confira })

export const FALA_DO_AUTOR: Record<string, LinhaDaFala[]> = z.record(z.string(), z.array(Linha)).parse({
  "o-comeco": [
    l("Os pontos altos da história começam na criação.", "Gn 1–2"),
    l("A cada pista aberta (o PRD no telão), o público fala junto, em coro: eu vou vencer! Na cruz vem a virada: são as palavras de Jesus."),
  ],
  "o-mundo-se-afasta": [l("Depois do dilúvio, a aliança com Noé: o arco-íris.", "Gn 9:12–17")],
  "a-promessa": [
    l("Depois, a aliança com Abraão.", "Gn 12:1–3; 15:5–6"),
    l("Depois de Abraão, a aliança com Isaque e Jacó, e os 12 filhos de Jacó.", "Gn 26:3–4; 28:13–15; 35:22–26"),
    l("Isaque: o meu futuro vai ser incerto? Peraí, eu sou jovem e agora o meu pai vai tirar a minha vida? Porque Deus mandou? Tá bom, vamos lá. E ele obedece em silêncio.", "Gn 22:6–10"),
    l("Quando o pai vai fazer o sacrifício, Deus providencia o cordeiro.", "Gn 22:8, 13–14"),
  ],
  "o-povo-no-egito": [
    l("Desses 12 filhos vem José: vendido para o Egito, ele se torna escravo lá, mas Deus o coloca como governador.", "Gn 37:28; 41:41–43"),
    l("Porque José está no Egito, a sua família pode ser suprida ali, naquele período.", "Gn 45:5–7; 47:11–12"),
    l("Eles ficam 400 anos no Egito; depois, Deus os tira dali.", "Gn 15:13–14", "Gn 15:13 fala em 400 anos; Êx 12:40 conta 430 anos."),
    l("Deus castiga o Egito por causa da sua maldade, mas, mais do que isso, Deus estava manifestando justiça sobre o Egito.", "Êx 6:6; 12:12"),
    l(
      "De forma milagrosa, pela sua mão forte e poderosa, Deus tira o seu povo de dentro do Egito: cerca de 2 milhões de pessoas.",
      "Êx 13:3; 12:37",
      "Êx 12:37 fala de uns 600 mil homens a pé, sem contar as crianças; os 2 milhões são uma estimativa a partir disso.",
    ),
  ],
  "deus-no-meio-do-povo": [
    l("Eles saem do Egito, mas agora o processo é Deus tirar o Egito deles."),
    l("No deserto: o monte Sinai, as leis e a criação do tabernáculo.", "Êx 19–20; 25:8–9"),
  ],
  "quarenta-anos-no-deserto": [
    l("Eles peregrinam pelo deserto até a terra prometida, que era Canaã.", "Nm 14:33–34"),
    l("Moisés não vai para a terra prometida.", "Nm 20:12; Dt 34:4–5"),
  ],
  "a-terra-prometida": [
    l("Entra Josué, que conquista a terra.", "Js 1:1–6; 11:23"),
    l("Nessa conquista, eles mantêm o povo de Canaã na terra.", "Jz 1:27–33"),
  ],
  "dos-juizes-ao-primeiro-rei": [
    l("Por causa disso, começam a adorar os deuses dos cananeus, aquilo que Deus falou para não fazerem.", "Jz 2:11–13"),
    l("Porque estão adorando outros deuses, outras nações vêm e começam a dominar sobre eles.", "Jz 2:14–15"),
    l("O povo clama e se arrepende, e Deus levanta juízes para libertar esse povo: Débora, Sansão e outros.", "Jz 2:16–18; 4–5; 13–16"),
    l("Mas esse povo é obstinado: quando as coisas ficavam boas, esqueciam do Senhor e faziam o que era bom aos seus próprios olhos.", "Jz 2:19; 21:25"),
    l("No meio dessa história terrível, Rute: uma moabita, uma mulher estrangeira, entra na genealogia de Jesus.", "Rt 4:13–17; Mt 1:5"),
    l("Sua pergunta: como assim, Deus? Por que o Senhor está fazendo isso? (dá para pôr na “Pergunta ao público”)"),
    l("Deus levanta o último juiz, Samuel: juiz, profeta e sacerdote. Uma liderança muito boa sobre o povo.", "1Sm 3:19–20; 7:15–17"),
    l("No fim da vida de Samuel, o povo diz: não queremos ser liderados pelos seus filhos; queremos um rei, como as outras nações.", "1Sm 8:1–5"),
    l("Deus dá um rei do jeito que eles querem: Saul, bonito, alto, com pose de rei.", "1Sm 9:2"),
    l("Saul começa muito bem, mas no meio do caminho começa a mostrar orgulho.", "1Sm 15:17–23"),
    l("Para os jovens: quantos já pensaram assim, olhando para o futuro? “Deus me escolheu, então eu consigo; Deus me mandou, então eu vou.”"),
    l("Em Saul, um orgulho grande e ciúmes. Deus rejeita Saul e escolhe Davi.", "1Sm 16:1; 18:8–9"),
  ],
  "o-reino-de-davi": [
    l("Samuel unge Davi como rei de Israel, mas Davi não assume imediatamente.", "1Sm 16:13"),
    l("Ele respeita a unção na vida de Saul: mesmo rejeitado pelo Senhor, Saul tinha sido escolhido. Davi respeita o processo e o tempo.", "1Sm 24:6"),
    l("Ao seu tempo, Davi assume o trono e começa a reinar.", "2Sm 5:3–4"),
    l("Ele quer construir um templo, mas o Senhor diz: você não vai construir; eu vou construir uma casa para você, e o seu reino será eterno.", "2Sm 7:5–16"),
  ],
  "salomao-e-o-templo": [
    l("Depois vem Salomão. Num sonho, Deus pergunta: o que você quer? E ele pede sabedoria para liderar o povo.", "1Rs 3:5–12"),
    l("Um período de muita riqueza e de muita glória para Israel.", "1Rs 10:23–24"),
    l("Nesse período o templo é construído, e a glória do Senhor enche o templo.", "1Rs 8:10–11; 2Cr 7:1–3"),
    l("O povo adora e entrega sacrifícios: um tempo lindo, de muita paz.", "1Rs 4:24–25; 8:62–63"),
  ],
  "o-reino-dividido": [
    l("Mas o povo começa a errar de novo, e Salomão desanda tudo: começa a adorar outros deuses.", "1Rs 11:4–6"),
    l(
      "Por isso o Senhor divide o reino: 10 tribos ficam com Jeroboão, ao norte, e 2 tribos com Roboão, filho de Salomão.",
      "1Rs 11:11–13, 31–32; 12:20–21",
      "1Rs 11:31–32 fala de 10 tribos para Jeroboão e de “uma tribo” para a casa de Davi; no sul ficam Judá e Benjamim (1Rs 12:21).",
    ),
  ],
  "israel-no-norte": [
    l(
      "Para não perder os seus súditos, que iam querer adorar no templo do Senhor, Jeroboão faz dois altares de adoração com dois bezerros de ouro.",
      "1Rs 12:26–30",
      "Os bezerros ficaram em Betel e em Dã (1Rs 12:29).",
    ),
    l("Ele institui a idolatria no meio do povo de Israel, e o reino do norte vai por água abaixo.", "1Rs 12:30; 2Rs 17:21–23"),
    l("Mas, no meio disso, os profetas começam a falar."),
  ],
  "os-profetas-avisam": [
    l("Slide “Os profetas” (o mapa inteiro, só pincelar): os profetas foram levantados para situações específicas, para um tempo específico, com uma mensagem de Deus específica."),
    l("Isaías é muito importante, porque já começa a anunciar a vinda do Messias. O povo que escutava pensava: quem é? Mas eles recebem essa promessa.", "Is 7:14; 9:6–7; 53"),
    l("Miqueias, que também tem um PRD: Belém.", "Mq 5:2"),
  ],
  "a-assiria-e-os-reis-de-juda": [
    l(
      "A Assíria, então, invade Samaria. Samaria cai.",
      "2Rs 17:5–6",
      "Quem invade Samaria (722 a.C.) e cerca Jerusalém (701 a.C.) é a Assíria (2Rs 17:5–6; 18:13), não a Síria (Arã).",
    ),
    l("E agora a gente entra no reino de Judá, o reino do sul."),
    l("A Assíria cerca Jerusalém, mas Ezequias ora, e Deus livra a cidade.", "2Rs 19:15–19, 35"),
    l("Ezequias e Josias: dois reis que fazem reforma religiosa.", "2Rs 18:3–6; 23:1–25"),
    l("Depois de Ezequias veio um tal de Manassés, uma história muito boa de redenção do Senhor: ele se arrepende, e Deus perdoa (no Aprofundar).", "2Cr 33:10–13"),
    l("Naum profetiza a queda da Assíria.", "Na 1:1; 3:7"),
  ],
  "os-ultimos-avisos": [l("Habacuque: qual era a situação. Às vésperas da Babilônia, ele pergunta: por quê?", "Hc 1:2–6; 2:4")],
  "o-fim-do-antigo-testamento": [l("Até chegar ao profeta Malaquias, o último profeta do Antigo Testamento. O que estava acontecendo ali?", "Ml 1:1; 3:1")],
  "entre-os-testamentos": [
    l("O período intertestamentário: Deus não fala especificamente por boca de profeta, mas ele não parou de agir."),
    l("No meio das movimentações políticas e de para onde o povo estava indo, Deus estava se movendo e preparando a chegada do Messias.", "Gl 4:4"),
    l("Mas quem é esse Messias? O povo se perguntava: quem é? E a gente, lendo a Bíblia, vai perguntando: quem é?"),
  ],
  "a-plenitude-dos-tempos": [
    l("Slide “Quem é ele” (um por clique): quem ele é diante da história, ligando as pistas da vinda dele: a linhagem de Davi, a serpente, o Cordeiro, o judeu perfeito, o caminho, a verdade e a vida do tabernáculo, o servo sofredor e os profetas.", "Lc 24:27"),
    l("De repente, chegamos ao Novo Testamento, e ele chegou!"),
    l(
      "Um anjo chega para Maria e diz: “agraciada”; do seu ventre vai nascer aquele que vai reinar, e o governo está sobre os seus ombros.",
      "Lc 1:28–33; Is 9:6",
      "A anunciação a Maria está em Lucas 1:26–33 (em Mateus 1, o anjo fala com José). “O governo está sobre os seus ombros” é de Isaías 9:6.",
    ),
  ],
  "o-reino-chegou": [
    l("Jesus chega e traz um novo reino; ele fala das características desse reino: um reino de justiça, um reino de amor.", "Mt 5–7"),
    l("João Batista já vinha preparando o caminho com a mesma mensagem: arrependam-se, porque o Reino está próximo.", "Mt 3:1–2"),
    l("A mensagem central de Jesus: arrependam-se, porque está próximo o Reino dos Céus.", "Mt 4:17"),
    l("Quando Jesus chega, ele diz: o reino chegou. Eu sou a luz do mundo, eu sou a videira verdadeira, eu sou… (slide “Eu sou”, um por vez)", "Mt 12:28; Jo 8:12; 15:1"),
    l("Jesus instrui os seus discípulos e executa o seu ministério, trazendo várias curas e estabelecendo o seu reino.", "Mt 4:23; 10:1"),
  ],
  "a-cruz-e-a-ressurreicao": [
    l("Na cruz, todos os pontos voltam para os jogadores.", "Cl 2:14"),
    l("Slide “Eu vou vencer!”: chamar todos para falarem repetidas vezes, em coro: eu vou vencer!"),
    l("A virada: talvez você ache que eu estou usando a Bíblia como autoajuda para a sua vida. Mas, na verdade, você só está falando as palavras de Jesus: hora nenhuma foram suas palavras, mas as dele.", "Jo 16:33"),
    l("Depois: se Jesus venceu, quem está conectado nele também vence (a frase e Rm 8:37 estão no telão).", "Rm 8:37; Jo 15:5"),
    l("E vitória, para ele, nem sempre tem o mesmo significado para nós: agora começa a Igreja, e os apóstolos começam a ser perseguidos."),
  ],
  "a-ascensao": [
    l("Jesus dá as últimas palavras: eu estou indo, mas vou preparar a morada para vocês. Na casa de meu Pai há muitas moradas.", "Jo 14:2–3"),
    l("Esse é o ponto alto: a esperança."),
    l("Eu vou, mas não vou deixar vocês sozinhos: vou enviar o Consolador.", "Jo 14:16–18; 16:7"),
    l("Ele vai para o céu e diz: permaneçam em Jerusalém até que do alto vocês sejam revestidos de poder.", "Lc 24:49; At 1:4–5, 9"),
  ],
  "a-igreja-nasce": [
    l("Eles obedecem e continuam em Jerusalém: pouco mais de 100 pessoas, cerca de 120.", "At 1:12–15"),
    l("Esperar é difícil, porque você nunca sabe quando."),
    l("Lucas escreve que eles estavam sentados: não precisou de nenhuma ação humana para que o Espírito se manifestasse.", "At 2:1–2"),
    l("O Espírito Santo vem: um vento, línguas como de fogo, e eles começam a falar em novas línguas.", "At 2:2–4"),
    l(
      "Eles se lembram das palavras de Jesus: seriam batizados com o Espírito Santo e com fogo.",
      "At 1:5; Mt 3:11",
      "“Com o Espírito Santo e com fogo” é a palavra de João Batista (Mt 3:11); em At 1:5, Jesus diz “batizados com o Espírito Santo”.",
    ),
    l("Judeus de várias partes do Império Romano, que falavam outras línguas, entendem cada um na sua própria língua.", "At 2:5–11"),
    l(
      "Muitos que ouviram a pregação de Pedro nesse dia voltaram para as suas cidades e começaram a fazer reuniões.",
      "At 2:41–42",
      "At 2:41 conta cerca de 3 mil pessoas; que eles abriram igrejas nas suas cidades é uma conclusão provável, não está no texto.",
    ),
    l("A gente não pode ficar parado diante do que recebeu: o Espírito traz um avivamento."),
  ],
  "o-evangelho-se-espalha": [
    l("Pedro: o Senhor vai juntando gente à igreja, que fica firme no ensino dos apóstolos e na oração.", "At 2:42, 47"),
    l("Começam as perseguições: os judeus que seguiam a Torá estavam incomodados com uma mensagem de arrependimento sobre Jesus.", "At 4:1–3; 5:17–18"),
    l("Jesus já tinha dito: hipócritas, vocês não entram no Reino dos Céus e também não deixam que os outros entrem.", "Mt 23:13"),
    l("Logo alguém diz a César: tem um povo dizendo que serve a outro rei, Jesus. E os cristãos começam a ser perseguidos.", "At 17:6–7"),
    l("Um grande perseguidor: Paulo. Fariseu, sabia tudo da lei; estudou aos pés de Gamaliel.", "At 22:3; Fp 3:5"),
    l("Estêvão proclama Jesus e conta a história toda, o panorama que eu contei para vocês aqui.", "At 7:2–53"),
    l("O povo o joga para fora e o apedreja; Paulo estava ali, vigiando as capas.", "At 7:58–8:1"),
    l("Slide “Ser perseguido é vencer?”: você está disposto a perder a sua carreira por Jesus? O seu plano de ficar rico? O seu plano de ter um casamento perfeito? Tudo o que você projeta para o futuro?"),
    l("Quem perde a sua vida por mim, a encontrará.", "Mt 10:39; 16:25"),
    l("No caminho de uma perseguição, uma luz; ele cai e pergunta: Senhor, quem és tu? Eu sou Jesus, a quem você persegue.", "At 9:3–5"),
    l("Na visão de Pedro, Deus já aponta para os gentios: a promessa fica maior, é para todos.", "At 10:34–35, 44–45"),
  ],
  // Autor (09/12/2026): de Paulo, um slide só; "a maior ênfase tem que ser em Jesus".
  paulo: [
    l("Título: o inimigo declarado que encontra o rei ressurreto e passa a defendê-lo com fervor.", "At 9:1–22"),
    l("No slide: ele sai pregando por muitas regiões e sustentando as igrejas. Não precisa contar as viagens.", "At 13–21; 15:41", "Você falou “por toda a Judeia”; em Atos as viagens vão por Chipre, Ásia Menor, Macedônia e Grécia. No telão ficou “pelo Império Romano”."),
    l("Um dos ensinamentos de Paulo: aí entra o versículo (Rm 5:10) e o selo.", "Rm 5:10"),
  ],
  "o-martirio-da-igreja": [
    l("Roma pega fogo, Nero culpa os cristãos: é por isso que eles passam a ser perseguidos.", "1Pe 4:16"),
    l(
      "O martírio dos apóstolos: Tiago pela espada de Herodes; Pedro e Paulo em Roma, no tempo de Nero; os outros, pelo que a tradição conta.",
      "At 12:1–2; Jo 21:18–19; 2Tm 4:6–7",
      "Fonte: Bible Hub (a Bíblia e a linha da escola para Pedro e Paulo). Só Tiago, Pedro e Paulo têm ano; dos outros, a tradição dá só o lugar.",
    ),
  ],
  "o-apocalipse": [
    l("Jerusalém cai em 70 d.C., pelos romanos.", "Lc 21:20–24"),
    l(
      "No tempo de Domiciano, João vai para o exílio; em Patmos, Deus lhe mostra a revelação.",
      "Ap 1:9–10",
      "Na linha do Manual: Domiciano 81–96 d.C. e Patmos 97 d.C. (o ano de Patmos fica depois de Domiciano). Que o exílio foi sob Domiciano vem da tradição, não da Bíblia.",
    ),
    l("Pensem nos jovens daquela igreja: muita perseguição, e nenhum deles tinha visto Jesus. Por que ser cristão? Alguém aqui conhece Jesus?"),
    l("João escreve (1, 2 e 3 João): cuidado, isso não é a doutrina do Senhor; e ensina o que é verdade.", "1Jo 4:1–3"),
    l("No evangelho e nas cartas, ele afirma: Jesus é Deus; eu sou testemunha, toquei nele, estive com ele. Vocês não viram, mas eu vi.", "Jo 1:1, 14; 1Jo 1:1–3"),
    l("O Apocalipse não revela só o fim: revela quem Jesus é. Esse Jesus que eu vi é o que vai vencer.", "Ap 1:1"),
    l("Ele é o Cordeiro, o único que pode abrir os selos, o sacrifício perfeito, o Rei dos reis e Senhor dos senhores.", "Ap 5:6–12; 19:16"),
    l("Graça, amor e justiça para uns, juízo para outros, como no dilúvio. Ele é a arca: quem quer ser salvo precisa entrar.", "Mt 24:37–39; 1Pe 3:20–21"),
    l("Ele venceu.", "Ap 5:5; 17:14"),
  ],
  "o-fim-do-novo-testamento": [l("A história termina apontando para o Cristo que venceu. No último slide: Jesus venceu todos os chefões.", "Ap 17:14; 1Co 15:26")],
})
