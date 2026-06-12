"use client"

import { Users, Building2, Globe, GraduationCap, BarChart3 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader } from "@/components/PageHeader"
import { useResponsableDetailedStats } from "@/api/hooks/responsable"

const avatarColors = [
  "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
  "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300",
  "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300",
  "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300"
]

const currentYear = new Date().getFullYear()

export default function StatistiquesPage() {
  const { data: statsResponse, isLoading } = useResponsableDetailedStats()
  const stats = statsResponse?.data

  const sessionTypes = stats?.session_comparison.by_type || []
  const evaluators = stats?.evaluators_workload || []
  const universities = stats?.university_stats || []
  const geoDist = stats?.geographic_distribution || []
  const diplomaLevels = stats?.diploma_levels || []

  const totalAssigned = evaluators.reduce((sum, e) => sum + e.assigned, 0)

  if (isLoading) {
    return (
      <div className="flex w-full flex-col">
        <PageHeader
          breadcrumbs={[{ label: "Accueil", href: "/responsable" }, { label: "Statistiques" }]}
          title="Statistiques détaillées"
          description="Analyse approfondie des candidatures, répartition par évaluateur et statistiques par université."
        />
        <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/responsable" }, { label: "Statistiques" }]}
        title="Statistiques détaillées"
        description="Analyse approfondie des candidatures, répartition par évaluateur et statistiques par université."
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Session Comparison */}
        {sessionTypes.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {sessionTypes.map((session, index) => {
              const progressPercent = session.total > 0 ? Math.round((session.evaluated / session.total) * 100) : 0
              return (
                <Card key={session.type_id ?? index}>
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg",
                            index === 0
                              ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
                          )}
                        >
                          <BarChart3 className="h-4 w-4" />
                        </div>
                        {session.type || "Autre"}
                      </CardTitle>
                      <Badge variant="outline">{parseFloat(session.acceptance_rate).toFixed(1)}% acceptés</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-foreground text-2xl font-bold">{session.total}</p>
                        <p className="text-muted-foreground text-xs">Total</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{session.accepted}</p>
                        <p className="text-muted-foreground text-xs">Admis</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{session.pending}</p>
                        <p className="text-muted-foreground text-xs">En attente</p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progression</span>
                        <span className="font-medium">{progressPercent}%</span>
                      </div>
                      <Progress value={progressPercent} variant="primary" className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Evaluator Workload */}
        {evaluators.length > 0 && (
          <Card>
            <CardHeader className="border-border border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">Répartition par évaluateur</CardTitle>
                  <p className="text-muted-foreground text-sm">Charge de travail et progression de chaque évaluateur</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full border-collapse text-left">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">Évaluateur</th>
                    <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">Assignées</th>
                    <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">Traitées</th>
                    <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">En attente</th>
                    <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">% du total</th>
                    <th className="text-muted-foreground w-1/4 px-6 py-3 text-xs font-semibold uppercase">Progression</th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {evaluators.map((evaluator, index) => {
                    const completionRate = Math.round(parseFloat(evaluator.completion_rate))
                    const initials = `${evaluator.prenom[0] || ""}${evaluator.nom[0] || ""}`.toUpperCase()
                    const colorClass = avatarColors[index % avatarColors.length]
                    return (
                      <tr key={evaluator.evaluateur_id} className="hover:bg-secondary/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm",
                                colorClass
                              )}
                            >
                              {initials}
                            </div>
                            <span className="text-foreground font-medium">
                              {evaluator.prenom} {evaluator.nom}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-foreground font-semibold">{evaluator.assigned}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {evaluator.treated}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "font-semibold",
                              evaluator.pending > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
                            )}
                          >
                            {evaluator.pending}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="outline">{parseFloat(evaluator.workload_percentage).toFixed(1)}%</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Progress
                              value={completionRate}
                              variant={completionRate === 100 ? "success" : "primary"}
                              className="h-2 flex-1"
                            />
                            <span className="text-muted-foreground w-12 text-right text-sm font-medium">
                              {completionRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <div className="border-border bg-secondary/50 flex items-center justify-between border-t px-6 py-4">
                <span className="text-muted-foreground text-sm">
                  Total: <span className="text-foreground font-semibold">{totalAssigned}</span> candidatures assignées
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* University Statistics & Geographic Distribution */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* University Statistics */}
          <Card className="xl:col-span-2">
            <CardHeader className="border-border border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">Statistiques par université</CardTitle>
                  <p className="text-muted-foreground text-sm">Historique des candidatures et taux de recrutement</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">Université</th>
                      <th className="text-muted-foreground px-6 py-3 text-xs font-semibold uppercase">Pays</th>
                      <th className="text-muted-foreground px-6 py-3 text-center text-xs font-semibold uppercase">
                        {currentYear}
                      </th>
                      <th className="text-muted-foreground px-6 py-3 text-center text-xs font-semibold uppercase">
                        Avant {currentYear}
                      </th>
                      <th className="text-muted-foreground px-6 py-3 text-center text-xs font-semibold uppercase">
                        Recrutés
                      </th>
                      <th className="text-muted-foreground px-6 py-3 text-center text-xs font-semibold uppercase">
                        Taux
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-border divide-y">
                    {universities.map((uni) => {
                      const rate = parseFloat(uni.success_rate)
                      return (
                        <tr key={uni.universite_id} className="hover:bg-secondary/50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="text-foreground font-medium">{uni.nom}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-muted-foreground text-sm">{uni.pays || "-"}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-foreground font-semibold">{uni.candidatures_current_year}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-muted-foreground">{uni.candidatures_previous_years}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{uni.recruited}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Badge variant={rate >= 50 ? "success" : rate >= 40 ? "warning" : "danger"}>
                              {rate.toFixed(1)}%
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                    {universities.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-muted-foreground px-6 py-8 text-center text-sm">
                          Aucune donnée disponible
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Geographic Distribution */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="text-muted-foreground h-5 w-5" />
                Distribution géographique
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {geoDist.map((stat, index) => (
                <div key={index}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-foreground text-sm font-medium">{stat.pays || "Inconnu"}</span>
                    <div className="text-right">
                      <span className="text-foreground text-sm font-bold">{stat.count}</span>
                      <span className="text-muted-foreground ml-1 text-xs">({parseFloat(stat.percentage).toFixed(1)}%)</span>
                    </div>
                  </div>
                  <Progress value={parseFloat(stat.percentage)} variant="primary" className="h-2" />
                </div>
              ))}
              {geoDist.length === 0 && (
                <p className="text-muted-foreground text-center text-sm">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Diploma Level Distribution */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <GraduationCap className="text-muted-foreground h-5 w-5" />
              Distribution par niveau de diplôme
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {diplomaLevels.map((stat, index) => (
                <div key={index} className="border-border bg-secondary flex flex-col rounded-lg border p-4 text-center">
                  <span className="text-muted-foreground mb-2 text-sm font-medium">{stat.niveau || "Autre"}</span>
                  <span className="text-foreground text-3xl font-black">{stat.count}</span>
                  <span className="text-muted-foreground mt-1 text-xs">{parseFloat(stat.percentage).toFixed(1)}% du total</span>
                  <Progress
                    value={parseFloat(stat.percentage)}
                    variant={index === 0 ? "primary" : index === 1 ? "success" : index === 2 ? "warning" : "primary"}
                    className="mt-3 h-1.5"
                  />
                </div>
              ))}
              {diplomaLevels.length === 0 && (
                <p className="text-muted-foreground col-span-4 text-center text-sm">Aucune donnée disponible</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
