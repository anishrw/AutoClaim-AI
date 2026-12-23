import { Input } from "@/components/ui/input"
import { cents, compare, money } from "@/lib/claims/plan"

export function Amount({
	label,
	value,
	change,
}: {
	label: string
	value: string
	change: (value: string) => void
}) {
	const invalid = value !== "" && cents(value) === null
	return (
		<label className="block text-sm font-semibold">
			{label} (USD)
			<Input
				className="mt-2 h-12"
				inputMode="decimal"
				placeholder="Unknown"
				value={value}
				onChange={(e) => change(e.target.value)}
				aria-invalid={invalid}
			/>
			{invalid && (
				<span role="alert" className="text-red-700">
					Enter $0 to $9,999,999.99 with up to two decimal places.
				</span>
			)}
		</label>
	)
}

export function Breakdown({ quote, deductible }: { quote: string; deductible: string }) {
	const cost = compare(quote, deductible)
	return (
		<div aria-live="polite" className="rounded-xl bg-slate-100 p-5 space-y-3">
			{cost ? (
				<>
					<div className="flex justify-between gap-3 flex-wrap">
						Within deductible <strong>{money(cost.share)}</strong>
					</div>
					<div className="flex justify-between gap-3 flex-wrap text-lg font-bold">
						Above deductible <span className="text-teal-800">{money(cost.above)}</span>
					</div>
					{cost.above === 0 && (
						<p>The quote is at or below the deductible. Ask about any reporting requirements.</p>
					)}
					<p className="text-sm">
						This example assumes the entire repair is covered and one deductible applies. Your
						insurer determines coverage and payment.
					</p>
				</>
			) : (
				<p>
					Enter both amounts to compare them. If you’re unsure, leave either blank and ask your
					insurer.
				</p>
			)}
		</div>
	)
}
