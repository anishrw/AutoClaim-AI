import Link from "next/link"
import { ArrowRight, Camera, ClipboardCheck, LockKeyhole, Phone, Receipt } from "lucide-react"
import { Header } from "@/components/claims/header"
import { Button } from "@/components/ui/button"
import { Breakdown } from "@/components/claims/costs"

const tasks = [
	{
		href: "incident",
		icon: ClipboardCheck,
		title: "Record the details",
		text: "Write down when and where it happened while it’s fresh.",
	},
	{
		href: "photos",
		icon: Camera,
		title: "Check damage with AI",
		text: "Check photos on your device and review Austin-area repair ranges.",
	},
	{
		href: "costs",
		icon: Receipt,
		title: "Compare costs",
		text: "See how much of a shop quote falls above your deductible.",
	},
	{
		href: "call",
		icon: Phone,
		title: "Prepare for the call",
		text: "Check off questions and keep your adjuster’s answers together.",
	},
]

export default function HomePage() {
	return (
		<div className="min-h-screen bg-slate-50 text-slate-950">
			<Header />
			<main>
				<section className="bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 text-white">
					<div className="mx-auto grid max-w-6xl lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 px-5 sm:px-8 py-12 lg:py-20 items-center">
						<div>
							<p className="uppercase text-xs tracking-[0.18em] font-bold text-red-300">
								Auto claim planner
							</p>
							<h1 className="text-4xl sm:text-6xl font-bold tracking-tight mt-5">
								After a crash, where do I start?
							</h1>
							<p className="mt-5 text-lg text-slate-300 leading-relaxed">
								Collect the details, understand your deductible and get ready to call your
								insurer. Start with what you have.
							</p>
							<Button asChild className="mt-7 bg-red-600 hover:bg-red-700 text-base h-12 px-6">
								<Link href="/scanner">
									Start my plan <ArrowRight className="ml-3" size={18} />
								</Link>
							</Button>
							<Link
								className="block w-fit mt-4 sm:inline-block sm:ml-5 underline underline-offset-4"
								href="/scanner#photos"
							>
								Check photos with AI
							</Link>
							<p className="text-sm text-slate-300 mt-4 flex gap-2 items-center">
								<LockKeyhole size={15} />
								No account required. No claim is submitted.
							</p>
						</div>
						<div className="bg-white text-slate-900 rounded-2xl shadow-xl p-5 sm:p-7">
							<div className="flex items-center justify-between">
								<h2 className="text-xl font-bold">Repair costs</h2>
								<span className="text-xs font-semibold bg-red-50 text-red-800 px-3 py-1 rounded-full">
									Example
								</span>
							</div>
							<div className="flex justify-between mt-5">
								Shop quote <strong>$1,670.00</strong>
							</div>
							<div className="flex justify-between my-4">
								Policy deductible <strong>$500.00</strong>
							</div>
							<Breakdown quote="1670" deductible="500" />
							<Link
								href="/scanner#costs"
								className="mt-5 flex items-center gap-2 text-red-700 font-bold"
							>
								Compare my numbers <ArrowRight size={18} />
							</Link>
						</div>
					</div>
				</section>
				<section className="mx-auto max-w-6xl px-5 sm:px-8 py-10">
					<h2 className="text-2xl font-bold mb-5">Jump to a task</h2>
					<div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
						{tasks.map(({ href, icon: Icon, title, text }) => (
							<Link
								key={href}
								href={"/scanner#" + href}
								className="rounded-xl p-5 bg-white border border-slate-200 hover:border-red-500 hover:shadow-sm"
							>
								<Icon className="text-red-700 mb-4" />
								<h3 className="text-lg font-bold">{title}</h3>
								<p className="text-slate-600 mt-2">{text}</p>
							</Link>
						))}
					</div>
				</section>
			</main>
		</div>
	)
}
