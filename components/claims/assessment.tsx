"use client"

import { useEffect, useRef, useState } from "react"
import { ScanLine } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Finding } from "@/lib/assessment/detect"
import { assess } from "@/lib/assessment/inference"
import { choices, dollars, estimate, makes } from "@/lib/assessment/pricing"

function Evidence({ file, boxes }: { file: File; boxes: Finding[] }) {
	const [src, setSrc] = useState("")
	const [focus, setFocus] = useState<number | null>(null)
	useEffect(() => {
		const url = URL.createObjectURL(file)
		setSrc(url)
		return () => URL.revokeObjectURL(url)
	}, [file])
	return (
		<figure className="min-w-0">
			<div className="relative">
				{src && <img src={src} alt={"Review " + file.name} className="w-full rounded-lg" />}
				{boxes.map((box, index) => (
					<span
						key={index}
						hidden={focus !== null && focus !== index}
						className="absolute border-2 border-amber-300 ring-1 ring-black"
						style={{
							left: box.left * 100 + "%",
							top: box.top * 100 + "%",
							width: (box.right - box.left) * 100 + "%",
							height: (box.bottom - box.top) * 100 + "%",
						}}
					>
						<span className="absolute left-0 top-0 bg-amber-300 text-black text-xs font-bold px-1">
							{index + 1}
						</span>
					</span>
				))}
			</div>
			<figcaption className="mt-2 break-words text-sm">
				<strong>{file.name}</strong>
				{boxes.length === 0 && <p>No clear match. Try a closer, well-lit angle.</p>}
				{boxes.map((box, i) => (
					<button
						type="button"
						aria-pressed={focus === i}
						className="block text-left py-2 underline underline-offset-4 aria-pressed:bg-amber-100"
						key={i}
						onClick={() => setFocus(focus === i ? null : i)}
					>
						{i + 1}. Possible {box.kind.toLowerCase()}
						{box.score < 0.5 && " · weak signal"}
					</button>
				))}
			</figcaption>
		</figure>
	)
}

interface Props {
	files: File[]
	onSummary: (text: string) => void
	vehicle: string
}

export function Assessment({ files, onSummary, vehicle }: Props) {
	const [results, setResults] = useState<Finding[][]>([])
	const [progress, setProgress] = useState("")
	const [error, setError] = useState(false)
	const [scope, setScope] = useState("")
	const [make, setMake] = useState("")
	const cancel = useRef(false)
	const damage = Array.from(new Set(results.flat().map((box) => box.kind)))
	const options = choices(damage)
	const range = estimate(damage, scope, make)
	const needsMake = options.some((option) => option.title === scope && option.ranges.length > 1)
	const amount = range ? dollars(range.low) + " – " + dollars(range.high) : ""
	const summary = range
		? [
				"Confirmed repair scope • Austin area, USD",
				range.scope + " (" + range.vehicle + ")",
				amount,
				range.source + " • " + range.url,
				"Planning range for one repair only. Other damage excluded. No shop quote or coverage decision.",
			].join("\n")
		: ""

	useEffect(() => {
		setMake("")
		setScope("")
	}, [vehicle])
	useEffect(() => {
		onSummary(summary)
	}, [summary, onSummary])
	useEffect(() => {
		cancel.current = false
		return () => {
			cancel.current = true
		}
	}, [])

	async function run() {
		setError(false)
		const next: Finding[][] = []
		try {
			// one photo at a time to keep memory down on phones
			for (const file of files) {
				setProgress("Checking photo " + (next.length + 1) + " of " + files.length + "…")
				next.push(await assess(file))
				if (cancel.current) return
			}
			setResults(next)
		} catch {
			setError(true)
		} finally {
			setProgress("")
		}
	}

	return (
		<div className="space-y-4 border-t pt-5">
			<h3 className="text-lg font-bold">AI damage check</h3>
			<p className="text-sm text-slate-600">
				Check visible damage on this device. The first check downloads about 35 MB. Your pictures stay
				here. This research preview can miss damage or flag reflections.
			</p>
			{!results.length && (
				<Button
					disabled={!!progress}
					onClick={run}
					className="w-full h-12 bg-red-600 hover:bg-red-700"
				>
					<ScanLine className="mr-2" size={20} />
					<span role="status">
						{progress || (error ? "Retry photo check" : "Check damage with AI")}
					</span>
				</Button>
			)}
			{error && (
				<p role="alert">
					The photo check couldn’t finish. Check your connection and try a single JPG or PNG in a
					recent browser. Your notes are still available.
				</p>
			)}
			{results.length > 0 && (
				<>
					<p className="text-sm">
						Select a finding to isolate its box. Select it again to see all boxes. A missed area
						doesn’t mean your car is undamaged or safe to drive.
					</p>
					<div className={results.length > 1 ? "grid sm:grid-cols-2 gap-4" : "max-w-md mx-auto"}>
						{results.map((boxes, i) => (
							<Evidence key={i} file={files[i]} boxes={boxes} />
						))}
					</div>
					{options.length === 0 ? (
						<p role="status" className="rounded-xl bg-amber-50 p-4">
							No supported repair range for these findings. Request an inspection and enter the
							shop quote below.
						</p>
					) : (
						<div className="rounded-xl bg-slate-100 p-4 space-y-4">
							<h3 className="font-bold">Austin-area repair range</h3>
							<p className="text-sm">
								Confirm one visible repair across these photos. Don’t select a match if you’re
								unsure. Multiple angles are never added together. The guide covers bodywork
								and glass only. Ask a shop about lamps, tires and structural damage.
							</p>
							<label className="block text-sm font-semibold">
								Which repair matches the damage?
								<select
									value={scope}
									onChange={(e) => setScope(e.target.value)}
									className="block mt-2 w-full p-3 rounded-lg border bg-white text-base font-normal"
								>
									<option value="">Unsure or no match</option>
									{options.map((option) => (
										<option key={option.title}>{option.title}</option>
									))}
								</select>
							</label>
							{needsMake && (
								<label className="block text-sm font-semibold">
									Vehicle make or listed model
									<select
										value={make}
										onChange={(e) => setMake(e.target.value)}
										className="block mt-2 w-full p-3 rounded-lg border bg-white text-base font-normal"
									>
										<option value="">Unknown or unlisted</option>
										{makes.map((name) => (
											<option key={name}>{name}</option>
										))}
									</select>
								</label>
							)}
							{needsMake && !make && (
								<p className="text-sm">
									Select a listed vehicle to see the guide’s range. For other makes, ask a
									shop.
								</p>
							)}
							{range && (
								<div role="status" className="space-y-2">
									<p>
										{range.scope} · {range.vehicle}
									</p>
									<p className="text-2xl font-bold text-teal-800">{amount}</p>
									<a
										href={range.url}
										target="_blank"
										rel="noreferrer"
										className="text-sm underline"
									>
										Source: {range.source} · Austin area, USD
									</a>
									<p className="text-sm">
										One repair only. Other damage is excluded. Parts, hidden damage and
										sensor calibration can change the cost. Ask a shop for a written quote
										before using the deductible calculator.
									</p>
									<p className="text-sm font-semibold">
										Included in your notes and printout.
									</p>
								</div>
							)}
						</div>
					)}
				</>
			)}
		</div>
	)
}
