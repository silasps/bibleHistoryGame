import { expect, test, type Page } from "@playwright/test"

const FORBIDDEN = /\bPRD\b|plano redentivo/i
// Trecho do parágrafo do PRD do autor (semana 1), liberado só depois da fala.
const AUTHOR_PRD = "ensinando um povo como exemplo"

/** Os toques que quebram o selo da pista no celular. */
async function tapSeal(phone: Page) {
  const seal = phone.getByRole("button", { name: /Quebrar o selo/ })
  for (let i = 0; i < 6; i++) await seal.click()
}

async function gotoScene(host: Page, title: RegExp) {
  await host.getByRole("navigation", { name: "Roteiro da sequência" }).getByRole("button", { name: title }).click()
}

test("demonstração local: a linha do tempo conduz; a pista chega liberada e o PRD só abre depois do selo", async ({ context }) => {
  const host = await context.newPage()
  await host.goto("/presenter")
  await expect(host.getByText("Visão Geral da Bíblia")).toBeVisible()
  await host.getByRole("button", { name: "Abrir demonstração" }).click()
  await host.waitForURL(/\/presenter\/[A-Z0-9]{6}\?modo=demo/)
  const code = host.url().match(/presenter\/([A-Z0-9]{6})/)![1]

  const projector = await context.newPage()
  await projector.setViewportSize({ width: 1600, height: 900 })
  await projector.goto(`/projector/${code}?modo=demo`)
  const phone = await context.newPage()
  await phone.setViewportSize({ width: 390, height: 844 })
  await phone.goto(`/join/${code}?modo=demo`)
  await phone.getByRole("button", { name: "Entrar" }).click()
  await expect(projector.getByText("1 pessoa conectada")).toBeVisible()

  // O som da apresentação se controla no painel; o telão é mudo e não tem botão de som.
  await expect(projector.getByRole("button", { name: /som/i })).toHaveCount(0)
  await host.getByRole("button", { name: "Ligar som" }).click()
  await expect(host.getByRole("button", { name: "Som ligado: desligar" })).toBeVisible()

  await host.getByRole("button", { name: /Começar a apresentação/ }).click()
  // Passador de slides: Page Down no painel e também com o foco na janela do telão.
  await expect(host.getByText(/^Cena 1 de/)).toBeVisible()
  await host.keyboard.press("PageDown")
  await expect(host.getByText(/^Cena 2 de/)).toBeVisible()
  await projector.keyboard.press("PageDown")
  // Rodada 7: a 3ª cena é o primeiro tema; o contador passa a contar temas.
  await expect(host.getByText(/^Tema 1 de/)).toBeVisible()
  await projector.keyboard.press("PageUp")
  await expect(host.getByText(/^Cena 2 de/)).toBeVisible()
  await gotoScene(host, /^\d+\s*O começo/)
  await expect(projector.getByText("O começo").first()).toBeVisible()
  await expect(projector.locator("[data-surface=projector]")).not.toContainText(/Semana \d/)

  // Rodada 7: primeiro a imagem do tópico (com o título pequeno); a frase do resumo fica no panorama do painel.
  await host.getByRole("navigation", { name: "Roteiro da sequência" }).getByRole("button", { name: /^\d+\s*Criação/ }).first().click()
  const stage = projector.locator("[data-surface=projector]")
  await expect(stage).toContainText("Criação")
  await expect(stage).toContainText("± 4000 a.C.")
  // A imagem antes do jogo da Etapa 1: só o título e a data (09/12/2026); a frase vem com o jogo e fica no panorama.
  await expect(stage).not.toContainText("Deus cria e organiza, de forma esplêndida, todas as coisas.")
  await expect(host.getByRole("region", { name: "Panorama do tema" }).getByText("Deus cria e organiza, de forma esplêndida, todas as coisas.").first()).toBeVisible()
  // A Próxima seguinte abre o jogo da Criação: o celular vira o minijogo (toque para a luz).
  await host.keyboard.press("PageDown")
  await expect(phone.getByRole("button", { name: /haja luz/ })).toBeVisible()

  // O versículo (NAA) é público no telão; o parágrafo do PRD não. O celular só aparece na hora de uma ação.
  await gotoScene(host, /Versículo do plano · Gênesis 3:15/)
  await expect(stage).toContainText("Porei inimizade entre você e a mulher")
  await expect(phone.getByText("Olhe para o telão")).toBeVisible()
  await expect(stage).not.toContainText("Olhe o seu celular")
  await expect(stage).not.toContainText(AUTHOR_PRD)
  await expect(stage).not.toContainText(FORBIDDEN)
  // No painel, a prévia do telão mostra só a referência: o texto fica escondido.
  // A primeira prévia é a do slide atual (a da coluna da direita é o próximo slide).
  const preview = host.locator("[data-surface=projector]").first()
  await expect(preview).toContainText("Gênesis 3:15")
  await expect(preview).not.toContainText("Porei inimizade")
  // O lembrete revela uma palavra por clique e depois tudo.
  const reminder = host.getByText(/Lembrete do versículo/).locator("..")
  await host.getByRole("button", { name: /Lembrar o versículo/ }).click()
  await expect(reminder.locator("span.text-parchment")).toHaveCount(1)
  await host.getByRole("button", { name: "Mostrar tudo" }).click()
  await expect(host.getByRole("button", { name: /Lembrar o versículo/ })).toBeDisabled()

  // Autor (08/12/2026): ao chegar na pista, ela já fica liberada (sem "Liberar pista"): o telão mostra
  // o selo e chama para o celular, e o celular mostra o selo para quebrar. O PRD só depois do selo.
  await gotoScene(host, /Pista 1 do plano/)
  await expect(stage).toContainText("1º selo do trilho")
  await expect(stage).toContainText("Abre depois do versículo Gênesis 3:15")
  await expect(stage).toContainText("Olhe o seu celular")
  await expect(phone.getByText(/É a sua vez/)).toBeVisible()
  await expect(stage).toContainText("Toquem no selo pelo celular")
  await expect(stage).toContainText("0 de 1 já quebraram o selo")
  await expect(phone.locator("body")).not.toContainText(AUTHOR_PRD)
  await tapSeal(phone)
  await expect(phone.getByText(AUTHOR_PRD, { exact: false })).toBeVisible({ timeout: 10_000 })
  // Todos quebraram: o selo do telão abre sozinho com a referência e, desde 03/12/2026 (decisão do autor),
  // o PRD dele. Na prévia do painel, o texto do PRD não aparece (só no ícone "PRD", oculto).
  await expect(stage).not.toContainText("Toquem no selo")
  await expect(stage).toContainText("Gênesis 3:15")
  await expect(host.getByRole("button", { name: /Selo aberto no telão/ }).first()).toBeDisabled()
  await expect(stage).toContainText(AUTHOR_PRD, { timeout: 10_000 })
  await expect(stage).not.toContainText(FORBIDDEN)
  await expect(host.locator("[data-surface=projector]").first()).not.toContainText(AUTHOR_PRD)
})

test.describe("ao vivo com Supabase", () => {
  test.skip(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY, "Supabase não configurado")

  test("dois celulares independentes recebem a pista ao chegar nela e o PRD só depois de quebrar o selo", async ({ browser }) => {
    const host = await (await browser.newContext()).newPage()
    await host.goto("/presenter")
    await host.getByRole("button", { name: "Criar sala ao vivo" }).click()
    await host.waitForURL(/\/presenter\/[A-Z0-9]{6}$/)
    const code = host.url().match(/presenter\/([A-Z0-9]{6})/)![1]

    const phones = await Promise.all([browser.newContext(), browser.newContext()].map(async (c) => (await c).newPage()))
    for (const p of phones) {
      await p.goto(`/join/${code}`)
      await p.getByRole("button", { name: "Entrar" }).click()
    }
    await expect(host.locator("header")).toContainText("2")

    await host.getByRole("button", { name: /Começar a apresentação/ }).click()
    await gotoScene(host, /^\d+\s*Abraão/)
    // Tópico sem ação: os celulares descansam e mandam olhar o telão.
    for (const p of phones) await expect(p.getByText("Olhe para o telão")).toBeVisible({ timeout: 10_000 })

    // Antes de chegar na pista, o servidor não manda o PRD a ninguém.
    const before = await phones[0].evaluate(async (c) => (await fetch(`/api/rooms/${c}/audience`)).text(), code)
    expect(before).not.toContain(AUTHOR_PRD)
    // Ao chegar, a pista já fica liberada (autor, 08/12/2026); o celular mostra o selo, e o PRD só depois de quebrar.
    await gotoScene(host, /Pista 1 do plano/)
    for (const p of phones) await expect(p.getByText(/Toque no selo para quebrar/)).toBeVisible({ timeout: 10_000 })
    await tapSeal(phones[0])
    await expect(phones[0].getByText(AUTHOR_PRD, { exact: false })).toBeVisible({ timeout: 10_000 })
    // Um de dois quebrou: o telão conta e o selo dele continua fechado.
    await expect.poll(async () => (await phones[1].evaluate(async (c) => (await fetch(`/api/rooms/${c}/projector`)).json(), code)).scene?.sealInfo?.opened, { timeout: 10_000 }).toBe(1)
    await tapSeal(phones[1])
    await expect(phones[1].getByText(AUTHOR_PRD, { exact: false })).toBeVisible({ timeout: 10_000 })

    const projector = await phones[1].evaluate(async (c) => (await fetch(`/api/rooms/${c}/projector`)).text(), code)
    expect(projector).not.toMatch(FORBIDDEN)
    expect(projector).not.toContain(AUTHOR_PRD)
    expect(await phones[0].evaluate(async (c) => (await fetch(`/api/rooms/${c}/host`)).status, code)).toBe(403)

    // Confirmações no modal do app (não no confirm() do navegador).
    await host.getByRole("button", { name: /Encerrar/ }).click()
    const endDialog = host.getByRole("alertdialog", { name: "Encerrar a sessão?" })
    await endDialog.getByRole("button", { name: "Encerrar" }).click()
    await expect(endDialog).toBeHidden()
    await expect(host.getByRole("link", { name: /Nova apresentação/ })).toBeVisible()
    await expect(phones[1].getByText("Obrigado por investigar!")).toBeVisible({ timeout: 10_000 })
    await host.getByRole("button", { name: /Apagar sala/ }).click()
    await host.getByRole("alertdialog", { name: "Apagar a sala?" }).getByRole("button", { name: "Apagar sala" }).click()
    await host.waitForURL(/\/presenter$/)
  })

  test("jogo ao vivo: Jogar agora, o celular pontua, Próximo mostra o pódio e o segundo Próximo segue", async ({ browser }) => {
    const host = await (await browser.newContext()).newPage()
    await host.goto("/presenter")
    await host.getByRole("button", { name: "Criar sala ao vivo" }).click()
    await host.waitForURL(/\/presenter\/[A-Z0-9]{6}$/)
    const code = host.url().match(/presenter\/([A-Z0-9]{6})/)![1]
    const phone = await (await browser.newContext()).newPage()
    await phone.goto(`/join/${code}`)
    await phone.getByPlaceholder(/Como quer ser chamado/).fill("Bia")
    await phone.getByRole("button", { name: "Entrar" }).click()
    await expect(host.locator("header")).toContainText("1")

    await host.getByRole("button", { name: /Começar a apresentação/ }).click()
    await gotoScene(host, /^\d+ Noé 🎮/)
    await expect(phone.getByText("Olhe para o telão")).toBeVisible({ timeout: 10_000 })
    await host.getByRole("button", { name: "Jogar agora" }).first().click()
    await phone.getByRole("button", { name: /^Começar/ }).click({ timeout: 10_000 })
    await phone.getByRole("button", { name: "Par de animais" }).first().click()
    const projector = async () => phone.evaluate(async (c) => (await fetch(`/api/rooms/${c}/projector`)).json(), code)
    await expect.poll(async () => (await projector()).scene?.game?.players, { timeout: 10_000 }).toBe(1)
    await host.getByRole("button", { name: /Mostrar pódio/ }).first().click({ timeout: 10_000 })
    await expect.poll(async () => (await projector()).results?.top?.[0]?.name, { timeout: 10_000 }).toBe("Bia")
    await expect(phone.getByText(/Você ficou em 1º/)).toBeVisible({ timeout: 10_000 })
    await host.getByRole("button", { name: /Próxima/ }).click()
    await expect.poll(async () => (await projector()).scene?.overview?.itemId, { timeout: 10_000 }).toBe("diluvio")

    await host.getByRole("button", { name: /Encerrar/ }).click()
    await host.getByRole("alertdialog", { name: "Encerrar a sessão?" }).getByRole("button", { name: "Encerrar" }).click()
    await host.getByRole("button", { name: /Apagar sala/ }).click()
    await host.getByRole("alertdialog", { name: "Apagar a sala?" }).getByRole("button", { name: "Apagar sala" }).click()
    await host.waitForURL(/\/presenter$/)
  })

  test("controle no celular: o QR do painel liga o celular do apresentador; sem o QR, o celular só vê a ajuda", async ({ browser }) => {
    const host = await (await browser.newContext()).newPage()
    await host.goto("/presenter")
    await host.getByRole("button", { name: "Criar sala ao vivo" }).click()
    await host.waitForURL(/\/presenter\/[A-Z0-9]{6}$/)
    const code = host.url().match(/presenter\/([A-Z0-9]{6})/)![1]

    // Sem o convite, o celular não manda na apresentação: vê como entrar.
    const stranger = await (await browser.newContext()).newPage()
    await stranger.goto(`/presenter/${code}?controle=1`)
    await expect(stranger.getByText("ainda não está ligado à sua apresentação")).toBeVisible({ timeout: 10_000 })

    await host.getByRole("button", { name: "Controle no celular" }).click()
    const qr = host.locator("[data-controle-url]")
    await expect(qr).toHaveAttribute("data-controle-url", /\/controle\?t=/, { timeout: 10_000 })
    const url = (await qr.getAttribute("data-controle-url"))!
    expect(url).toContain(`/presenter/${code}/controle?t=`)

    const phone = await (await browser.newContext()).newPage()
    await phone.goto(url)
    await expect(phone).toHaveURL(new RegExp(`/presenter/${code}\\?controle=1$`))
    await expect(phone.getByRole("button", { name: /Começar a apresentação/ }).first()).toBeVisible({ timeout: 10_000 })
    await expect(phone.getByText("ainda não está ligado")).toHaveCount(0)
  })

  test("Minhas notas: o que o apresentador escreve fica salvo na nuvem e nunca vai ao telão", async ({ context }) => {
    const host = await context.newPage()
    await host.goto("/presenter")
    await host.getByRole("button", { name: "Abrir demonstração" }).click()
    await host.waitForURL(/\/presenter\/[A-Z0-9]{6}\?modo=demo/)
    const code = host.url().match(/presenter\/([A-Z0-9]{6})/)![1]
    const projector = await context.newPage()
    await projector.goto(`/projector/${code}?modo=demo`)
    await host.getByRole("button", { name: /Começar a apresentação/ }).click()
    await gotoScene(host, /^\d+ Babel|Torre de Babel/)
    const notes = host.getByRole("textbox", { name: /Minhas notas/ })
    await expect(notes).toBeEnabled({ timeout: 10_000 })
    const mark = `nota-teste-${Date.now()}`
    await notes.fill(mark)
    await expect(host.getByText("Salvo na nuvem")).toBeVisible({ timeout: 10_000 })
    await expect(projector.locator("[data-surface=projector]")).not.toContainText(mark)

    await host.reload()
    await host.getByRole("button", { name: /Começar a apresentação/ }).click({ timeout: 3000 }).catch(() => {})
    await gotoScene(host, /^\d+ Babel|Torre de Babel/)
    await expect(host.getByRole("textbox", { name: /Minhas notas/ })).toHaveValue(mark, { timeout: 10_000 })
    // Limpa a nota de teste.
    await host.getByRole("textbox", { name: /Minhas notas/ }).fill("")
    await expect(host.getByText("Salvo na nuvem")).toBeVisible({ timeout: 10_000 })
  })
})
