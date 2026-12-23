import Link from "next/link"
import { Header } from "@/components/claims/header"

export default function AboutPage() {
	return (
		<div className="min-h-screen bg-slate-50 text-slate-900">
			<Header />
			<main className="max-w-2xl mx-auto px-5 py-12 space-y-6 leading-relaxed">
				<h1 className="text-4xl font-bold">About AutoClaim</h1>
				<p>
					AutoClaim began as a project for the 2025 State Farm Hackathon. This independent prototype
					helps you prepare for a conversation with your insurer. It cannot file a claim or confirm
					coverage.
				</p>
				<h2 className="text-2xl font-bold">How does the photo check work?</h2>
				<p>
					The optional{" "}
					<a
						className="underline"
						href="https://huggingface.co/sosa123454321/cekicin-damage-yolo11m-neg-onnx"
					>
						Çekicin YOLO11m detector
					</a>{" "}
					runs on your device. This noncommercial research preview can mistake reflections for
					damage, miss damage and confuse parts. It cannot see behind panels. A driver confirms the
					repair scope before seeing a published Austin-area range. No prices come from model
					scores.
				</p>
				<h2 className="text-2xl font-bold">Where does my information go?</h2>
				<p>
					The planner keeps notes and photo previews in this tab. Download your notes before you
					leave. The file contains your text and photo names. Keep your original photos separately
					and protect your download on shared devices.
				</p>
				<p>
					Optional accounts use Firebase. Profile information and saved vehicles are cached in your
					browser. Signing in does not save your plan. The examples are fictional.
				</p>
				<h2 className="text-2xl font-bold">What should I check?</h2>
				<p>
					Ask your insurer about deadlines, deductibles, exclusions and limits. For more background,
					see the{" "}
					<a
						className="underline"
						href="https://www.tdi.texas.gov/blog/file-an-insurance-claim.html"
					>
						Texas Department of Insurance claims guide
					</a>
					.
				</p>
				<Link className="inline-block font-semibold text-red-700 underline" href="/scanner">
					Open the planner
				</Link>
			</main>
		</div>
	)
}
