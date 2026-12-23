"use client"

import { useEffect, useState } from "react"
import { Camera, ClipboardList, Download, Phone, Receipt, LockKeyhole, Printer } from "lucide-react"
import { Header } from "@/components/claims/header"
import { Assessment } from "@/components/claims/assessment"
import { Photos } from "@/components/claims/photos"
import { Amount, Breakdown } from "@/components/claims/costs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { cents, emptyNotes, questions, report, type ClaimNotes } from "@/lib/claims/plan"

const steps = [
	{ id: "incident", title: "Incident details", icon: ClipboardList },
	{ id: "photos", title: "Damage photos", icon: Camera },
	{ id: "costs", title: "Repair costs", icon: Receipt },
	{ id: "call", title: "Insurer call", icon: Phone },
]

function Section({ index, children }: { index: number; children: React.ReactNode }) {
	const { id, title, icon: Icon } = steps[index]
	return (
		<section
			id={id}
			className="scroll-mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5"
		>
			<h2 className="flex gap-3 items-center text-xl font-bold">
				<Icon className="text-red-700" />
				{title}
			</h2>
			{children}
		</section>
	)
}

function download(text: string) {
	// local text only, no upload or photo metadata
	const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }))
	const link = document.createElement("a")
	link.href = url
	link.download = "auto-claim-notes.txt"
	link.click()
	setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function ScannerPage() {
	const { user } = useAuth()
	const [notes, setNotes] = useState(emptyNotes)
	const [files, setFiles] = useState<File[]>([])
	const [done, setDone] = useState<string[]>([])
	const [revision, setRevision] = useState(0)
	const [assessment, setAssessment] = useState("")
	const [batch, setBatch] = useState(0)
	function updatePhotos(next: React.SetStateAction<File[]>) {
		setFiles(next)
		setBatch((value) => value + 1)
		setAssessment("")
	}
	const summary =
		report(
			notes,
			files.map((file) => file.name),
			done,
		) + (assessment ? "\n\n" + assessment : "")
	const dirty = files.length > 0 || done.length > 0 || Object.values(notes).some(Boolean)
	const invalid = [notes.quote, notes.deductible].some((value) => value !== "" && cents(value) === null)

	useEffect(() => {
		if (!dirty) return
		// a refresh would lose the local draft
		function warn(event: BeforeUnloadEvent) {
			event.preventDefault()
			event.returnValue = true
		}
		window.addEventListener("beforeunload", warn)
		return () => window.removeEventListener("beforeunload", warn)
	}, [dirty])

	function update(field: keyof ClaimNotes, value: string) {
		setNotes((prev) => ({ ...prev, [field]: value }))
	}

	function clear() {
		if (!window.confirm("Clear all notes, photos and checked questions from this tab?")) return
		setNotes(emptyNotes)
		updatePhotos([])
		setDone([])
		setRevision((value) => value + 1)
	}

	return (
		<div className="planner min-h-screen bg-slate-50 text-slate-900">
			<Header />
			<main className="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-12">
				<pre className="hidden print:block font-sans whitespace-pre-wrap break-words leading-relaxed">
					{invalid ? "Correct the repair amounts before printing." : summary}
				</pre>
				<h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Your claim planner</h1>
				<p className="mt-2 mb-7 text-slate-600">
					Start anywhere. All fields are optional. Nothing is filed or sent to an insurer.
				</p>
				<nav className="lg:hidden mb-6 flex gap-2 flex-wrap text-sm" aria-label="Jump to">
					{steps.map(({ id, title }) => (
						<a key={id} href={"#" + id} className="bg-white rounded-lg border p-2">
							{title}
						</a>
					))}
					<a className="bg-slate-900 text-white rounded-lg p-2" href="#save">
						Save notes ↓
					</a>
				</nav>
				<div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
					<div className="min-w-0 space-y-5">
						<Section index={0}>
							<div className="grid sm:grid-cols-2 gap-4">
								<label>
									Vehicle
									<Input
										list="vehicles"
										placeholder="Year, make and model"
										value={notes.vehicle}
										onChange={(e) => update("vehicle", e.target.value)}
									/>
									<datalist id="vehicles">
										{user?.vehicles?.map((v) => (
											<option key={v.id} value={[v.year, v.make, v.model].join(" ")} />
										))}
									</datalist>
								</label>
								<label className="min-w-0">
									Incident date
									<Input
										type="date"
										value={notes.date}
										onChange={(e) => update("date", e.target.value)}
									/>
								</label>
							</div>
							<label className="block">
								Location
								<Input
									placeholder="Street or nearest intersection"
									value={notes.location}
									onChange={(e) => update("location", e.target.value)}
								/>
							</label>
							<label className="block">
								What happened?
								<Textarea
									rows={4}
									value={notes.incident}
									onChange={(e) => update("incident", e.target.value)}
									placeholder="Time, what you saw and any visible damage. Leave out sensitive ID or payment details."
								/>
							</label>
						</Section>
						<Section index={1}>
							<Photos key={revision} files={files} update={updatePhotos} />
							{files.length > 0 && (
								<Assessment
									vehicle={notes.vehicle}
									key={batch}
									files={files}
									onSummary={setAssessment}
								/>
							)}
						</Section>
						<Section index={2}>
							<p>
								Use a written repair quote and the deductible for this coverage from your
								policy. The deductible is the part of a covered loss you pay.
							</p>
							<div className="grid sm:grid-cols-2 gap-4">
								<Amount
									label="Repair quote"
									value={notes.quote}
									change={(value) => update("quote", value)}
								/>
								<Amount
									label="Deductible"
									value={notes.deductible}
									change={(value) => update("deductible", value)}
								/>
							</div>
							<Breakdown quote={notes.quote} deductible={notes.deductible} />
						</Section>
						<Section index={3}>
							<p>
								Use the claims number on your insurance card or your insurer’s official app.
								Check off questions as you get answers.
							</p>
							{questions.map((question) => (
								<label key={question} className="flex items-start gap-3 cursor-pointer">
									<input
										type="checkbox"
										className="mt-1 size-5 shrink-0 accent-teal-700"
										checked={done.includes(question)}
										onChange={(e) =>
											setDone(
												e.target.checked
													? [...done, question]
													: done.filter((q) => q !== question),
											)
										}
									/>
									{question}
								</label>
							))}
							<label className="block">
								Call notes
								<Textarea
									rows={4}
									placeholder="Date, representative, claim reference and next steps"
									value={notes.call}
									onChange={(e) => update("call", e.target.value)}
								/>
							</label>
						</Section>
					</div>
					<aside
						id="save"
						className="lg:sticky lg:top-5 bg-slate-950 text-white rounded-2xl p-6 space-y-5"
					>
						<h2 className="font-bold text-xl">Your notes</h2>
						<nav className="space-y-1">
							{steps.map(({ id, title, icon: Icon }, index) => (
								<a
									key={id}
									href={"#" + id}
									className="flex items-center gap-3 py-2 text-sm hover:underline"
								>
									<Icon size={17} className="text-red-300" />
									{title}
									<span className="ml-auto text-slate-300">
										{
											[
												notes.incident.trim() ? "Added" : "",
												files.length,
												invalid
													? "Check"
													: notes.quote && notes.deductible
														? "Ready"
														: "",
												done.length + "/" + questions.length,
											][index]
										}
									</span>
								</a>
							))}
						</nav>
						<div className="border-t border-slate-700 pt-4 text-sm text-slate-300">
							<LockKeyhole className="inline mr-2" size={16} />
							Only in this tab. Download before leaving. Your text file lists photo names, so
							keep the images separately.
						</div>
						<Button
							className="w-full bg-red-600 hover:bg-red-700 h-12"
							disabled={invalid}
							onClick={() => download(summary)}
						>
							<Download className="mr-2" size={18} />
							Download notes
						</Button>
						<Button
							variant="outline"
							className="w-full text-slate-900 h-12"
							disabled={invalid}
							onClick={() => window.print()}
						>
							<Printer className="mr-2" size={18} />
							Print or save PDF{files.length > 0 && " with photos"}
						</Button>
						{invalid && (
							<a className="block underline" href="#costs">
								Fix or clear the invalid amount first
							</a>
						)}
						{dirty && (
							<button type="button" className="w-full text-sm underline" onClick={clear}>
								Clear this plan
							</button>
						)}
					</aside>
				</div>
			</main>
		</div>
	)
}
