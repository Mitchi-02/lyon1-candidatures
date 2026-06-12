"use client"

import { useRef } from "react"
import { type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileDropZoneProps {
  icon: LucideIcon
  title: string
  description: string
  accept: string
  onFileSelect?: (file: File) => void
  onFilesSelect?: (files: File[]) => void
  multiple?: boolean
  className?: string
}

export function FileDropZone({ icon: Icon, title, description, accept, onFileSelect, onFilesSelect, multiple, className }: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return
    if (multiple && onFilesSelect) {
      onFilesSelect(Array.from(files))
    } else if (onFileSelect && files[0]) {
      onFileSelect(files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        "group border-border bg-secondary/50 hover:border-primary hover:bg-secondary relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all",
        className
      )}
    >
      <div className="bg-primary/10 group-hover:bg-primary/20 mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-colors">
        <Icon className="text-primary h-7 w-7" />
      </div>
      <p className="text-foreground mb-1 text-sm font-bold">{title}</p>
      <p className="text-muted-foreground mb-4 text-center text-xs">{description}</p>
      <button
        type="button"
        className="border-border bg-card text-muted-foreground group-hover:border-primary group-hover:text-primary rounded border px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors"
      >
        Parcourir
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </div>
  )
}
