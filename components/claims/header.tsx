"use client"

import { ShieldCheck } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

export function Header() {
	const { isLoggedIn } = useAuth()
	return (
		<header className="bg-slate-950 text-white border-b border-slate-800">
			<nav className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-8 py-5 gap-2 flex-wrap">
				<a href="/" className="flex items-center gap-2 text-lg sm:text-xl font-bold">
					<ShieldCheck className="text-red-400" size={29} /> AutoClaim
				</a>
				<div className="flex gap-3 sm:gap-7 text-sm items-center">
					<a href="/community">Examples</a>
					<a href="/about">About</a>
					<a
						className="rounded-lg border border-slate-600 px-2 sm:px-3 py-2"
						href={isLoggedIn ? "/profile" : "/auth/signin"}
					>
						{isLoggedIn ? "Profile" : "Sign in"}
					</a>
				</div>
			</nav>
		</header>
	)
}
