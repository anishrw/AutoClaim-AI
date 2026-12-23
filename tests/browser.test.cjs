const { test } = require("node:test")
const assert = require("node:assert/strict")
const { readFile } = require("node:fs/promises")
const { chromium } = require("playwright")

const base = process.env.AUTOCLAIM_URL || "http://127.0.0.1:3000"

async function snapshot(page, name) {
	assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
	if (process.env.SCREENSHOTS) {
		await page.screenshot({ path: process.env.SCREENSHOTS + "/" + name + ".png", fullPage: true })
	}
}

test("the retired analysis route returns no made-up assessment", async () => {
	const response = await fetch(base + "/api/analyze-damage", { method: "POST" })
	assert.equal(response.status, 410)
	assert.match((await response.json()).error, /unavailable/)
})

for (const width of [1280, 375]) {
	test("guest plan, photos, quote, notes and reset at " + width, async (t) => {
		const browser = await chromium.launch({ channel: "chrome", headless: true })
		t.after(() => browser.close())
		const page = await browser.newPage({ viewport: { width, height: 850 } })
		page.setDefaultTimeout(4500)
		const errors = []
		const requests = []
		page.on("pageerror", (error) => errors.push(error.message))
		page.on("request", (request) => {
			if (request.method() !== "GET" || request.url().includes("test-lane"))
				requests.push(request.url())
		})
		await page.addInitScript(() => {
			localStorage.setItem("autoclaim_user", "corrupt")
			window.print = () => {
				window.printRequested = true
			}
		})
		await page.goto(base, { waitUntil: "networkidle" })
		await snapshot(page, "home-" + width)
		await page.getByText("Start my plan").click()
		await page.getByLabel("Location", { exact: true }).fill("test-lane")
		const input = page.locator('input[type="file"]')
		const photo = {
			name: "door.png",
			mimeType: "image/png",
			buffer: await page.locator("h1").screenshot(),
		}
		await input.setInputFiles([
			photo,
			{ name: "bad.txt", mimeType: "text/plain", buffer: Buffer.from("bad") },
		])
		await page.getByRole("alert").filter({ hasText: "bad.txt" }).waitFor()
		// same file object on a second selection
		await input.evaluate((el) => {
			const batch = new DataTransfer()
			batch.items.add(el.files[0])
			el.files = batch.files
			el.dispatchEvent(new Event("change", { bubbles: true }))
		})
		await page.getByText(/already on the list/).waitFor()
		await page.getByRole("button", { name: "Remove door.png" }).click()
		await input.setInputFiles({ ...photo, name: "broken.png", buffer: Buffer.from("bad") })
		await page.getByText(/Couldn’t open/).waitFor()
		await input.setInputFiles(photo)
		await page.getByRole("img", { name: "door.png" }).waitFor()
		const quote = page.getByLabel(/Repair quote/)
		await quote.fill("-80")
		const save = page.getByRole("button", { name: "Download notes" })
		assert.equal(await save.isDisabled(), true)
		await quote.fill("1,234.75")
		await page.getByLabel(/Deductible \(USD\)/).fill("500")
		await page.getByText("$734.75", { exact: true }).waitFor()
		await page.getByRole("checkbox").first().check()
		await page.getByLabel("Call notes").fill("Follow up Friday")
		await snapshot(page, "plan-" + width)
		const download = page.waitForEvent("download")
		await save.click()
		const body = await readFile(await (await download).path(), "utf8")
		for (const part of ["test-lane", "door.png", "$734.75", "[x] What", "Follow up Friday"])
			assert.ok(body.includes(part))
		assert.doesNotMatch(body, /broken.png|bad.txt/)
		await page.getByRole("button", { name: /Print or save PDF with photos/ }).click()
		assert.equal(await page.evaluate(() => window.printRequested), true)
		await page.emulateMedia({ media: "print" })
		await page.locator("pre").waitFor()
		assert.match(await page.locator("pre").textContent(), /Follow up Friday/)
		assert.equal(await page.locator(".previews img").isVisible(), true)
		assert.equal(await save.isVisible(), false)
		await snapshot(page, "print-" + width)
		await page.emulateMedia({ media: "screen" })
		const reset = page.getByText("Clear this plan")
		page.once("dialog", (dialog) => dialog.dismiss())
		await reset.click()
		assert.equal(await quote.inputValue(), "1,234.75")
		page.once("dialog", (dialog) => dialog.accept())
		await reset.click()
		await reset.waitFor({ state: "hidden" })
		assert.equal(await quote.inputValue(), "")
		assert.equal(await page.locator("figure").count(), 0)
		assert.deepEqual(requests, [])
		assert.deepEqual(errors, [])
	})
}

test("saved vehicle choices and a printable partial plan without a quote", async (t) => {
	const browser = await chromium.launch({ channel: "chrome", headless: true })
	t.after(() => browser.close())
	const page = await browser.newPage()
	page.setDefaultTimeout(5000)
	await page.addInitScript(() => {
		localStorage.setItem(
			"autoclaim_user",
			JSON.stringify({
				id: "test",
				vehicles: [{ id: "car", year: "2020", make: "Honda", model: "Civic" }],
			}),
		)
	})
	await page.goto(base + "/scanner")
	await page.locator('datalist option[value="2020 Honda Civic"]').waitFor({ state: "attached" })
	await page.getByLabel("Vehicle").fill("2020 Honda Civic")
	await page.getByLabel("What happened?").fill("A parked car was scratched.")
	await page.emulateMedia({ media: "print" })
	const pdf = await page.pdf({ format: "Letter" })
	assert.equal(pdf.subarray(0, 4).toString(), "%PDF")
	if (process.env.SCREENSHOTS) {
		await require("node:fs/promises").writeFile(process.env.SCREENSHOTS + "/partial.pdf", pdf)
	}
})

test("examples support type searches and empty results", async (t) => {
	const browser = await chromium.launch({ channel: "chrome", headless: true })
	t.after(() => browser.close())
	const page = await browser.newPage({ viewport: { width: 375, height: 850 } })
	page.setDefaultTimeout(5000)
	await page.goto(base + "/community", { waitUntil: "networkidle" })
	const search = page.getByPlaceholder(/Search by vehicle/)
	await search.fill("rear-end collision")
	await page
		.getByText(/2019 Honda Civic/)
		.first()
		.waitFor()
	await snapshot(page, "examples")
	await search.fill("no such damage")
	await page.getByText(/No examples match/).waitFor()
	await search.clear()
	await page
		.getByText(/2019 Honda Civic/)
		.first()
		.waitFor()
})
