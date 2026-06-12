"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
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
import { useUser, useUserCreate, useUserUpdate, useUserDelete, useRoles, useFormations } from "@/api"
import type { UserUpdatePayload } from "@/api/endpoints/admin/users"
import type { ModalMode } from "@/lib/types"
import { userFormSchema, type UserFormData } from "@/lib/schemas"
import { SearchableSelect } from "../ui/searchable-select"

export function UserFormModal() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const create = searchParams.get("create")
  const editId = searchParams.get("id")
  const deleteParam = searchParams.get("delete")

  const modalMode: ModalMode | null = create ? "create" : editId ? "edit" : null

  const [formationSearch, setFormationSearch] = useState("")

  const { data: userData, isLoading: isLoadingUser } = useUser(editId ? Number(editId) : 0, !!editId)
  const { data: rolesData, isLoading: isLoadingRoles } = useRoles()
  const { data: formationsData, isLoading: isLoadingFormations } = useFormations({ search: formationSearch })
  const createMutation = useUserCreate()
  const updateMutation = useUserUpdate()
  const deleteMutation = useUserDelete()

  const user = userData?.data
  const roles = rolesData?.data ?? []
  const formations = formationsData?.data ?? []

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      email: "",
      password: "",
      confirmPassword: "",
      role_id: undefined,
      formation_id: null
    }
  })

  const selectedRoleId = watch("role_id")
  const selectedRole = roles.find((r) => r.id === selectedRoleId)
  const isEvaluateur = selectedRole?.nom === "evaluateur"

  useEffect(() => {
    if (create) {
      reset({
        nom: "",
        prenom: "",
        email: "",
        password: "",
        confirmPassword: "",
        role_id: undefined,
        formation_id: null
      })
    } else if (user && user.role) {
      reset({
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        password: "",
        confirmPassword: "",
        role_id: user.role.id,
        formation_id: user.formation_id
      })
    }
  }, [create, user, reset])

  const closeModal = () => {
    router.push("/admin/users")
  }

  const onSubmit = async (formData: UserFormData) => {
    if (modalMode === "create") {
      if (!formData.password) {
        return
      }
      await createMutation.mutateAsync({
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        password: formData.password,
        role_id: formData.role_id,
        formation_id: formData.formation_id
      })
    } else if (modalMode === "edit" && editId) {
      const payload: UserUpdatePayload = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        role_id: formData.role_id,
        formation_id: formData.formation_id
      }

      await updateMutation.mutateAsync({
        id: Number(editId),
        payload
      })
    }
    closeModal()
  }

  const handleDelete = async () => {
    if (!deleteParam) return
    await deleteMutation.mutateAsync(Number(deleteParam))
    router.push("/admin/users")
  }

  return (
    <>
      <Dialog open={modalMode !== null} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{modalMode === "create" ? "Créer un utilisateur" : "Modifier l'utilisateur"}</DialogTitle>
          </DialogHeader>

          {isLoadingUser || isLoadingRoles ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                    Prénom
                  </label>
                  <input
                    type="text"
                    {...register("prenom")}
                    className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  />
                  {errors.prenom && <p className="mt-1 text-sm text-red-500">{errors.prenom.message}</p>}
                </div>

                <div>
                  <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Nom</label>
                  <input
                    type="text"
                    {...register("nom")}
                    className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  />
                  {errors.nom && <p className="mt-1 text-sm text-red-500">{errors.nom.message}</p>}
                </div>
              </div>

              <div>
                <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  {...register("email")}
                  className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                    Mot de passe{" "}
                    {modalMode === "edit" && <span className="text-text-sub dark:text-text-sub-dark">(optionnel)</span>}
                  </label>
                  <input
                    type="password"
                    {...register("password")}
                    className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  />
                  {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                    Confirmer le mot de passe{" "}
                    {modalMode === "edit" && <span className="text-text-sub dark:text-text-sub-dark">(optionnel)</span>}
                  </label>
                  <input
                    type="password"
                    {...register("confirmPassword")}
                    className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">Rôle</label>
                  <select
                    {...register("role_id", { valueAsNumber: true })}
                    className="border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-main dark:text-text-main-dark focus:ring-primary w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  >
                    <option value="">Sélectionner un rôle</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.nom.charAt(0).toUpperCase() + role.nom.slice(1)}
                      </option>
                    ))}
                  </select>
                  {errors.role_id && <p className="mt-1 text-sm text-red-500">{errors.role_id.message}</p>}
                </div>

                {isEvaluateur && (
                  <div>
                    <label className="text-text-main dark:text-text-main-dark mb-1 block text-sm font-medium">
                      Formation <span className="text-text-sub dark:text-text-sub-dark">(optionnel)</span>
                    </label>
                    <Controller
                      name="formation_id"
                      control={control}
                      render={({ field }) => (
                        <SearchableSelect
                          options={formations.map((f) => ({ value: f.id, label: f.nom }))}
                          value={field.value === undefined ? null : field.value}
                          onChange={(val) => field.onChange(val as number | null)}
                          onSearch={setFormationSearch}
                          loading={isLoadingFormations}
                          placeholder="Aucune formation"
                          searchPlaceholder="Rechercher une formation..."
                          emptyMessage="Aucune formation trouvée"
                        />
                      )}
                    />
                    {errors.formation_id && <p className="mt-1 text-sm text-red-500">{errors.formation_id.message}</p>}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {modalMode === "create" ? "Créer" : "Enregistrer"}
                </Button>
              </div>
            </form>
          )}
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
              Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 text-white hover:bg-red-600">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
