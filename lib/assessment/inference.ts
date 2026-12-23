import type { InferenceSession } from "onnxruntime-web"
import { channels, detect, fit, side } from "./detect"

const runtime = "/assessment/ort.wasm.min.mjs"
const model = "/assessment/8ce4fd14a2bdfde54dda0aab3ebc1f8b58e23ce1f5d6429337e4675338b4e75c.onnx"

async function start() {
	const ort: typeof import("onnxruntime-web") = await import(/* webpackIgnore: true */ runtime)
	ort.env.wasm.wasmPaths = new URL("/assessment/", location.origin).href
	ort.env.wasm.numThreads = 1
	ort.env.wasm.proxy = true
	const session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] })
	return { session, Tensor: ort.Tensor }
}

let pending: ReturnType<typeof start> | undefined

async function prepare(file: File) {
	const bitmap = await createImageBitmap(file)
	try {
		const frame = fit(bitmap.width, bitmap.height)
		const canvas = document.createElement("canvas")
		canvas.width = canvas.height = side
		const ctx = canvas.getContext("2d")
		if (!ctx) throw Error("Canvas unavailable")
		ctx.fillStyle = "rgb(114,114,114)"
		ctx.fillRect(0, 0, side, side)
		ctx.drawImage(bitmap, frame.x, frame.y, frame.w, frame.h)
		return { frame, input: channels(ctx.getImageData(0, 0, side, side).data) }
	} finally {
		bitmap.close()
	}
}

export async function assess(file: File) {
	// reuse the loaded weights across angles and plans
	pending ??= start().catch((error) => {
		pending = undefined
		throw error
	})
	const { session, Tensor } = await pending
	const { frame, input } = await prepare(file)
	const result: InferenceSession.OnnxValueMapType = await session.run({
		images: new Tensor("float32", input, [1, 3, side, side]),
	})
	const output = result.output0
	if (output.type !== "float32" || output.dims.join(",") !== "1,10,8400")
		throw Error("Unexpected model output")
	return detect(output.data as Float32Array, frame)
}
