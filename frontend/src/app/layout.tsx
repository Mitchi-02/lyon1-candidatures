import type { Metadata } from "next"
import { Lexend } from "next/font/google"
import { Toaster } from "sonner"
import "@/styles/globals.css"
import TanstackQueryProvider from "@/providers/TanstackQueryProvider"
import { APP_NAME } from "@/lib/constants"

import LoadingProvider from "@/providers/LoadingProvider"

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend"
})

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Application de gestion des candidatures universitaires"
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={lexend.variable}>
      <body className="font-sans antialiased">
        <TanstackQueryProvider>
          <LoadingProvider>{children}</LoadingProvider>
          <Toaster richColors position="top-center" />
        </TanstackQueryProvider>
      </body>
    </html>
  )
}
