import { NextResponse } from "next/server"

export function POST() {
	// local inference only, no server uploads
	return NextResponse.json(
		{ error: "Server photo uploads are unavailable. Use the on-device damage check at /scanner#photos." },
		{ status: 410 },
	)
}
