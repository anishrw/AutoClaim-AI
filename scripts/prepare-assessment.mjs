import { createHash } from "node:crypto"
import { mkdir, readFile, copyFile, writeFile } from "node:fs/promises"

const dir = "public/assessment"
const model = "sosa123454321/cekicin-damage-yolo11m-neg-onnx"
const revision = "ee27c2556a5c873ce2ff959eb7e491bad60c23a8"
const digest = "8ce4fd14a2bdfde54dda0aab3ebc1f8b58e23ce1f5d6429337e4675338b4e75c"
const path = dir + "/" + digest + ".onnx"

function valid(bytes) {
	return createHash("sha256").update(bytes).digest("hex") === digest
}

await mkdir(dir, { recursive: true })
for (const name of ["ort.wasm.min.mjs", "ort-wasm-simd-threaded.wasm", "ort-wasm-simd-threaded.mjs"]) {
	await copyFile("node_modules/onnxruntime-web/dist/" + name, dir + "/" + name)
}

// pinned weights, fetched once before serving any photos
const cached = await readFile(path).catch(() => null)
if (!cached || !valid(cached)) {
	const response = await fetch(
		"https://huggingface.co/" + model + "/resolve/" + revision + "/model_quant.onnx",
		{ signal: AbortSignal.timeout(120000) },
	)
	if (!response.ok) throw Error("Model download failed: " + response.status)
	const bytes = new Uint8Array(await response.arrayBuffer())
	if (!valid(bytes)) throw Error("Unexpected model checksum")
	await writeFile(path, bytes)
}
