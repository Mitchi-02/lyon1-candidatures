"use client"

import { FileSpreadsheet, FileArchive, CheckCircle, X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type FileStatus = "ready" | "uploading" | "completed" | "error"

export interface UploadFile {
  id: string
  name: string
  type: "spreadsheet" | "archive"
  status: FileStatus
  progress?: number
  size?: string
  uploadedSize?: string
}

interface UploadQueueProps {
  files: UploadFile[]
  onRemove: (id: string) => void
  onCancel?: (id: string) => void
}

const fileTypeIcons = {
  spreadsheet: FileSpreadsheet,
  archive: FileArchive,
}

const statusStyles = {
  ready: "text-green-600 dark:text-green-400",
  uploading: "text-primary",
  completed: "text-green-600 dark:text-green-400",
  error: "text-red-600 dark:text-red-400",
}

export function UploadQueue({ files, onRemove, onCancel }: UploadQueueProps) {
  if (files.length === 0) return null

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        File d'attente
      </h3>
      {files.map((file) => {
        const Icon = fileTypeIcons[file.type]
        return (
          <div
            key={file.id}
            className="relative flex items-center gap-4 overflow-hidden rounded-lg border border-border bg-secondary/50 p-3"
          >
            {/* Progress bar for uploading files */}
            {file.status === "uploading" && file.progress !== undefined && (
              <div
                className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-500"
                style={{ width: `${file.progress}%` }}
              />
            )}

            {/* File icon */}
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded",
                file.type === "spreadsheet"
                  ? "bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"
                  : "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            {/* File info */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {file.name}
              </p>
              {file.status === "ready" && (
                <p className={cn("flex items-center gap-1 text-xs", statusStyles.ready)}>
                  <CheckCircle className="h-3.5 w-3.5" />
                  Prêt à traiter
                </p>
              )}
              {file.status === "uploading" && (
                <div className="mt-1 flex items-center justify-between">
                  <p className={cn("text-xs font-medium", statusStyles.uploading)}>
                    Téléchargement... {file.progress}%
                  </p>
                  {file.size && file.uploadedSize && (
                    <span className="text-xs text-muted-foreground">
                      {file.uploadedSize} / {file.size}
                    </span>
                  )}
                </div>
              )}
              {file.status === "completed" && (
                <p className={cn("flex items-center gap-1 text-xs", statusStyles.completed)}>
                  <CheckCircle className="h-3.5 w-3.5" />
                  Téléchargement terminé
                </p>
              )}
              {file.status === "error" && (
                <p className={cn("text-xs", statusStyles.error)}>
                  Erreur lors du téléchargement
                </p>
              )}
            </div>

            {/* Actions */}
            {file.status === "uploading" ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onCancel?.(file.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onRemove(file.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
