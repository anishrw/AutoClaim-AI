const { test } = require("node:test")
const assert = require("node:assert/strict")
const { chromium } = require("playwright")
const { readFile } = require("node:fs/promises")
const { createHash } = require("node:crypto")
const base = process.env.AUTOCLAIM_URL || "http://127.0.0.1:3000"

// AutoDamageIQ validation set, VehiDE origin, CC BY 4.0
const samples = {
	dent: [
		"vehide_10012020_102706image823677",
		"8b6d262dfa6b27fac985c8d379cd7de5b969b096a51d49527f273aa02c70e706",
	],
	glass: [
		"vehide_22102020_141117image857323",
		"571db43611f8829d84ccd9f09b62b1f0b02b4fce2f2989327aee1e0357d68cdf",
	],
	miss: [
		"vehide_02012020_082351image2366",
		"4f86a19a5cf1174e04919fbf3c0b3720ec13ffeea8a598e58f1f089f61c0147d",
	],
}

async function photo(name) {
	const [id, hash] = samples[name]
	const file = id + ".jpg"
	const buffer = process.env.DAMAGE_FIXTURES
		? await readFile(process.env.DAMAGE_FIXTURES + "/" + file)
		: Buffer.from(
				await (
					await fetch(
						"https://huggingface.co/datasets/tugberkkalay/autodamageiq-vehicle-damage-dataset/resolve/main/images/val/" +
							file,
					)
				).arrayBuffer(),
			)
	assert.equal(createHash("sha256").update(buffer).digest("hex"), hash)
	return { name: name + ".jpg", mimeType: "image/jpeg", buffer }
}

async function open(t, width) {
	const browser = await chromium.launch({ channel: "chrome" })
	t.after(() => browser.close())
	const page = await browser.newPage({ viewport: { width, height: 840 } })
	page.setDefaultTimeout(30000)
	const unexpected = []
	page.on("request", (r) => {
		if (
			r.method() !== "GET" ||
			(r.url().startsWith("http") && new URL(r.url()).origin !== new URL(base).origin)
		)
			unexpected.push(r.url())
	})
	page.on("pageerror", (e) => unexpected.push(e.message))
	t.after(() => assert.deepEqual(unexpected, []))
	await page.goto(base + "/scanner#photos", { waitUntil: "networkidle" })
	return page
}

async function scan(page, name) {
	await page.locator('input[type="file"]').setInputFiles(await photo(name))
	await page.getByText("Check damage with AI").click()
	await page.locator('img[alt^="Review "]').first().waitFor()
}

test("real dent, user-confirmed scope, export and stale result cleanup", async (t) => {
	const page = await open(t, 375)
	await page.getByLabel(/Repair quote/).fill("905")
	await scan(page, "dent")
	const panel = page.locator("#photos")
	await panel
		.getByText(/Possible dent/)
		.first()
		.waitFor()
	const finding = panel.getByRole("button", { name: /Possible dent/ }).first()
	await finding.click()
	assert.equal(await finding.getAttribute("aria-pressed"), "true")
	await finding.click()
	const repair = page.getByLabel(/Which repair/)
	await repair.selectOption({ label: "Small metal dent • paint intact" })
	assert.equal(await panel.getByText(/\$150/).count(), 0)
	await page.getByLabel(/Vehicle make/).selectOption("Honda")
	await panel.getByText("$150 – $500").waitFor()
	assert.equal(await page.getByLabel(/Repair quote/).inputValue(), "905")
	assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
	if (process.env.SCREENSHOTS)
		await panel.screenshot({ path: process.env.SCREENSHOTS + "/vision-mobile.png" })
	const save = page.waitForEvent("download")
	await page.getByText("Download notes").click()
	const text = await readFile(await (await save).path(), "utf8")
	assert.match(text, /Agnelli Bodyworks/)
	assert.match(text, /paintless-dent-repair-cost/)
	await page.getByLabel("Vehicle", { exact: true }).fill("Another car")
	assert.doesNotMatch(await page.locator("pre").textContent(), /Agnelli/)
	await page.getByRole("button", { name: "Remove dent.jpg" }).click()
	assert.doesNotMatch(await page.locator("pre").textContent(), /Agnelli/)
	await scan(page, "miss")
	await page.getByText(/No supported repair range/).waitFor()
	assert.equal(await repair.count(), 0)
})

test("glass is priced separately and only after confirmation", async (t) => {
	const page = await open(t, 1280)
	await scan(page, "glass")
	await page.getByLabel(/Which repair/).selectOption("Side window replacement")
	await page.locator("#photos").getByText("$165 – $558").waitFor()
	if (process.env.SCREENSHOTS)
		await page.locator("#photos").screenshot({ path: process.env.SCREENSHOTS + "/vision-desktop.png" })
	await page.getByLabel(/Which repair/).selectOption("")
	assert.doesNotMatch(await page.locator("pre").textContent(), /Glass.net/)
})

test("model failure keeps notes and never inserts an estimate", async (t) => {
	const page = await open(t, 375)
	await page.route("**/*.onnx", (r) => r.abort())
	await page.getByLabel("Location", { exact: true }).fill("Saved location")
	await page.locator('input[type="file"]').setInputFiles(await photo("dent"))
	await page.getByText("Check damage with AI").click()
	await page.getByText(/couldn’t finish/).waitFor()
	assert.match(await page.locator("pre").textContent(), /Saved location/)
	assert.equal(await page.getByLabel(/Which repair/).count(), 0)
	await page.unroute("**/*.onnx")
	await page.getByText("Retry photo check").click()
	await page
		.getByText(/Possible dent/)
		.first()
		.waitFor()
})
