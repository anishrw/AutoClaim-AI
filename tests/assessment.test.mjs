import { test } from "node:test"
import assert from "node:assert/strict"
import { channels, detect, fit, side } from "../lib/assessment/detect.ts"
import { choices, dollars, estimate, repairs } from "../lib/assessment/pricing.ts"

test("normalize RGB and letterbox wide and tall photos without stretching", () => {
	assert.deepEqual(fit(1600, 800), { w: 640, h: 320, x: 0, y: 160 })
	assert.deepEqual(fit(400, 800), { w: 320, h: 640, x: 160, y: 0 })
	assert.throws(() => fit(0, 10))
	assert.throws(() => channels(new Uint8ClampedArray()))
	const size = side * side
	const rgba = new Uint8ClampedArray(size * 4)
	rgba.set([255, 0, 128, 255])
	const data = channels(rgba)
	assert.equal(data[0], 1)
	assert.equal(data[size], 0)
	assert.equal(data[2 * size], Math.fround(128 / 255))
})

test("reject bad output and suppress duplicate boxes, padding and weak lamp signals", () => {
	const frame = fit(640, 320)
	assert.throws(() => detect(new Float32Array(), frame))
	const data = new Float32Array(10 * 8400)
	assert.deepEqual(detect(data, frame), [])
	function box(index, y, label, score) {
		;[320, y, 320, 160].forEach((value, row) => (data[row * 8400 + index] = value))
		data[(4 + label) * 8400 + index] = score
	}
	box(0, 320, 0, 0.9)
	box(1, 320, 0, 0.4)
	box(2, 320, 1, 0.8)
	box(3, 320, 4, 0.5)
	box(4, 320, 5, 0.7)
	box(5, 10, 2, 0.9)
	const results = detect(data, frame)
	assert.deepEqual(
		results.map((r) => r.kind),
		["Dent", "Scratch", "Flat tire"],
	)
	assert.equal(results[0].left, 0.25)
	assert.equal(results[0].bottom, 0.75)
})

test("only a matching repair scope and supported make produce a body range", () => {
	const dent = repairs[0].title
	assert.equal(estimate([], dent, "Honda"), null)
	assert.equal(estimate(["Scratch"], dent, "Honda"), null)
	assert.equal(estimate(["Dent"], dent, "Other"), null)
	assert.deepEqual(choices(["Flat tire", "Broken lamp"]), [])
	assert.equal(estimate(["Dent"], dent, "Honda").low, 150)
	assert.equal(estimate(["Dent", "Dent"], dent, "Honda").high, 500)
	assert.equal(estimate(["Scratch"], repairs[1].title, "BMW").high, 2200)
	assert.equal(estimate(["Crack"], repairs[2].title, "Tesla").low, 1000)
	assert.equal(estimate(["Shattered glass"], "Side window replacement", "").high, 558)
	assert.equal(dollars(1200), "$1,200")
})
