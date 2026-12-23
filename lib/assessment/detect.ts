export const kinds = ["Dent", "Scratch", "Crack", "Shattered glass", "Broken lamp", "Flat tire"] as const
export type Damage = (typeof kinds)[number]
export interface Finding {
	kind: Damage
	score: number
	left: number
	top: number
	right: number
	bottom: number
}

export const side = 640
const predictions = 8400
const pixels = side * side

export function fit(width: number, height: number) {
	const scale = side / Math.max(width, height)
	const w = Math.round(width * scale)
	const h = Math.round(height * scale)
	if (!w || !h) throw Error("Invalid photo dimensions")
	return { w, h, x: Math.floor((side - w) / 2), y: Math.floor((side - h) / 2) }
}

export function channels(rgba: Uint8ClampedArray) {
	if (rgba.length !== pixels * 4) throw Error("Unexpected photo size")
	const input = new Float32Array(3 * pixels)
	// one plane per color, no alpha
	for (let i = 0; i < pixels; i++) {
		input[i] = rgba[i * 4] / 255
		input[pixels + i] = rgba[i * 4 + 1] / 255
		input[2 * pixels + i] = rgba[i * 4 + 2] / 255
	}
	return input
}

function area(box: Finding) {
	return (box.right - box.left) * (box.bottom - box.top)
}

function overlap(a: Finding, b: Finding) {
	const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
	const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
	const shared = width * height
	return shared / (area(a) + area(b) - shared)
}

function fraction(value: number) {
	return Math.max(0, Math.min(1, value))
}

export function detect(data: Float32Array, frame: ReturnType<typeof fit>) {
	if (data.length !== (4 + kinds.length) * predictions) throw Error("Unexpected detector output")
	const candidates: Finding[] = []
	for (let i = 0; i < predictions; i++) {
		let best = 0
		let score = 0
		for (let label = 0; label < kinds.length; label++) {
			const value = data[(4 + label) * predictions + i]
			if (value > score) {
				score = value
				best = label
			}
		}
		// class floors from the pinned export's labels.json
		if (score < (best >= 4 ? 0.6 : 0.1) || score > 1) continue
		const x = data[i] - frame.x
		const y = data[predictions + i] - frame.y
		const w = data[2 * predictions + i] / 2
		const h = data[3 * predictions + i] / 2
		const box = {
			kind: kinds[best],
			score,
			left: fraction((x - w) / frame.w),
			top: fraction((y - h) / frame.h),
			right: fraction((x + w) / frame.w),
			bottom: fraction((y + h) / frame.h),
		}
		if (box.left < box.right && box.top < box.bottom) candidates.push(box)
	}
	// keep the strongest overlapping box for each damage type
	const kept: Finding[] = []
	for (const box of candidates.sort((a, b) => b.score - a.score)) {
		if (!kept.some((other) => other.kind === box.kind && overlap(box, other) > 0.45)) kept.push(box)
	}
	return kept
}
