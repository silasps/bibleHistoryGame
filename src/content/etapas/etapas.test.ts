import { describe, expect, it } from "vitest"
import { sequenceScenes, soloEtapaScenes } from "@/content"
import { items, weeks } from "../overview"
import { getBook } from "../books"
import { PRESENTATION_MAX_MINUTES } from "../rubric"
import { isMarco, TEMPO_TEMA } from "../overview/roteiro"
import { AUTHOR_SLIDES, isSchoolItem } from "./escola"
import { ROOM_GAMES } from "./jogos"
import { ALL_RELICS } from "./relics"
import { etapaBudgetSeconds, etapaOfItem, etapas, itemsOfEtapa, prdMoments, presentableEtapas, validateEtapas } from "."

describe("etapas da história", () => {
  it("passam na validação: cada item numa etapa só, cada versículo com lugar", () => {
    expect(validateEtapas()).toEqual([])
    for (const i of items) expect(etapaOfItem(i.id), i.id).toBeDefined()
  })

  it("os tempos de referência das etapas somam os 45 min do Manual", () => {
    const total = etapas.reduce((n, e) => n + etapaBudgetSeconds(e.n), 0)
    expect(Math.abs(total - PRESENTATION_MAX_MINUTES * 60)).toBeLessThanOrEqual(etapas.length)
  })

  it("começam pela Criação e seguem a ordem dos itens", () => {
    expect(itemsOfEtapa(1).map((i) => i.id)).toEqual(["criacao", "adao-eva", "queda"])
    expect(presentableEtapas.map((e) => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])
  })

  it("o fio do plano começa em Gn 3:15 e passa por todos os versículos das semanas com material", () => {
    expect(prdMoments[0]).toMatchObject({ week: 1, refIndex: 0, etapa: 1, knot: 1 })
    // Semanas com material do autor + as do Novo Testamento (linha do tempo da escola).
    const verses = weeks.filter((w) => w.status === "com_material" || w.week >= 8).reduce((n, w) => n + w.memoryVerse.length, 0)
    expect(prdMoments).toHaveLength(verses)
    expect(prdMoments.map((p) => p.knot)).toEqual(prdMoments.map((_, i) => i + 1))
  })

  it("na sequência, cada versículo vem logo depois do seu item, e a pista depois do último versículo da semana", () => {
    const ids = sequenceScenes("visao-geral").map((s) => s.id)
    // Ordem da Bíblia (autor, 26/11/2026): Gn 3:15 logo depois da Queda, antes das vestes (3:21) e da expulsão (3:23); a pista fecha o bloco.
    expect(ids.slice(ids.indexOf("item-queda"), ids.indexOf("item-queda") + 5)).toEqual(["item-queda", "versiculo-01", "jogo-vestes", "jogo-fora", "pista-01"])
    // Ez 36:26 depois da notícia da queda (Ez 33:21): Queda de Jerusalém → Início do Exílio → Daniel → Ezequiel → versículo → pista → Ciro.
    expect(ids.indexOf("item-inicio-exilio")).toBeGreaterThan(ids.indexOf("item-queda-jerusalem"))
    expect(ids.indexOf("item-ezequiel")).toBeGreaterThan(ids.indexOf("item-inicio-exilio"))
    expect(ids.indexOf("versiculo-06")).toBe(ids.indexOf("item-ezequiel") + 1)
    expect(ids.indexOf("pista-06")).toBe(ids.indexOf("versiculo-06") + 1)
    expect(ids.indexOf("item-ciro")).toBeGreaterThan(ids.indexOf("pista-06"))
    // Juízes: Gideão e Sansão, depois Rute (Débora entra no slide do período).
    expect(ids.indexOf("item-sansao")).toBeLessThan(ids.indexOf("item-rute-boaz"))
    expect(ids).not.toContain("item-debora")
    // At 1:8 é dito antes da ascensão, e o selo 9 vem logo depois dele (autor, 09/12/2026).
    // Autor (09/12/2026): depois da cruz, da ressurreição (Mt 28:5–6) e da pista 8, o coro "Eu vou vencer!".
    expect(ids.indexOf("destaque-vencer")).toBe(ids.indexOf("pista-08") + 1)
    expect(ids.indexOf("versiculo-09")).toBe(ids.indexOf("destaque-vencer") + 1)
    // Rodada 7: entre o versículo e a imagem da ascensão, o título do tema "A ascensão".
    expect(ids.indexOf("pista-09")).toBe(ids.indexOf("versiculo-09") + 1)
    expect(ids.indexOf("tema-a-ascensao")).toBe(ids.indexOf("pista-09") + 1)
    expect(ids.indexOf("item-ascensao")).toBe(ids.indexOf("pista-09") + 2)
    // Autor (09/12/2026): a semana 9 fecha na visão de Pedro; Roma queimada abre o martírio, depois do PRD 10.
    expect(ids.indexOf("pausa-s9-carater-natureza")).toBeGreaterThan(ids.indexOf("item-visao-pedro"))
    expect(ids.indexOf("item-roma-queimada")).toBeGreaterThan(ids.indexOf("pista-10"))
    expect(ids.indexOf("destaque-martirio")).toBe(ids.indexOf("item-roma-queimada") + 1)
    // Js 1:7: Deus fala com Josué antes de entrar na terra (autor, 26/11/2026).
    expect(ids.indexOf("versiculo-03-1")).toBe(ids.indexOf("item-josue") + 1)
    expect(ids.indexOf("item-conquista-canaa")).toBeGreaterThan(ids.indexOf("versiculo-03-1"))
    expect(ids.indexOf("pista-03")).toBe(ids.indexOf("versiculo-03-2") + 1)
    expect(ids.indexOf("pista-03")).toBeGreaterThan(ids.indexOf("item-alianca-davidica"))
  })

  it("cada etapa de 2 a 11 tem um minijogo, depois de um item dela, com referências válidas e uma relíquia", () => {
    const refOk = (r: { book: Parameters<typeof getBook>[0]; chapter: number }) => r.chapter <= getBook(r.book).chapters
    for (const e of presentableEtapas.filter((e) => e.n > 1 && e.n <= 11)) {
      const games = ROOM_GAMES.filter((g) => g.etapa === e.n)
      expect(games, `etapa ${e.n}`).toHaveLength(1)
      const g = games[0]
      expect(e.itemIds, g.id).toContain(g.itemId)
      for (const r of [g.ref, g.finale.ref, g.relic.ref]) expect(refOk(r), g.id).toBe(true)
    }
    expect(new Set(ALL_RELICS.map((r) => r.id)).size).toBe(ALL_RELICS.length)
  })
})

describe("roteiro do briefing (16/11/2026)", () => {
  // A ordem por etapas continua no modo solo; a apresentação ao vivo vai por temas (Rodada 7).
  const scenes = soloEtapaScenes()
  const ids = scenes.map((s) => s.id)

  it("o jogo da arca fica no slide de Noé, antes do Dilúvio; a funda, no Reinado de Davi", () => {
    expect(scenes.find((s) => s.id === "item-noe")?.game?.id).toBe("arca")
    expect(ids.indexOf("item-noe")).toBeLessThan(ids.indexOf("item-diluvio"))
    expect(scenes.find((s) => s.id === "item-davi")?.game?.id).toBe("funda")
  })

  it("Etapa 9: Roboão abre e o reino se divide (1Rs 12); Acabe antes de Elias e do altar; Arã/Síria depois de Elias (1Rs 20) e antes de Eliseu", () => {
    const e9 = scenes.filter((s) => s.overview?.etapa === 9 && s.overview.role === "item").map((s) => s.overview!.itemId)
    expect(e9.slice(0, 3)).toEqual(["roboao", "divisao-reino", "jeroboao"])
    expect((scenes.find((s) => s.id === "item-aram")?.steps ?? []).map((st) => st.text).join(" ")).toMatch(/Hazael/)
    expect(e9.indexOf("acabe")).toBeLessThan(e9.indexOf("elias"))
    expect(e9.indexOf("aram")).toBe(e9.indexOf("elias") + 1)
    expect(e9.indexOf("eliseu")).toBe(e9.indexOf("aram") + 1)
    expect(scenes.find((s) => s.id === "item-aram")?.overview?.mapa?.id).toBe("ara")
    expect(scenes.find((s) => s.id === "item-elias")?.game?.id).toBe("altar")
    expect(e9).not.toContain("assiria")
  })

  it("Etapas 10 e 11 na ordem da narrativa bíblica (autor, 04/12/2026): os profetas avisam, Samaria cai, Jeremias com a queda de Jerusalém, Ezequiel no exílio", () => {
    const at = (id: string) => ids.indexOf(id)
    // Primeiro os profetas falam (Amós, Oseias e Jonas; Isaías, Joel e Miqueias; Mq 6:8)…
    expect(at("item-amos")).toBe(at("etapa-10") + 1)
    expect(scenes.find((s) => s.id === "item-amos")?.overview?.alsoItemIds).toEqual(["oseias", "jonas"])
    expect(scenes.find((s) => s.id === "item-amos")?.game?.id).toBe("ninive")
    expect(at("item-isaias")).toBe(at("item-amos") + 1)
    expect(at("pista-05")).toBeLessThan(at("item-assiria"))
    // …depois a Assíria cresce e Samaria cai (2Rs 17); Ezequias (2Rs 18:1) e o cerco (2Rs 18:13); Manassés e Naum.
    expect(at("item-queda-samaria")).toBe(at("item-assiria") + 1)
    expect(at("item-ezequias")).toBe(at("item-queda-samaria") + 1)
    expect(at("item-cerco-jerusalem")).toBe(at("item-ezequias") + 1)
    expect(at("item-manasses")).toBe(at("item-cerco-jerusalem") + 1)
    expect(scenes.find((s) => s.id === "item-assiria")?.overview?.stageLine).not.toMatch(/Naum/)
    expect((scenes.find((s) => s.id === "item-assiria")?.steps ?? []).map((st) => st.text).join(" ")).not.toMatch(/Naum/)
    expect((scenes.find((s) => s.id === "item-manasses")?.steps ?? []).map((st) => st.text).join(" ")).toMatch(/Naum mostra a soberania/)
    // Etapa 11: Josias; a Babilônia (com Habacuque); Jeremias junto da queda; o exílio; Daniel e Ezequiel no exílio.
    expect(at("item-babilonia")).toBe(at("item-josias") + 1)
    expect(scenes.find((s) => s.id === "item-babilonia")?.overview?.etapa).toBe(11)
    expect(at("item-jeremias")).toBe(at("item-babilonia") + 1)
    expect(at("item-queda-jerusalem")).toBe(at("item-jeremias") + 1)
    expect(at("item-inicio-exilio")).toBe(at("item-queda-jerusalem") + 1)
    expect(at("item-ezequiel")).toBeGreaterThan(at("item-inicio-exilio"))
  })

  it("todos os itens da linha do tempo da escola (semanas 1 a 12) têm slide", () => {
    const school = ["criacao", "adao-eva", "queda", "diluvio", "noe", "babel", "abraao", "alianca-abraamica", "sacrificio-isaque", "isaque", "jaco", "migracao-egito", "tempo-egito", "exodo", "moises",
      "peregrinacao", "alianca-sinai", "tabernaculo", "arao", "espioes", "alianca-deuteronomica", "uncao-josue", "morte-moises",
      "conquista-canaa", "josue", "periodo-juizes", "debora", "gideao", "sansao", "rute-boaz",
      "samuel", "saul", "davi-ungido", "davi", "alianca-davidica",
      "aram", "salomao", "templo", "divisao-reino", "jeroboao", "roboao", "elias", "acabe", "eliseu", "assiria",
      "queda-samaria", "cerco-jerusalem", "isaias", "ezequias", "manasses", "babilonia",
      "josias", "jeremias", "queda-jerusalem", "inicio-exilio", "daniel", "ezequiel", "persia", "ciro",
      "primeiro-retorno", "reconstrucao-templo", "segundo-retorno", "terceiro-retorno", "fim-at", "imperio-grego", "macabeus", "pompeu", "imperio-romano",
      "augusto", "herodes", "nascimento-jesus", "jesus", "herodes-antipas", "pilatos", "ministerio-jesus", "morte-ressurreicao", "ascensao",
      "nero", "pentecostes", "estevao", "conversao-paulo", "ministerio-pedro", "visao-pedro", "ministerio-paulo", "primeira-viagem", "concilio", "roma-queimada",
      "segunda-viagem", "timoteo", "terceira-viagem", "prisao-roma", "martirio-paulo-pedro", "templo-artemis",
      "queda-jerusalem-70", "domiciano", "patmos", "morte-joao", "fim-nt"]
    const onSlide = new Set(scenes.flatMap((s) => (s.overview?.role === "item" && s.overview.itemId ? [s.overview.itemId, ...(s.overview.alsoItemIds ?? [])] : [])))
    for (const id of school) expect(onSlide.has(id), id).toBe(true)
  })

  it("o versículo do plano vem logo depois do item da escola; os momentos viram linhas do Aprofundar do tópico", () => {
    // Ordem da Bíblia (autor, 26/11/2026): Sinai → tabernáculo → Arão e Levítico → Lv 20:7–8 → espiões.
    expect(ids.indexOf("item-alianca-sinai")).toBeLessThan(ids.indexOf("item-tabernaculo"))
    expect(ids.indexOf("item-arao")).toBe(ids.indexOf("item-tabernaculo") + 1)
    expect(ids.indexOf("versiculo-02")).toBe(ids.indexOf("item-arao") + 1)
    expect(ids.indexOf("item-espioes")).toBeGreaterThan(ids.indexOf("versiculo-02"))
    // Raabe (Js 2) fica na Conquista de Canaã, sob Josué; os espiões de Moisés ficam só com Nm 13–14.
    const stepsOf = (id: string) => (scenes.find((s) => s.id === id)?.steps ?? []).map((st) => st.text).join(" ")
    expect(stepsOf("item-espioes")).not.toMatch(/Raabe/)
    expect(stepsOf("item-conquista-canaa")).toMatch(/Raabe/)
    // Js 1:7 com a Conquista, Mq 6:8 com Isaías (linha do tempo da escola).
    // Js 1:7: Deus fala com Josué antes de entrar na terra (autor, 26/11/2026).
    expect(ids.indexOf("versiculo-03-1")).toBe(ids.indexOf("item-josue") + 1)
    expect(ids.indexOf("item-conquista-canaa")).toBeGreaterThan(ids.indexOf("versiculo-03-1"))
    expect(ids.indexOf("versiculo-05")).toBe(ids.indexOf("item-isaias") + 1)
    // Roteiro de 45 min: só o arco-íris (pedido do autor) vira slide próprio, logo depois do Dilúvio,
    // e os três momentos do ministério de Jesus escolhidos como ênfase (Rodada 6), na ordem da Bíblia.
    expect(ids.filter((id) => id.startsWith("momento-"))).toEqual(["momento-arco-iris", "momento-simeao", "momento-nao-se-preocupem", "momento-cinco-paes", "momento-jovem-rico"])
    // Simeão (Lc 2:25–32) logo depois do nascimento e antes de Jesus aos 12 anos (Lc 2:42), com a fala dele no telão (autor, 05/12/2026).
    expect(ids.indexOf("momento-simeao")).toBe(ids.indexOf("item-nascimento-jesus") + 1)
    expect(ids.indexOf("momento-simeao")).toBeLessThan(ids.indexOf("item-jesus"))
    expect(scenes.find((s) => s.id === "momento-simeao")?.overview?.stageLine).toMatch(/os meus olhos já viram a tua salvação/)
    expect(ids.indexOf("momento-nao-se-preocupem")).toBe(ids.indexOf("item-ministerio-jesus") + 1)
    expect(ids.indexOf("momento-jovem-rico")).toBeLessThan(ids.indexOf("item-morte-ressurreicao"))
    expect(ids.indexOf("momento-arco-iris")).toBe(ids.indexOf("item-diluvio") + 1)
    const steps = (id: string) => (scenes.find((s) => s.id === id)?.steps ?? []).map((st) => st.text)
    expect(scenes.find((s) => s.id === "momento-arco-iris")?.overview?.stageLine).toMatch(/sinal da aliança com Noé/)
    // O que vem depois do arco-íris (Noé também erra, Gn 9:20–21) fica no slide dele, na ordem da Bíblia.
    expect(steps("momento-arco-iris").some((t) => /Noé também erra/.test(t))).toBe(true)
    expect(steps("item-diluvio").some((t) => /bem maior/.test(t))).toBe(true)
    expect(steps("item-alianca-sinai").some((t) => /bezerro de ouro/.test(t))).toBe(true)
    expect(steps("item-ciro").some((t) => /cova dos leões/.test(t))).toBe(true)
  })

  it("roteiro de 45 min: só os itens da escola viram slide; os outros entram no tópico ao lado", () => {
    const slides = scenes.filter((s) => s.overview?.role === "item")
    for (const s of slides) expect(isSchoolItem(s.overview!.itemId!) || AUTHOR_SLIDES.has(s.overview!.itemId!), s.id).toBe(true)
    // Rodada 6: Ester ganha slide próprio e sai do slide do Segundo Retorno.
    expect(ids).toContain("item-ester")
    expect(scenes.find((s) => s.id === "item-segundo-retorno")?.overview?.alsoItemIds ?? []).not.toContain("ester")
    // Os profetas do norte têm slide próprio antes da queda de Samaria (autor, 04/12/2026).
    expect(scenes.find((s) => s.id === "item-queda-samaria")?.overview?.alsoItemIds).toBeUndefined()
    expect(scenes.find((s) => s.id === "item-imperio-grego")?.overview?.alsoItemIds).toContain("alexandre")
  })

  it("nenhum slide repete a frase de outro slide", () => {
    const lines = scenes.filter((s) => s.overview?.role === "item" && s.overview.stageLine).map((s) => s.overview!.stageLine!)
    expect(lines.length - new Set(lines).size).toBe(0)
  })

  it("todo jogo das etapas 2–11 roda no slide de um tópico, só com o Jogar agora, e vale até 1000 pontos", () => {
    for (const g of ROOM_GAMES) {
      const scene = scenes.find((s) => s.game?.id === g.id)
      expect(scene?.overview?.role, g.id).toBe("item")
      expect(scene?.game).toMatchObject({ startable: true, max: 1000 })
    }
  })

  it("as linhas novas (rascunhos) são curtas, têm referência e fonte", async () => {
    const { allLinhas } = await import("../overview/aprofundar")
    const { MOMENTOS } = await import("./momentos")
    const all = [...allLinhas().map((x) => x.linha), ...Object.values(MOMENTOS).flatMap((m) => [...(m.principal ? [m.principal] : []), ...m.passos])]
    for (const l of all) {
      expect(l.text.length, l.text).toBeLessThanOrEqual(130)
      expect(l.refs.length, l.text).toBeGreaterThan(0)
      expect(l.fonte, l.text).toBeTruthy()
    }
  })
})

describe("duração dos jogos", () => {
  it("Rodada 6: todo jogo é uma parada de ~20 s (15 s de jogo); os da Etapa 1, 20 s no roteiro", async () => {
    const { GAME_STOP_SECONDS, gameSecondsOf, ROOM_GAMES } = await import("./jogos")
    expect(GAME_STOP_SECONDS).toBe(20)
    for (const g of ROOM_GAMES) expect(gameSecondsOf(g), g.id).toBe(15)
    const e1 = etapas.find((e) => e.n === 1)!.games
    for (const id of ["criacao", "jardim", "arvore"]) expect(e1.find((g) => g.id === id)?.seconds, id).toBe(20)
  })

  it("maná e codornizes intercalados: manhã maná, tarde codornizes; no sexto dia, o dobro do maná", async () => {
    const { getRoomGame } = await import("./jogos")
    const mana = getRoomGame("mana")
    if (mana?.mechanic !== "juntar") throw new Error("maná sem a mecânica de juntar")
    expect(mana.sessions.map((s) => s.piece).slice(0, 4)).toEqual(["mana", "codorniz", "mana", "codorniz"])
    expect(mana.sessions.find((s) => s.label === "Dia 6 · manhã")?.count).toBe(2 * mana.sessions[0].count)
  })
})

describe("Rodada 6: ênfases para jovens, linha em destaque e fechamento", () => {
  const scenes = sequenceScenes("visao-geral")
  const ids = scenes.map((s) => s.id)
  const pointsOf = (s: (typeof scenes)[number]) =>
    s.overview?.role === "item" && s.overview.itemId ? [s.overview.itemId, ...(s.overview.alsoItemIds ?? [])] : s.overview?.role === "beat" && s.overview.beatId ? [`m-${s.overview.beatId}`] : []

  it("a fala cabe em 45 min com folga; com os 10 jogos ao vivo, passa um pouco, por decisão do autor", async () => {
    const { GAME_STOP_SECONDS, ROOM_GAMES } = await import("./jogos")
    const fala = scenes.reduce((n, s) => n + s.estimatedSeconds, 0)
    // A fala sozinha nunca passa de 45 min.
    expect(fala / 60).toBeLessThanOrEqual(PRESENTATION_MAX_MINUTES)
    // Autor, 08/12/2026: com "Quem é ele", "Eu sou" e o mapa dos profetas, ~46 min com os 10 jogos, e ele
    // decidiu "sem pular, por enquanto". Em 09/12 entraram o coro "Eu vou vencer!", "Ser perseguido é
    // vencer?" e mais frases em "Quem é ele" (~44:26 de fala, ~47:46 com os jogos), e ele vai revisar os
    // slides e deixar só os eventos ligados aos PRDs (orientação da escola). Teto provisório até essa
    // revisão; a Área de preparação avisa acima de 45.
    expect((fala + ROOM_GAMES.length * GAME_STOP_SECONDS) / 60).toBeLessThanOrEqual(PRESENTATION_MAX_MINUTES + 3)
  })

  it("os slides de revelação pessoal saíram; os de C&N continuam, um por semana, com a revelação pessoal junto (25 s)", () => {
    expect(ids.some((id) => /revelacao-pessoal/.test(id))).toBe(false)
    const cn = scenes.filter((s) => /^pausa-s\d+-carater-natureza$/.test(s.id))
    expect(cn).toHaveLength(11)
    for (const s of cn) expect(s.estimatedSeconds, s.id).toBe(25)
  })

  it("cada ênfase está num slide da história, ganha o tempo dela e segue a ordem da Bíblia", async () => {
    const { ENFASES } = await import("./enfases")
    // Na história completa (sem ocultar nada): uma ênfase pode estar num slide oculto por padrão.
    const completa = sequenceScenes("visao-geral", [])
    const order = ENFASES.map((e) => completa.findIndex((s) => s.overview?.enfaseId === e.id))
    for (const [i, e] of ENFASES.entries()) {
      const s = completa[order[i]]
      expect(s, e.id).toBeDefined()
      const marco = isMarco(e.itemId ?? undefined) && s.overview?.itemId === e.itemId
      expect(s.estimatedSeconds - TEMPO_TEMA.comum * (s.overview?.alsoItemIds?.length ?? 0), e.id).toBe((e.nivel === "forte" ? TEMPO_TEMA.enfaseForte : TEMPO_TEMA.enfaseCurta) + (marco ? TEMPO_TEMA.marcoComEnfase : 0))
      if (e.itemId) expect([s.overview?.itemId, ...(s.overview?.alsoItemIds ?? [])], e.id).toContain(e.itemId)
      // Os passos da ênfase são os primeiros do "Aprofundar".
      e.passos.forEach((p, k) => expect(s.steps?.[k]?.text, e.id).toBe(p.text))
    }
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  it("a linha vazia abre a história; a linha final abre o fechamento, e Cristo voltará (Ap 22:20) fecha tudo, depois da conclusão", () => {
    expect(ids.indexOf("linha-inicio")).toBe(ids.indexOf("pausa-abertura") + 1)
    // Rodada 7: depois da linha vazia, o primeiro tema ("O começo").
    expect(ids.indexOf("tema-o-comeco")).toBe(ids.indexOf("linha-inicio") + 1)
    expect(scenes.find((s) => s.id === "linha-inicio")?.steps).toBeUndefined()
    // A linha final vem logo depois do C&N da última semana.
    expect(ids.indexOf("linha-final")).toBe(ids.indexOf("pausa-s11-carater-natureza") + 1)
    // Autor, 08/12/2026: "Cristo voltará tem que ser o fechamento de tudo porque conclui o livro e aponta para uma esperança".
    expect(ids.slice(ids.indexOf("linha-final"), ids.length)).toEqual(["linha-final", "fechamento-responsabilidade", "fechamento-em-cristo", "pausa-conclusao", "fechamento-futuro"])
    // Depois de Ap 22:20, a frase dos chefões (escolhida por ele), a frase final dele e, por último, a pergunta de reflexão.
    // Depois da pergunta, o "Obrigado!" com o QR code e o endereço (autor, 09/12/2026).
    expect(scenes.at(-1)?.steps?.at(-1)?.id).toBe("fechamento-futuro-obrigado")
    expect(scenes.at(-1)?.steps?.slice(-4, -1).map((p) => p.text)).toEqual([
      "Até o último chefão, a morte, vai cair.",
      "Se o Cordeiro venceu, então você é mais do que vencedor.",
      "Será que, mesmo sabendo como vai ser o fim, você ainda está com medo do futuro?",
    ])
  })

  it("no C&N de cada semana, a linha mostra exatamente os tópicos apresentados desde o C&N anterior", () => {
    const cn = scenes.filter((s) => /-carater-natureza$/.test(s.id))
    const shown = cn.flatMap((s) => s.overview?.pontos ?? [])
    const lastCn = ids.indexOf(cn.at(-1)!.id)
    // A imagem do tópico e a cena do jogo da Etapa 1 são o mesmo item: o ponto entra uma vez só.
    const presented = [...new Set(scenes.slice(0, lastCn).flatMap(pointsOf))]
    expect(shown).toEqual(presented)
    for (const s of cn) expect(s.overview?.pontos?.length, s.id).toBeGreaterThan(0)
    // Ester entra na linha da semana em que ela aparece.
    expect(shown).toContain("ester")
    // Antes do fecho do AT (a plenitude dos tempos), nenhum ponto da linha diz Jesus.
    const fecho = ids.indexOf("tema-a-plenitude-dos-tempos")
    expect(fecho).toBeGreaterThan(0)
    for (const s of cn.filter((s) => ids.indexOf(s.id) < fecho)) {
      for (const id of s.overview!.pontos!) expect(id, s.id).not.toMatch(/jesus/)
    }
  })

  it("na Morte e Ressurreição de Jesus, o jogo da cruz restaura os pontos (sem pódio)", () => {
    const cruz = scenes.find((s) => s.id === "item-morte-ressurreicao")
    expect(cruz?.game).toMatchObject({ id: "cruz", kind: "cruz", startable: false, pontos: "restaura" })
    expect(ids.indexOf("item-morte-ressurreicao")).toBeGreaterThan(ids.indexOf("tema-a-plenitude-dos-tempos"))
  })

  it("a linha final tem todos os pontos da apresentação", () => {
    const final = scenes.find((s) => s.id === "linha-final")!
    expect(final.overview?.pontos).toEqual([...new Set(scenes.flatMap(pointsOf))])
    expect(final.overview?.pontos).toContain("jesus")
  })

  it("o fechamento cita a NAA conferida e as frases do autor são interpretação", async () => {
    const { FECHAMENTO, LINHA_FINAL } = await import("../overview/fechamento")
    expect(FECHAMENTO.map((f) => f.id)).toEqual(["responsabilidade", "em-cristo", "futuro"])
    expect(FECHAMENTO.filter((f) => f.depoisDaConclusao).map((f) => f.id)).toEqual(["futuro"])
    for (const f of FECHAMENTO) {
      for (const c of f.citacoes) expect(c.kind === "texto_biblico" && c.quoteVerified, c.text).toBe(true)
      if (f.frase) expect(f.frase.kind).toBe("interpretacao")
      if (f.fecho) expect(f.fecho.kind).toBe("interpretacao")
      if (f.perguntaFinal) expect(f.perguntaFinal.text).toMatch(/\?$/)
    }
    expect(LINHA_FINAL.hoje).toBe("Hoje · 2026")
  })
})
