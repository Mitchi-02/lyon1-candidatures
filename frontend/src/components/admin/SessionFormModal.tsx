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
import type { SessionWithRelations, TypeCandidature, Formation, User, SessionCreatePayload, SessionUpdatePayload } from "@/api/types"
import { sessionFormSchema, type SessionFormData } from "@/lib/schemas"
import type { ModalMode } from "@/lib/types"
import { SearchableSelect } from "../ui/searchable-select"
import { MultiSelect } from "../ui/multi-select"

interface SessionFormModalProps {
  items: SessionWithRelations[]
  types: TypeCandidature[]
  typesLoading?: boolean
  onTypesSearch?: (search: string) => void
  formations: Formation[]
  formationsLoading?: boolean
  onFormationsSearch?: (search: string) => void
  users: User[]
  usersLoading?: boolean
  onUsersSearch?: (search: string) => void
  evaluateurs: User[]
  evaluateursLoading?: boolean
  onEvaluateursSearch?: (search: string) => void
  createMutation: UseMutationResult<unknown, Error, SessionCreatePayload, unknown>
  updateMutation: UseMutationResult<unknown, Error, { id: number; payload: SessionUpdatePayload }, unknown>
  deleteMutation: UseMutationResult<unknown, Error, number, unknown>
}

export function SessionFormModal({
  items,
  types,
  typesLoading = false,
  onTypesSearch,
  formations,
  formationsLoading = false,
  onFormationsSearch,
  users,
  usersLoading = false,
  onUsersSearch,
  evaluateurs,
  evaluateursLoading = false,
  onEvaluateursSearch,
  createMutation,
  updateMutation,
  deleteMutation
}: SessionFormModalProps) {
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
  } = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      nom: "",
      date_debut: "",
      date_fin: "",
      type_id: 0,
      formation_id: 0,
      responsable_id: 0,
      evaluateurs_ids: []
    }
  })

  useEffect(() => {
    if (create) {
      reset({
        nom: "",
        date_debut: "",
        date_fin: "",
        type_id: 0,
        formation_id: 0,
        responsable_id: 0,
        evaluateurs_ids: []
      })
    } else if (editingItem) {
      const formatDateForInput = (dateString: string) => {
        const date = new Date(dateString)
        return date.toISOString().slice(0, 16)
      }

      reset({
        nom: editingItem.nom,
        date_debut: formatDateForInput(editingItem.date_debut),
        date_fin: formatDateForInput(editingItem.date_fin),
        type_id: editingItem.type?.id || 0,
        formation_id: editingItem.formation?.id || 0,
        responsable_id: editingItem.responsable?.id || 0,
        evaluateurs_ids: editingItem.evaluateurs?.map((e) => e.id) || []
      })
    }
  }, [create, editingItem, reset])

  const closeModal = () => {
    router.push("/admin/sessions")
  }

  const onSubmit = async (formData: SessionFormData) => {
    const payload = {
      nom: formData.nom,
      date_debut: formData.date_debut,
      date_fin: formData.date_fin,
      type_id: formData.type_id,
      formation_id: formData.formation_id,
      responsable_id: formData.responsable_id,
      evaluateurs_ids: formData.evaluateurs_ids
    }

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
    router.push("/admin/sessions")
  }

  return (
    <>
      <Dialog open={modalMode !== null} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{modalMode === "create" ? "Ajouter une session" : "Modifier la session"}</DialogTitle>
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

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                  Date de début
                </label>
                <input
                  type="datetime-local"
                  {...register("date_debut")}
                  className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                />
                {errors.date_debut && <p className="mt-1 text-sm text-red-500">{errors.date_debut.message}</p>}
              </div>

              <div>
                <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                  Date de fin
                </label>
                <input
                  type="datetime-local"
                  {...register("date_fin")}
                  className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                />
                {errors.date_fin && <p className="mt-1 text-sm text-red-500">{errors.date_fin.message}</p>}
              </div>
            </div>

            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Type</label>
              <Controller
                name="type_id"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    options={types.map((t) => ({ value: t.id, label: t.nom }))}
                    value={field.value === undefined ? 0 : field.value}
                    onChange={(val) => field.onChange(val as number)}
                    onSearch={onTypesSearch}
                    loading={typesLoading}
                    placeholder="Sélectionner un type"
                    searchPlaceholder="Rechercher un type..."
                    emptyMessage="Aucun type trouvé"
                    allowClear={false}
                  />
                )}
              />
              {errors.type_id && <p className="mt-1 text-sm text-red-500">{errors.type_id.message}</p>}
            </div>

            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                Formation
              </label>
              <Controller
                name="formation_id"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    options={formations.map((f) => ({ value: f.id, label: f.nom }))}
                    value={field.value === undefined ? 0 : field.value}
                    onChange={(val) => field.onChange(val as number)}
                    onSearch={onFormationsSearch}
                    loading={formationsLoading}
                    placeholder="Sélectionner une formation"
                    searchPlaceholder="Rechercher une formation..."
                    emptyMessage="Aucune formation trouvée"
                    allowClear={false}
                  />
                )}
              />
              {errors.formation_id && <p className="mt-1 text-sm text-red-500">{errors.formation_id.message}</p>}
            </div>

            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                Responsable
              </label>
              <Controller
                name="responsable_id"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    options={users.map((u) => ({
                      value: u.id,
                      label: `${u.prenom} ${u.nom} (${u.email})`
                    }))}
                    value={field.value === undefined ? 0 : field.value}
                    onChange={(val) => field.onChange(val as number)}
                    onSearch={onUsersSearch}
                    loading={usersLoading}
                    placeholder="Sélectionner un responsable"
                    searchPlaceholder="Rechercher un responsable..."
                    emptyMessage="Aucun responsable trouvé"
                    allowClear={false}
                  />
                )}
              />
              {errors.responsable_id && <p className="mt-1 text-sm text-red-500">{errors.responsable_id.message}</p>}
            </div>

            <div>
              <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                Évaluateurs <span className="text-text-sub dark:text-text-sub-dark">(optionnel)</span>
              </label>
              <Controller
                name="evaluateurs_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    options={evaluateurs.map((e) => ({
                      value: e.id,
                      label: `${e.prenom} ${e.nom}`
                    }))}
                    value={field.value || []}
                    onChange={(val) => field.onChange(val as number[])}
                    onSearch={onEvaluateursSearch}
                    loading={evaluateursLoading}
                    placeholder="Sélectionner des évaluateurs"
                    searchPlaceholder="Rechercher un évaluateur..."
                    emptyMessage="Aucun évaluateur trouvé"
                  />
                )}
              />
              {errors.evaluateurs_ids && <p className="mt-1 text-sm text-red-500">{errors.evaluateurs_ids.message}</p>}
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
              Êtes-vous sûr de vouloir supprimer cette session ? Cette action est irréversible.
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
