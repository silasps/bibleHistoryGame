import "server-only"

import { z } from "zod"

// O QUE O PREGADOR FALA, clique a clique (só no painel, nunca no telão).
// Para cada slide, uma lista por passo: [0] quando o slide aparece, [1] depois
// do 1º clique (o 1º versículo ou item no telão), e assim por diante. O
// versículo do passo aparece no painel sozinho, com "Ler"; aqui fica o comentário.
//
// Origem de cada linha:
// - "autor": as palavras do autor na apresentação da escola (src/content/fala),
//   só reaproveitadas aqui;
// - "int": interpretação (a leitura pode ser contestada; o autor decide);
// - "confira": um dado para o autor conferir antes de falar;
// - "sugestao": pergunta ou frase sugerida, que o autor pode trocar pela dele;
// - sem marca: rascunho meu, a partir do texto bíblico citado.
// Tudo é RASCUNHO para a revisão do autor (16/12/2026).

const Nota = z.object({
  t: z.string().min(3),
  ref: z.string().optional(),
  tipo: z.enum(["autor", "int", "confira", "sugestao"]).optional(),
})
export type NotaDaFala = z.infer<typeof Nota>

const n = (t: string, ref?: string): NotaDaFala => ({ t, ref })
const a = (t: string, ref?: string): NotaDaFala => ({ t, ref, tipo: "autor" })
const i = (t: string, ref?: string): NotaDaFala => ({ t, ref, tipo: "int" })
const c = (t: string, ref?: string): NotaDaFala => ({ t, ref, tipo: "confira" })
const s = (t: string, ref?: string): NotaDaFala => ({ t, ref, tipo: "sugestao" })

export const FALA_DISCIPULADO: Record<string, NotaDaFala[][]> = z.record(z.string(), z.array(z.array(Nota))).parse({
  abertura: [
    [
      n("Boas-vindas. Hoje eu vou contar uma história: a maior de todas, do começo até a igreja."),
      i("Não é uma aula de história. É o jeito que Deus sempre usou para formar discípulos: lembrar o que ele fez e contar para a próxima geração."),
    ],
  ],
  caminhada: [
    [n("Antes da história, onde nós estamos como igreja.")],
    [a("O ano passado, o nosso tema foi discipulado: Deus nos chamando a voltar às bases.")],
    [a("Este ano: o ano vida do discipulado."), c("Confira o nome exato dos temas: escrevi como você falou.")],
    [a("E o ano que vem será o ano da restauração.")],
    [a("Deus está preparando a igreja para ser uma igreja que recebe pelo discipulado, para ser usada como discípulo, despertando para o cumprimento do Ide, onde estiver.")],
  ],
  metodo: [
    [n("Depois da ressurreição, dois discípulos voltam tristes para Emaús. Jesus anda com eles, e eles não o reconhecem.", "Lc 24:13–16")],
    [n("O que Jesus fez? Contou a história. Começou por Moisés e passou por todos os Profetas."), i("Hoje vamos fazer o mesmo caminho.")],
    [n("Em cada história, três perguntas. A primeira: o que aconteceu?")],
    [n("A segunda: o que ficou escrito para nós lembrarmos?")],
    [n("E a terceira, a mais importante: como isso aponta para Cristo?")],
  ],
  principio: [
    [a("Os pontos altos da história começam na criação.", "Gn 1–2"), n("Deus cria tudo bom e cria o ser humano à sua imagem.", "Gn 1:27, 31")],
    [a("Antes de qualquer herói, o protagonista é Deus.")],
    [n("O homem desobedece, e o pecado entra no mundo.", "Gn 3:6"), n("Mas, no mesmo dia da queda, Deus faz a primeira promessa: o descendente da mulher vai ferir a cabeça da serpente.")],
    [i("Paulo lembra que esse descendente veio: nascido de mulher, na plenitude do tempo."), n("A primeira promessa da Bíblia já aponta para Cristo.")],
  ],
  noe: [
    [n("A maldade se espalha pela terra. Mas Noé encontrou favor aos olhos do Senhor.", "Gn 6:5, 8")],
    [i("Noé não fez do jeito dele: fez conforme tudo o que Deus ordenou. Discípulo obedece nos detalhes.")],
    [n("Hebreus lembra Noé: ele construiu a arca para a salvação da sua família."), i("O discipulado começa dentro de casa.")],
    [
      n("Jesus usa Noé para falar da sua volta: comiam, bebiam, casavam, até o dia em que Noé entrou na arca.", "Mt 24:38–39"),
      a("Graça, amor e justiça para uns, juízo para outros, como no dilúvio. Ele é a arca: quem quer ser salvo precisa entrar.", "Mt 24:37–39; 1Pe 3:20–21"),
    ],
  ],
  abraao: [
    [n("Deus chama um homem de Ur dos caldeus: Abrão.", "Gn 11:31; 12:1")],
    [n("E faz uma promessa: em você serão benditas todas as famílias da terra.", "Gn 12:3")],
    [n("Ele partiu sem saber para onde ia."), a("Quanto mais confiável é quem te dá a direção, menos instruções você precisa.")],
    [n("Por que Deus escolheu Abraão? Para que ele ordenasse aos seus filhos e à sua casa que guardassem o caminho do Senhor."), i("Isso é discipulado: a fé passada para a próxima geração.")],
    [n("Jesus diz que Abraão viu o seu dia e se alegrou."), n("Paulo explica que a promessa feita a Abraão e ao seu descendente aponta para Cristo.", "Gl 3:16")],
  ],
  moria: [
    [n("Deus pede a Abraão o filho da promessa, Isaque.", "Gn 22:1–2"), n("Isaque carrega a lenha e pergunta: onde está o cordeiro?", "Gn 22:6–7")],
    [a("Quando o pai vai fazer o sacrifício, Deus providencia o cordeiro.", "Gn 22:13–14"), n("Abraão chama o lugar de O Senhor Proverá.", "Gn 22:14")],
    [n("Hebreus lembra: Abraão creu que Deus podia até ressuscitar Isaque.")],
    [i("O cordeiro que Abraão disse que Deus proveria, João aponta à beira do Jordão: eis o Cordeiro de Deus.")],
  ],
  jose: [
    [
      a("Desses 12 filhos vem José: vendido para o Egito, ele se torna escravo lá, mas Deus o coloca como governador.", "Gn 37:28; 41:41–43"),
      a("Porque José está no Egito, a sua família pode ser suprida ali, naquele período.", "Gn 45:5–7"),
    ],
    [n("Os irmãos planejaram o mal; Deus tornou em bem.")],
    [
      n("No fim da vida, José fala do êxodo: ele se lembrava da promessa feita a Abraão.", "Gn 50:24–25"),
      c("Estêvão conta a história de José em At 7:9–10 (Deus estava com ele). Muitos veem em José um retrato de Cristo, rejeitado pelos seus e exaltado; o Novo Testamento não diz isso com essas palavras."),
    ],
  ],
  pascoa: [
    [
      a("Eles ficam 400 anos no Egito; depois, Deus os tira dali.", "Gn 15:13–14"),
      c("Gn 15:13 fala em 400 anos; Êx 12:40 conta 430 anos."),
      n("Deus levanta Moisés e envia as pragas sobre o Egito.", "Êx 3:10; 7–11"),
    ],
    [n("A última praga: a casa marcada pelo sangue do cordeiro é poupada.")],
    [n("Deus manda transformar a libertação em memória. Quando os filhos perguntarem, respondam."), i("A Páscoa era uma aula para a próxima geração, todos os anos.")],
    [n("Depois, o mar se abre: o Senhor lutará por vocês.", "Êx 14:13–14"), n("Paulo lembra: Cristo é o nosso Cordeiro pascal.")],
  ],
  shema: [
    [a("Eles saem do Egito, mas agora o processo é Deus tirar o Egito deles."), a("No deserto: o monte Sinai, as leis e a criação do tabernáculo.", "Êx 19–20; 25:8–9")],
    [n("A base de tudo: um só Senhor, amado de todo o coração.")],
    [
      i("O primeiro lugar do discipulado é a casa: sentado, andando, ao deitar e ao levantar. No dia a dia, não só no culto."),
      n("Moisés também discipulou Josué: impôs as mãos sobre ele, e Josué ficou cheio do espírito de sabedoria.", "Nm 27:18; Dt 34:9"),
    ],
    [n("Quando perguntam a Jesus qual é o grande mandamento, ele volta às bases: Deuteronômio 6.")],
  ],
  deserto: [
    [a("Eles peregrinam pelo deserto até a terra prometida, que era Canaã.", "Nm 14:33–34"), n("Deus sustenta o povo com o maná, todos os dias.", "Êx 16:4, 15")],
    [n("Jesus se apresenta como o pão da vida, no mesmo capítulo em que fala do maná.", "Jo 6:31–35")],
    [n("A serpente de bronze: quem olhava, vivia.", "Nm 21:8–9"), a("Moisés não vai para a terra prometida.", "Nm 20:12; Dt 34:4–5")],
  ],
  josue: [
    [a("Entra Josué, que conquista a terra.", "Js 1:1–6"), i("Josué tinha aprendido ao lado de Moisés.", "Êx 33:11")],
    [n("O Jordão se abre, e Deus manda tirar doze pedras do rio.", "Js 4:1–5"), i("Pedras de memória: um monumento feito para provocar perguntas nos filhos.")],
    [n("Pela fé, as muralhas de Jericó caíram."), n("Raabe também está em Hebreus 11 e na genealogia de Jesus.", "Hb 11:31; Mt 1:5")],
    [n("No fim da vida, Josué reúne o povo e conta a história de novo, de Abraão até ali.", "Js 24:2–13"), i("Ele também discipulou contando a história.")],
  ],
  geracao: [
    [n("Josué morre, e toda aquela geração também.", "Jz 2:8–10")],
    [
      n("Leia devagar. Uma geração que não conhecia o Senhor nem as obras que ele tinha feito."),
      i("Em uma geração, a história se perdeu. As pedras continuavam lá; alguém parou de contar."),
      s("Pergunta para a igreja: e se a próxima geração dependesse só do que você contou?"),
    ],
    [
      a("Por causa disso, começam a adorar os deuses dos cananeus, aquilo que Deus falou para não fazerem.", "Jz 2:11–13"),
      a("O povo clama e se arrepende, e Deus levanta juízes para libertar esse povo.", "Jz 2:16–18"),
      a("Mas esse povo é obstinado: quando as coisas ficavam boas, esqueciam do Senhor e faziam o que era bom aos seus próprios olhos.", "Jz 2:19; 21:25"),
    ],
  ],
  gideao: [
    [n("Os midianitas dominam Israel. Gideão está escondido, malhando o trigo.", "Jz 6:6, 11"), n("O Anjo do Senhor diz: o Senhor está com você, homem valente.", "Jz 6:12")],
    [n("Deus não chamou o mais forte. Chamou o menor e disse: não sou eu que estou enviando você?", "Jz 6:14")],
    [n("De 32 mil homens, Deus deixa só 300.", "Jz 7:3, 7"), n("Para que a glória fosse de Deus.")],
    [n("Hebreus lembra Gideão entre os que, da fraqueza, tiraram força.")],
  ],
  sansao: [
    [
      n("Sansão foi separado para Deus antes de nascer, para começar a livrar Israel dos filisteus.", "Jz 13:5"),
      i("Força enorme, mas vivia pelo que agradava aos seus olhos: o retrato da sua geração.", "Jz 14:3; 21:25"),
      n("Dalila, o segredo revelado, os olhos furados, a prisão.", "Jz 16:17–21"),
    ],
    [
      n("No fim, ele clama: lembra-te de mim. E Deus responde.", "Jz 16:29–30"),
      i("Mesmo assim, Hebreus 11 lista Sansão entre os da fé. A graça de Deus é maior que a nossa história.", "Hb 11:32"),
      i("Para a igreja: dom sem discipulado não sustenta uma vida."),
    ],
  ],
  rute: [
    [a("No meio dessa história terrível, Rute: uma moabita, uma mulher estrangeira, entra na genealogia de Jesus.", "Rt 4:13–17")],
    [i("Rute conheceu o Deus de Israel pela vida de Noemi, a sogra, no meio do luto. Discipulado também é relacionamento.")],
    [n("Raabe e Rute, duas estrangeiras, na genealogia de Jesus.")],
  ],
  samuel: [
    [a("Deus levanta o último juiz, Samuel: juiz, profeta e sacerdote.", "1Sm 3:19–20; 7:15–17"), n("Eli ajudou o menino a reconhecer a voz de Deus.", "1Sm 3:8–9")],
    [n("Fala, porque o teu servo ouve: a resposta de um discípulo.")],
    [n("Mas Eli não corrigiu os próprios filhos.", "1Sm 3:13"), a("No fim da vida de Samuel, o povo diz: queremos um rei, como as outras nações.", "1Sm 8:1–5")],
  ],
  davi: [
    [
      a("Deus dá um rei do jeito que eles querem: Saul. Saul começa muito bem, mas no meio do caminho começa a mostrar orgulho.", "1Sm 9:2; 15:17–23"),
      a("Deus rejeita Saul e escolhe Davi. Samuel unge Davi, mas Davi não assume imediatamente.", "1Sm 16:1, 13"),
      n("Davi aprendeu no pasto: o Senhor que me livrou do leão e do urso me livrará deste filisteu.", "1Sm 17:37"),
    ],
    [n("Golias zombava do exército de Deus. Davi vai em nome do Senhor.")],
    [n("A batalha era do Senhor.")],
    [a("Deus diz a Davi: eu vou construir uma casa para você, e o seu reino será eterno.", "2Sm 7:11–16"), n("O anjo diz a Maria que Deus dará ao filho dela o trono de Davi.")],
  ],
  elias: [
    [n("O reino se divide. No norte, Acabe e Jezabel levam o povo a adorar Baal.", "1Rs 12:16–20; 16:30–33")],
    [n("No Carmelo, o fogo cai do céu, e o povo diz: o Senhor é Deus!", "1Rs 18:38–39")],
    [
      n("Depois do Carmelo, Elias chama Eliseu. Eliseu deixa os bois, segue Elias e o serve.", "1Rs 19:19–21"),
      i("Eliseu andou com Elias até o fim. Discipulado é caminhar junto, não só ouvir uma pregação."),
    ],
  ],
  jonas: [
    [n("Deus manda Jonas a Nínive, e ele foge para o outro lado.", "Jn 1:2–3"), n("A tempestade, o grande peixe, três dias. E Deus dá uma segunda chance.", "Jn 1:17; 3:1–2")],
    [n("Nínive se arrepende, e Jonas fica irritado.", "Jn 3:10; 4:1"), i("O coração de Deus sempre foi pelas nações. O Ide já estava ali.")],
    [n("Jesus diz que Jonas era um sinal da sua morte e ressurreição, e que ali estava alguém maior do que Jonas.", "Mt 12:41")],
  ],
  josias: [
    [n("Josias começa a reinar com oito anos.", "2Rs 22:1"), n("Na reforma do templo, acham o Livro da Lei.")],
    [i("O livro estava dentro da casa de Deus, mas ninguém lia.")],
    [n("O rei ouve e rasga as roupas: entende o quanto o povo tinha se afastado.", "2Rs 22:13")],
    [n("O rei lê o livro para todo o povo e faz aliança.", "2Rs 23:2–3"), i("A restauração começou quando o povo voltou à Palavra.")],
  ],
  daniel: [
    [n("Judá não ouve os profetas, e a Babilônia leva o povo para o exílio.", "2Rs 24:14; 25:11"), n("Jovens levados para a corte do rei, entre eles Daniel, Hananias, Misael e Azarias.", "Dn 1:6")],
    [i("Longe de casa, sem o templo e sem os pais por perto, Daniel decidiu. O que ele aprendeu antes sustentou a sua fé no exílio.")],
    [n("A estátua de ouro e a fornalha. E mesmo que ele não nos livre.", "Dn 3")],
    [n("Hebreus lembra: fecharam a boca de leões, extinguiram a violência do fogo.", "Dn 6:22; 3:27")],
    [n("Daniel viu alguém como um filho do homem, com um reino que não será destruído.", "Dn 7:13–14"), n("Diante do sumo sacerdote, Jesus usa a visão de Daniel para falar de si.")],
  ],
  esdras: [
    [n("Como Jeremias tinha anunciado, Ciro deixa o povo voltar para Jerusalém.", "Jr 29:10; Ed 1:1–3"), n("O templo é reconstruído; depois, os muros.", "Ed 6:15; Ne 6:15")],
    [n("Três verbos: buscar, cumprir e ensinar."), i("O caminho de um discipulador: primeiro na própria vida, depois ensinando.")],
    [n("O povo reunido, o livro aberto e explicações, para que entendessem.", "Ne 8:1–8"), i("A restauração do povo veio com a Palavra explicada. Ano que vem é o ano da restauração.")],
  ],
  malaquias: [
    [a("Até chegar ao profeta Malaquias, o último profeta do Antigo Testamento.", "Ml 1:1")],
    [i("As últimas palavras do Antigo Testamento falam de pais e filhos: restauração entre as gerações.")],
    [
      a("O período entre os Testamentos: Deus não fala especificamente por boca de profeta, mas ele não parou de agir."),
      n("O anjo anuncia João Batista com as palavras de Malaquias."),
    ],
  ],
  chegou: [
    [a("De repente, chegamos ao Novo Testamento, e ele chegou!"), n("A plenitude do tempo que vimos lá no começo.", "Gl 4:4")],
    [i("O Verbo se fez carne. Tudo o que contamos até aqui apontava para este momento.")],
  ],
  venham: [
    [a("A mensagem central de Jesus: arrependam-se, porque está próximo o Reino dos Céus.", "Mt 4:17")],
    [i("Jesus não começou com uma multidão. Começou chamando pessoas para andar com ele.")],
    [i("Duas coisas: estar com ele e ser enviado. Primeiro estar com ele; depois, ir."), a("Receber pelo discipulado para ser usado como discípulo.")],
  ],
  cruz: [
    [n("Jesus morre na cruz e ressuscita ao terceiro dia.")],
    [
      n("Paulo repete duas vezes: segundo as Escrituras."),
      i("O cordeiro de Abraão, o sangue da Páscoa, o sinal de Jonas: tudo se cumpre aqui.", "Gn 22:8; 1Co 5:7; Mt 12:40"),
    ],
  ],
  emaus: [
    [n("Lembram do versículo do começo? Os dois de Emaús.", "Lc 24:27")],
    [i("O que fez o coração arder foi a Escritura explicada por Jesus.")],
    [n("Lei, Profetas e Salmos: a Bíblia inteira fala dele.")],
  ],
  ide: [
    [n("Antes de subir ao céu, Jesus dá a ordem.")],
    [i("A ordem não é fazer convertidos: é fazer discípulos, ensinando a guardar."), n("E a promessa: estou com vocês todos os dias.")],
    [
      a("Ele vai para o céu e diz: permaneçam em Jerusalém até que do alto vocês sejam revestidos de poder.", "Lc 24:49; At 1:4–5, 9"),
      i("Jerusalém, Judeia, Samaria, os confins da terra: começa onde você está. O Ide, onde estiver."),
    ],
  ],
  igreja: [
    [
      a("Eles obedecem e continuam em Jerusalém: cerca de 120 pessoas.", "At 1:12–15"),
      a("O Espírito Santo vem: um vento, línguas como de fogo, e eles começam a falar em novas línguas.", "At 2:2–4"),
    ],
    [n("A primeira pregação da igreja: Pedro abre as Escrituras. Cita Joel e depois Davi, para mostrar que Jesus é Senhor e Cristo.", "At 2:25, 34–36")],
    [
      n("Cerca de 3 mil pessoas naquele dia.", "At 2:41"),
      i("As bases: o ensino dos apóstolos, a comunhão, o partir do pão e as orações. Voltar às bases é voltar a isso."),
    ],
  ],
  estevao: [
    [a("Começam as perseguições.", "At 4:1–3; 5:17–18"), n("Estêvão é levado ao Sinédrio.", "At 6:12")],
    [
      a("Estêvão proclama Jesus e conta a história toda, o panorama que eu contei para vocês aqui.", "At 7:2–53"),
      a("O povo o joga para fora e o apedreja; Paulo estava ali, vigiando as capas.", "At 7:58–8:1"),
    ],
  ],
  filipe: [
    [n("A perseguição espalha a igreja, e quem foi espalhado vai anunciando a palavra.", "At 8:4"), n("Filipe encontra um oficial etíope voltando de Jerusalém, lendo Isaías.", "At 8:27–28")],
    [n("Filipe pergunta se ele entende o que está lendo.", "At 8:30"), i("Essa é a pergunta de muita gente ao nosso redor.")],
    [n("Era Isaías 53, o servo levado como ovelha ao matadouro.", "At 8:32–33"), i("Filipe começou ali e chegou em Jesus. Discipular é sentar ao lado e explicar.")],
  ],
  barnabe: [
    [a("No caminho de uma perseguição, uma luz; ele cai e pergunta: Senhor, quem és tu? Eu sou Jesus, a quem você persegue.", "At 9:3–5"), n("Os discípulos tinham medo de Saulo.", "At 9:26")],
    [i("Barnabé apostou em quem ninguém confiava.")],
    [n("Barnabé vai buscar Saulo em Tarso. Um ano inteiro ensinando, e ali os discípulos foram chamados de cristãos pela primeira vez.", "At 11:25–26")],
  ],
  paulo: [
    [
      a("O inimigo declarado que encontra o rei ressurreto e passa a defendê-lo com fervor.", "At 9:1–22"),
      n("Na sinagoga de Antioquia da Pisídia, pedem uma palavra. E Paulo conta a história.", "At 13:14–16"),
    ],
    [n("Deus escolheu os pais e os tirou do Egito com braço poderoso.")],
    [n("Uns 40 anos no deserto.")],
    [n("Deu a terra de Canaã como herança.")],
    [n("Deu juízes, até o profeta Samuel.")],
    [n("Pediram um rei, e Deus deu Saul.")],
    [n("Levantou Davi, homem segundo o coração de Deus.")],
    [i("É o mesmo panorama que contamos hoje, e chega no mesmo lugar: Jesus.")],
    [
      n("Em Tessalônica, Paulo discute a partir das Escrituras: era necessário que o Cristo padecesse e ressuscitasse.", "At 17:2–3"),
      i("Os de Bereia examinavam as Escrituras todos os dias. O discípulo não depende só da pregação de domingo."),
    ],
  ],
  nuvem: [
    [i("Hebreus 11 faz o que nós fizemos hoje: lembra a história.")],
    [i("Noé, Abraão, José, Moisés, Jericó, Gideão, Sansão, Davi, Samuel. Gente de verdade, com falhas, que creu.")],
    [n("Eles são as testemunhas. Agora, a corrida é nossa.")],
    [n("Toda a história olha para um só: Jesus, o Autor e Consumador da fé.")],
  ],
  corrente: [
    [n("A última carta de Paulo, já perto da morte, ao seu filho na fé, Timóteo.", "2Tm 1:2; 4:6")],
    [i("A fé de Timóteo começou com a avó e a mãe. O discipulado em casa, de novo.")],
    [n("Desde a infância, as sagradas letras: e elas levam a Cristo.")],
    [n("O que você ouviu de mim, transmita a homens fiéis, que ensinem a outros.")],
    [i("Contem: Paulo, Timóteo, homens fiéis, outros. Quatro gerações num versículo."), s("Em que ponto dessa corrente você está? Quem te ensinou? Quem você está ensinando?")],
  ],
  lembrem: [
    [i("Os apóstolos não inventaram um método novo. Eles lembravam.")],
    [n("Por que contar histórias tão antigas? Foram escritas para o nosso ensino, para termos esperança.")],
    [n("Pedro, perto do fim, escreve para despertar lembranças."), i("Os santos profetas e os apóstolos: o Antigo e o Novo Testamento.")],
    [n("E a lembrança mais importante: lembre-se de Jesus Cristo, ressuscitado.")],
  ],
  envio: [
    [i("Voltar às bases é isso: lembrar a história, olhar para Cristo e contar para a próxima geração.")],
    [a("Receber pelo discipulado.")],
    [a("Ser usado como discípulo.")],
    [a("Despertar para o cumprimento do Ide, onde estiver.")],
    [
      n("E ele prometeu estar com a gente todos os dias."),
      s("Pergunta final (troque pela sua): quem está discipulando você? Quem você está discipulando?"),
      n("Oração e envio."),
    ],
  ],
})
