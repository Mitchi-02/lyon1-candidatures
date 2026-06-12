"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { UseMutationResult } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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
import type { Formation, Niveau, FormationCreatePayload, FormationUpdatePayload } from "@/api/types"
import { formationCreateSchema, type FormationCreateFormData } from "@/lib/schemas"
import type { ModalMode } from "@/lib/types"
import { SearchableSelect } from "../ui/searchable-select"

interface FormationFormModalProps {
  items: Formation[]
  niveaux: Niveau[]
  niveauxLoading?: boolean
  onNiveauxSearch?: (search: string) => void
  createMutation: UseMutationResult<unknown, Error, FormationCreatePayload, unknown>
  updateMutation: UseMutationResult<unknown, Error, { id: number; payload: FormationUpdatePayload }, unknown>
  deleteMutation: UseMutationResult<unknown, Error, number, unknown>
}

export function FormationFormModal({
  items,
  niveaux,
  niveauxLoading = false,
  onNiveauxSearch,
  createMutation,
  updateMutation,
  deleteMutation
}: FormationFormModalProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const create = searchParams.get("create")
  const editId = searchParams.get("id")
  const deleteParam = searchParams.get("delete")

  const modalMode: ModalMode | null = create ? "create" : editId ? "edit" : null
  const editingItem = items.find((item) => item.id === Number(editId))

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm<FormationCreateFormData>({
    resolver: zodResolver(formationCreateSchema),
    defaultValues: { nom: "", niveau_id: 0, responsable_id: 0, caracteristiques: "" }
  })

  useEffect(() => {
    if (create) {
      reset({ nom: "", niveau_id: 0, responsable_id: 0, caracteristiques: "" })
    } else if (editingItem) {
      reset({
        nom: editingItem.nom,
        niveau_id: editingItem.niveau_id,
        responsable_id: editingItem.responsable_id,
        caracteristiques: editingItem.caracteristiques.join(", ")
      })
    }
  }, [create, editingItem, reset])

  const closeModal = () => {
    router.push("/admin/formations")
  }

  const onSubmit = async (formData: FormationCreateFormData) => {
    const caracteristiquesArray = formData.caracteristiques
      ? formData.caracteristiques
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c.length > 0)
      : []
    const payload = { ...formData, caracteristiques: caracteristiquesArray }

    if (modalMode === "create") {
      await createMutation.mutateAsync(payload)
    } else if (modalMode === "edit" && editingItem) {
      await updateMutation.mutateAsync({ id: editingItem.id, payload })
    }
    closeModal()
  }

  const handleDelete = async () => {
    if (!deleteParam) return
    await deleteMutation.mutateAsync(Number(deleteParam))
    router.push("/admin/formations")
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
            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Niveau</label>
              <Controller
                name="niveau_id"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    options={niveaux.map((n) => ({ value: n.id, label: n.nom }))}
                    value={field.value === undefined ? 0 : field.value}
                    onChange={(val) => field.onChange(val as number)}
                    onSearch={onNiveauxSearch}
                    loading={niveauxLoading}
                    placeholder="Sélectionner un niveau"
                    searchPlaceholder="Rechercher un niveau..."
                    emptyMessage="Aucun niveau trouvé"
                  />
                )}
              />
              {errors.niveau_id && <p className="mt-1 text-sm text-red-500">{errors.niveau_id.message}</p>}
            </div>
            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                Responsable ID
              </label>
              <input
                type="number"
                {...register("responsable_id", { valueAsNumber: true })}
                className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
              />
              {errors.responsable_id && <p className="mt-1 text-sm text-red-500">{errors.responsable_id.message}</p>}
            </div>
            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                Caractéristiques{" "}
                <span className="text-text-sub dark:text-text-sub-dark">(séparées par des virgules)</span>
              </label>
              <input
                type="text"
                {...register("caracteristiques")}
                placeholder="niveau_data, niveau_dev"
                className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
              />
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
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              loading={deleteMutation.isPending}
              className="min-w-25 bg-red-500 text-white hover:bg-red-600"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
