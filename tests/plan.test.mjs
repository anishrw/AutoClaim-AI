import { test } from "node:test"
import assert from "node:assert/strict"
import { cents, compare, money, report, emptyNotes, questions } from "../lib/claims/plan.ts"
import { photoIssue, maxBytes, maxPhotos } from "../lib/claims/photos.ts"

test("quotes preserve cents and accept pasted US currency", () => {
	assert.equal(cents(" $1,200.5 "), 120050)
	assert.equal(money(120050), "$1,200.50")
	assert.equal(compare("0.30", "0.10").above, 20)
})
test("unknown and malformed amounts never create a comparison", () => {
	for (const bad of ["", " ", "0.001", "1,00", "-5", "3e2", "1foo", "Infinity", "10000000"]) {
		assert.equal(compare("1000", bad), null)
		assert.equal(compare(bad, "500"), null)
	}
})
test("the deductible portion stops at the repair amount", () => {
	assert.equal(compare("1200", "0").above, 120000)
	assert.equal(compare("500", "500").above, 0)
	assert.deepEqual(compare("100", "500"), { repair: 10000, threshold: 50000, share: 10000, above: 0 })
})
test("a partial report preserves notes without inventing a payment", () => {
	const result = report({ ...emptyNotes, call: "Ask Jo", quote: "425" }, ["door.jpg"], [questions[0]])
	for (const part of [
		"Ask Jo",
		"door.jpg",
		"[x] What",
		"[ ] Does",
		"Deductible: Unknown",
		"No claim submitted",
	])
		assert.ok(result.includes(part))
	assert.doesNotMatch(result, /Above deductible|Assumes the full/)
	assert.match(report(emptyNotes, [], []), /No photos selected/)
	const filled = report(
		{
			...emptyNotes,
			location: "Main St",
			vehicle: "2020 Civic",
			date: "2025-08-01",
			incident: "Dent",
			quote: "750",
			deductible: "500",
		},
		["bumper.jpg"],
		questions,
	)
	for (const part of ["Main St", "2020 Civic", "2025-08-01", "Dent", "Assumes the full"])
		assert.ok(filled.includes(part))
	assert.match(
		report({ ...emptyNotes, quote: "700", deductible: "500" }, [], []),
		/Above deductible: \$200.00/,
	)
})
test("photo limits apply across batches and ignore duplicate selections", () => {
	const file = new File(["content"], "view.jpg", { type: "image/jpeg" })
	assert.equal(photoIssue(file, []), null)
	assert.match(photoIssue(file, [file]), /already/)
	assert.match(photoIssue(file, Array(maxPhotos).fill(file)), /Limit/)
	assert.match(photoIssue(new File([], "x.png", { type: "image/png" }), []), /nonempty/)
	assert.match(photoIssue(new File(["x"], "x.svg", { type: "image\/svg\+xml" }), []), /JPG/)
	assert.match(photoIssue({ type: file.type, size: maxBytes + 1 }, []), /10 MB/)
})
