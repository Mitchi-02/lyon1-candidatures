"use client"

import { ProgressProvider } from "@bprogress/next/app"

export default function LoadingProvider({ children }: { children: React.ReactNode }) {
  return (
    <ProgressProvider height="4px" color="oklch(0.565 0.181 254.604)" options={{ showSpinner: false }}>
      {children}
    </ProgressProvider>
  )
}
