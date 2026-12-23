import { NextResponse } from "next/server"

export function POST() {
	// no photo processing until a real assessor is connected
	return NextResponse.json(
		{ error: "Photo analysis is unavailable. Use /scanner to compare a written quote." },
		{ status: 410 },
	)
}
