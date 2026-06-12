"use client"

import { cn } from "@/lib/utils"

export type SessionTypeValue = "eef" | "ecandidats"

interface SessionTypeToggleProps {
  value: SessionTypeValue
  onChange: (value: SessionTypeValue) => void
}

export function SessionTypeToggle({ value, onChange }: SessionTypeToggleProps) {
  return (
    <div className="flex h-12 w-full items-center justify-center rounded-lg bg-secondary p-1">
      <label
        className={cn(
          "flex h-full flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-bold transition-all",
          value === "eef"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="truncate">EEF</span>
        <input
          type="radio"
          name="session_type"
          value="eef"
          checked={value === "eef"}
          onChange={() => onChange("eef")}
          className="invisible absolute w-0"
        />
      </label>
      <label
        className={cn(
          "flex h-full flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-bold transition-all",
          value === "ecandidats"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="truncate">eCandidats</span>
        <input
          type="radio"
          name="session_type"
          value="ecandidats"
          checked={value === "ecandidats"}
          onChange={() => onChange("ecandidats")}
          className="invisible absolute w-0"
        />
      </label>
    </div>
  )
}
