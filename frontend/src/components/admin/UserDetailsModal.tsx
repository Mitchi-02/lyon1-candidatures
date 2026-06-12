"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useUser } from "@/api"

export function UserDetailsModal() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get("id")

  const { data, isLoading, isError } = useUser(userId ? Number(userId) : 0, !!userId)
  const user = data?.data

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.push("/admin/users")
    }
  }

  return (
    <Dialog open={!!userId} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Détails de l'utilisateur</DialogTitle>
          <DialogDescription>
            Informations détaillées sur l'utilisateur sélectionné
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="text-red-500 dark:text-red-400">
                  <svg className="mt-0.5 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-100">Erreur de chargement</h3>
                  <p className="mt-1 text-sm text-red-800 dark:text-red-200">
                    Impossible de charger les détails de cet utilisateur. Veuillez réessayer.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : !user ? (
          <div className="py-12 text-center">
            <p className="text-text-sub dark:text-text-sub-dark">Utilisateur non trouvé</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="text-text-sub dark:text-text-sub-dark block text-sm font-medium">Prénom</label>
                <p className="text-text-main dark:text-text-main-dark mt-1 font-medium">{user.prenom}</p>
              </div>
              <div>
                <label className="text-text-sub dark:text-text-sub-dark block text-sm font-medium">Nom</label>
                <p className="text-text-main dark:text-text-main-dark mt-1 font-medium">{user.nom}</p>
              </div>
              <div>
                <label className="text-text-sub dark:text-text-sub-dark block text-sm font-medium">Email</label>
                <p className="text-text-main dark:text-text-main-dark mt-1 font-medium">{user.email}</p>
              </div>
              <div>
                <label className="text-text-sub dark:text-text-sub-dark block text-sm font-medium">Rôle</label>
                <span className="bg-primary/10 text-primary mt-1 inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize">
                  {user.role.nom}
                </span>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
