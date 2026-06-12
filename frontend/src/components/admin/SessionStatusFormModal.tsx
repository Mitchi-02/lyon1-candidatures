"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { UseMutationResult } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog"
import type { SessionStatus, SessionStatusCreatePayload, SessionStatusUpdatePayload } from "@/api/types"
import { sessionStatusCreateSchema, type SessionStatusCreateFormData } from "@/lib/schemas"
import type { ModalMode } from "@/lib/types"

interface SessionStatusFormModalProps {
  items: SessionStatus[]
  createMutation: UseMutationResult<unknown, Error, SessionStatusCreatePayload, unknown>
  updateMutation: UseMutationResult<unknown, Error, { id: number; payload: SessionStatusUpdatePayload }, unknown>
  deleteMutation: UseMutationResult<unknown, Error, number, unknown>
}

export function SessionStatusFormModal({
  items,
  createMutation,
  updateMutation,
  deleteMutation
}: SessionStatusFormModalProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const create = searchParams.get("create")
  const editId = searchParams.get("id")
  const deleteParam = searchParams.get("delete")

  const modalMode: ModalMode | null = create ? "create" : editId ? "edit" : null
  const editingItem = items.find(item => item.id === Number(editId))

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SessionStatusCreateFormData>({
    resolver: zodResolver(sessionStatusCreateSchema),
    defaultValues: { nom: "", is_default: false }
  })

  useEffect(() => {
    if (create) {
      reset({ nom: "", is_default: false })
    } else if (editingItem) {
      reset({ nom: editingItem.nom, is_default: editingItem.is_default })
    }
  }, [create, editingItem, reset])

  const closeModal = () => {
    router.push("/admin/session-statuses")
  }

  const onSubmit = async (formData: SessionStatusCreateFormData) => {
    if (modalMode === "create") {
      await createMutation.mutateAsync({ nom: formData.nom, is_default: formData.is_default })
    } else if (modalMode === "edit" && editingItem) {
      await updateMutation.mutateAsync({ id: editingItem.id, payload: { nom: formData.nom, is_default: formData.is_default } })
    }
    closeModal()
  }

  const handleDelete = async () => {
    if (!deleteParam) return
    await deleteMutation.mutateAsync(Number(deleteParam))
    router.push("/admin/session-statuses")
  }

  return (
    <>
      <Dialog open={modalMode !== null} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{modalMode === "create" ? "Ajouter" : "Modifier"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Nom</label>
              <input
                type="text"
                {...register("nom")}
                className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
              />
              {errors.nom && <p className="mt-1 text-sm text-red-500">{errors.nom.message}</p>}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_default"
                {...register("is_default")}
                className="h-4 w-4 rounded border-border-light dark:border-border-dark text-primary focus:ring-primary"
              />
              <label htmlFor="is_default" className="text-text-main dark:text-text-main-dark text-sm font-medium">
                Statut par défaut
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={closeModal}>
                Annuler
              </Button>
              <Button type="submit" loading={createMutation.isPending || updateMutation.isPending} className="min-w-25">
                {modalMode === "create" ? "Créer" : "Enregistrer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteParam !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeModal()
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} loading={deleteMutation.isPending} className="bg-red-500 text-white hover:bg-red-600 min-w-25">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
