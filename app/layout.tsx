import type React from "react"
import type { Metadata } from "next"

import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"



export const metadata: Metadata = {
  title: "AutoClaim | Auto claim planner",
  description: "Organize accident notes and photos, compare a repair quote with your deductible and prepare for your insurer call.",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
