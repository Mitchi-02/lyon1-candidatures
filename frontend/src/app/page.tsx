"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/hooks/useSession"
import { getRoleDefaultRoute } from "@/routes"
import { useLogin, UserRole } from "@/api"
import { APP_NAME } from "@/lib/constants"

export default function RoleSelectionPage() {
  const { updateSession, user } = useSession()
  const router = useRouter()
  const loginMutation = useLogin()

  useEffect(() => {
    if (user) {
      router.replace(getRoleDefaultRoute(user.role.nom))
    }
  }, [user?.id, router])

  const handleRoleSelect = (selectedRole: UserRole) => {
    loginMutation.mutate(selectedRole, {
      onSuccess: (session) => {
        updateSession(session)
        router.push(getRoleDefaultRoute(selectedRole))
      }
    })
  }

  if (user === undefined || user?.role) {
    return (
      <div className="bg-background-light dark:bg-background-dark flex min-h-screen items-center justify-center p-8">
        <div className="w-full max-w-4xl space-y-8">
          <div className="space-y-2 text-center">
            <Skeleton className="mx-auto h-9 w-64" />
            <Skeleton className="mx-auto h-5 w-80" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark"
              >
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map((j) => (
                      <Skeleton key={j} className="h-4 w-full" />
                    ))}
                  </div>
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>

          <Skeleton className="mx-auto h-4 w-96" />
        </div>
      </div>
    )
  }

  return (
    <div className="bg-background-light dark:bg-background-dark flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center">
          <h1 className="text-text-main dark:text-text-main-dark text-3xl font-bold">{APP_NAME}</h1>
          <p className="text-text-sub dark:text-text-sub-dark mt-2">Sélectionnez votre rôle pour continuer</p>
        </div>

        {loginMutation.isError && (
          <p className="text-center text-sm text-red-500">Erreur lors de la connexion. Veuillez réessayer.</p>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          <Card
            className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark hover:ring-primary cursor-pointer transition-all hover:shadow-lg hover:ring-2"
            onClick={() => !loginMutation.isPending && handleRoleSelect("responsable")}
          >
            <CardHeader>
              <CardTitle className="text-text-main dark:text-text-main-dark">Responsable</CardTitle>
              <CardDescription className="text-text-sub dark:text-text-sub-dark">
                Gestion des sessions et décisions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="text-text-sub dark:text-text-sub-dark list-inside list-disc space-y-1 text-sm">
                <li>Créer et gérer les sessions</li>
                <li>Gérer les évaluateurs</li>
                <li>Importer les bordereaux</li>
                <li>Assigner les candidatures</li>
                <li>Consulter les statistiques</li>
              </ul>
              <Button className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Connexion..." : "Continuer"}
              </Button>
            </CardContent>
          </Card>

          <Card
            className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark hover:ring-primary cursor-pointer transition-all hover:shadow-lg hover:ring-2"
            onClick={() => !loginMutation.isPending && handleRoleSelect("evaluateur")}
          >
            <CardHeader>
              <CardTitle className="text-text-main dark:text-text-main-dark">Évaluateur</CardTitle>
              <CardDescription className="text-text-sub dark:text-text-sub-dark">
                Traitement et catégorisation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="text-text-sub dark:text-text-sub-dark list-inside list-disc space-y-1 text-sm">
                <li>Consulter les candidatures</li>
                <li>Visualiser les dossiers PDF</li>
                <li>Catégoriser les candidatures</li>
                <li>Transférer des candidatures</li>
                <li>Consulter l'historique</li>
              </ul>
              <Button className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Connexion..." : "Continuer"}
              </Button>
            </CardContent>
          </Card>

          <Card
            className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark hover:ring-primary cursor-pointer transition-all hover:shadow-lg hover:ring-2"
            onClick={() => !loginMutation.isPending && handleRoleSelect("admin")}
          >
            <CardHeader>
              <CardTitle className="text-text-main dark:text-text-main-dark">Administrateur</CardTitle>
              <CardDescription className="text-text-sub dark:text-text-sub-dark">
                Administration de la plateforme
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="text-text-sub dark:text-text-sub-dark list-inside list-disc space-y-1 text-sm">
                <li>Gérer les utilisateurs</li>
                <li>Gérer les formations</li>
                <li>Configurer le système</li>
                <li>Consulter les logs</li>
                <li>Accès complet</li>
              </ul>
              <Button className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Connexion..." : "Continuer"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-text-sub dark:text-text-sub-dark text-center text-xs">
          Mode développement — Authentification simplifiée
        </p>
      </div>
    </div>
  )
}
