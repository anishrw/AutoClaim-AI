export interface ClaimNotes {
	vehicle: string
	date: string
	location: string
	incident: string
	quote: string
	deductible: string
	call: string
}

export const emptyNotes: ClaimNotes = {
	vehicle: "",
	date: "",
	location: "",
	incident: "",
	quote: "",
	deductible: "",
	call: "",
}

export const questions = [
	"What is my reporting deadline, and what documents do you need?",
	"Does my policy cover this damage, and which deductible applies?",
	"Do I need an inspection or approval before repairs?",
	"Are towing or a rental covered? What limits apply?",
]

export function cents(raw: string): number | null {
	// no rounding or partial matches on a pasted quote
	const value = raw.trim()
	if (!/^\$?(?:\d{1,7}|\d{1,3},\d{3}|\d,\d{3},\d{3})(?:\.\d{1,2})?$/.test(value)) return null
	const [dollars, fraction = ""] = value.replace(/[$,]/g, "").split(".")
	return Number(dollars) * 100 + Number(fraction.padEnd(2, "0"))
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export function money(amount: number) {
	return currency.format(amount / 100)
}

export function compare(quote: string, deductible: string) {
	const repair = cents(quote)
	const threshold = cents(deductible)
	// missing policy details aren't a zero deductible
	if (repair === null || threshold === null) return null
	const share = Math.min(repair, threshold)
	return { repair, threshold, share, above: repair - share }
}

export function report(notes: ClaimNotes, photos: string[], completed: string[]) {
	const cost = compare(notes.quote, notes.deductible)
	return [
		"AutoClaim | Personal notes • No claim submitted",
		"Vehicle: " + (notes.vehicle.trim() || "Unknown"),
		"Date: " + (notes.date || "Unknown"),
		"Location: " + (notes.location.trim() || "Unknown"),
		"What happened: " + (notes.incident.trim() || "No notes"),
		"",
		"Photo checklist (originals kept separately):",
		...(photos.length ? photos.map((name) => "- " + name) : ["No photos selected"]),
		"",
		"Repair quote: " + (notes.quote.trim() || "Unknown"),
		"Deductible: " + (notes.deductible.trim() || "Unknown"),
		...(cost
			? [
					"Within deductible: " + money(cost.share),
					"Above deductible: " + money(cost.above),
					"Assumes the full repair is covered and one deductible applies. Actual payment depends on your policy and insurer.",
				]
			: []),
		"",
		"Questions for my insurer",
		...questions.map((q) => (completed.includes(q) ? "[x] " : "[ ] ") + q),
		"Call notes: " + (notes.call.trim() || "None"),
	].join("\n")
}
