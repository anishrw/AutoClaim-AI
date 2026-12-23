import type { Damage } from "./detect"

const groups = [
	"Buick|Chevrolet|Chrysler|Dodge|Ford|GMC|Honda|Hyundai|Jeep|Kia|Mazda|Mini|Mitsubishi|Nissan|Ram|Subaru|Toyota|Volkswagen",
	"Acura|Cadillac|Genesis|Infiniti|Jaguar|Land Rover|Lexus|Lincoln|Polestar|Rivian|Tesla|Volvo",
	"Alfa Romeo|Audi|BMW|Corvette|Lucid|Maserati|Mercedes-Benz|Porsche",
	"Aston Martin|Bentley|Ferrari|Lamborghini|Lotus|McLaren|Rolls-Royce",
].map((group) => group.split("|"))
export const makes = groups.flat().sort()

type Range = readonly [number, number]
interface Repair {
	title: string
	forDamage: Damage[]
	url: string
	ranges: Range[]
}

const body = "https://agnellibodyworks.com/pricing/"
const glass = "https://www.glass.net/local/tx/austin"

// published planning bands in dollars, one column per vehicle group
export const repairs: Repair[] = [
	{
		title: "Small metal dent • paint intact",
		forDamage: ["Dent"],
		url: body + "paintless-dent-repair-cost",
		ranges: [
			[150, 500],
			[200, 650],
			[250, 900],
			[400, 1500],
		],
	},
	{
		title: "Scratch or small dent needing paint • one or two panels",
		forDamage: ["Scratch", "Dent"],
		url: body + "scratch-repair-cost",
		ranges: [
			[350, 1200],
			[500, 1600],
			[700, 2200],
			[1500, 4000],
		],
	},
	{
		title: "Bumper cover repair or replacement",
		forDamage: ["Crack", "Dent", "Scratch"],
		url: body + "bumper-repair-cost",
		ranges: [
			[600, 1800],
			[1000, 3000],
			[1500, 4500],
			[3000, 8000],
		],
	},
	{
		title: "Door, fender or quarter panel • bodywork and paint",
		forDamage: ["Dent", "Scratch"],
		url: body + "door-fender-repair-cost",
		ranges: [
			[800, 2500],
			[1400, 4000],
			[2000, 6000],
			[4000, 12000],
		],
	},
	{
		title: "Windshield replacement",
		forDamage: ["Crack", "Shattered glass"],
		url: glass,
		ranges: [[171, 840]],
	},
	{ title: "Side window replacement", forDamage: ["Shattered glass"], url: glass, ranges: [[165, 558]] },
	{ title: "Rear window replacement", forDamage: ["Shattered glass"], url: glass, ranges: [[172, 830]] },
]

export function choices(damage: Damage[]) {
	// one scope across all views so the same repair never gets counted twice
	return repairs.filter((repair) => repair.forDamage.some((kind) => damage.includes(kind)))
}

export function estimate(damage: Damage[], title: string, make: string) {
	const repair = choices(damage).find((item) => item.title === title)
	if (!repair) return null
	const isGlass = repair.url === glass
	const group = groups.findIndex((list) => list.includes(make))
	if (!isGlass && group < 0) return null
	const [low, high] = repair.ranges[isGlass ? 0 : group]
	return {
		low,
		high,
		scope: repair.title,
		source: isGlass ? "Glass.net" : "Agnelli Bodyworks",
		url: repair.url,
		vehicle: isGlass ? "All makes" : make,
	}
}

export function dollars(value: number) {
	return "$" + value.toLocaleString("en-US")
}
