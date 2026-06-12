"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Users, Search, UserPlus, Trash2, UserX, CalendarClock, Clock, PlusCircle, Shuffle, UserCheck, ClockArrowUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
import { SessionTypeToggle } from "@/components/sessions"
import { useEvaluateurs } from "@/api/hooks/useEvaluateurs"
import { useResponsableSessionCreate } from "@/api/hooks/responsable"
import type { Evaluateur } from "@/api/types"
import { SESSION_TYPE_MAP, EVALUATOR_COLORS, EVALUATOR_COLOR_CLASSES } from "@/lib/constants"
import { responsableSessionFormSchema, type ResponsableSessionFormData } from "@/lib/schemas"
import { Skeleton } from "@/components/ui/skeleton"

function getInitials(nom: string, prenom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase()
}

function getColorForEvaluator(id: number): string {
  return EVALUATOR_COLORS[id % EVALUATOR_COLORS.length]
}

function getDefaultStartDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  // If we're in September or later, use current year; otherwise use previous year
  const startYear = month >= 8 ? year : year - 1

  // Default to September 1st of the academic year
  return new Date(startYear, 8, 1).toISOString().slice(0, 16)
}

function getDefaultEndDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  // End date should be in the next calendar year
  const endYear = month >= 8 ? year + 1 : year

  // Default to June 30th of the academic year
  return new Date(endYear, 5, 30).toISOString().slice(0, 16)
}

export default function CreateSessionPage() {
  const router = useRouter()
  const [selectedEvaluatorIds, setSelectedEvaluatorIds] = useState<Set<number>>(new Set())
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { data: evaluateursData, isLoading: isLoadingEvaluateurs } = useEvaluateurs(debouncedSearch)
  const { mutate: createSession, isPending: isSubmitting } = useResponsableSessionCreate()

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchValue])

  const allEvaluators = evaluateursData?.data || []

  const form = useForm<ResponsableSessionFormData>({
    resolver: zodResolver(responsableSessionFormSchema),
    defaultValues: {
      nom: "",
      date_debut: getDefaultStartDate(),
      date_fin: getDefaultEndDate(),
      type_id: SESSION_TYPE_MAP.eef,
      evaluateurs_ids: [],
      distribution_mode: "round_robin"
    }
  })

  const selectedEvaluators = useMemo(() => {
    return allEvaluators.filter((e: Evaluateur) => selectedEvaluatorIds.has(e.id))
  }, [allEvaluators, selectedEvaluatorIds])

  const availableEvaluators = useMemo(() => {
    return allEvaluators.filter((e: Evaluateur) => !selectedEvaluatorIds.has(e.id))
  }, [allEvaluators, selectedEvaluatorIds])

  const onSubmit = (data: ResponsableSessionFormData) => {
    setSubmitError(null)
    const dateDebut = new Date(data.date_debut).toISOString().split("T")[0]
    const dateFin = new Date(data.date_fin).toISOString().split("T")[0]

    createSession(
      {
        nom: data.nom,
        date_debut: dateDebut,
        date_fin: dateFin,
        type_id: data.type_id,
        evaluateurs_ids: Array.from(selectedEvaluatorIds),
        distribution_mode: data.distribution_mode
      },
      {
        onSuccess: () => {
          router.push("/responsable/sessions")
        },
        onError: (error: Error) => {
          const errorMessage =
            (error && typeof error === "object" && "response" in error &&
             typeof error.response === "object" && error.response !== null &&
             "data" in error.response && typeof error.response.data === "object" &&
             error.response.data !== null && "message" in error.response.data &&
             typeof error.response.data.message === "string")
              ? error.response.data.message
              : error.message || "Une erreur est survenue lors de la création de la session";
          setSubmitError(errorMessage)
        }
      }
    )
  }

  const handleAddEvaluator = (evaluator: Evaluateur) => {
    setSelectedEvaluatorIds((prev) => new Set([...prev, evaluator.id]))
  }

  const handleRemoveEvaluator = (evaluator: Evaluateur) => {
    setSelectedEvaluatorIds((prev) => {
      const next = new Set(prev)
      next.delete(evaluator.id)
      return next
    })
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    setSearchValue("")
    setDebouncedSearch("")
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: "Créer" }
        ]}
        title="Gestion des sessions"
        description="Créez une nouvelle session d'évaluation pour la période académique à venir et constituez votre équipe d'évaluation."
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Session Configuration Form */}
              <div className="lg:col-span-5">
                <Card className="flex h-full flex-col">
                  <CardHeader className="pb-6">
                    <CardTitle className="text-xl">Configuration de la session</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-6">
                    {/* Session Name */}
                    <FormField
                      control={form.control}
                      name="nom"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom de la session</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Master 2 Data Science" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Type */}
                    <FormField
                      control={form.control}
                      name="type_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type de candidature</FormLabel>
                          <FormControl>
                            <SessionTypeToggle
                              value={field.value === SESSION_TYPE_MAP.eef ? "eef" : "ecandidats"}
                              onChange={(val) => field.onChange(SESSION_TYPE_MAP[val])}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Start Date */}
                    <FormField
                      control={form.control}
                      name="date_debut"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date d'ouverture des soumissions</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" icon={<CalendarClock className="h-5 w-5" />} {...field} />
                          </FormControl>
                          <FormDescription>Date à laquelle les candidatures seront ouvertes.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Deadline */}
                    <FormField
                      control={form.control}
                      name="date_fin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date limite de soumission</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" icon={<Clock className="h-5 w-5" />} {...field} />
                          </FormControl>
                          <FormDescription>Les évaluations seront verrouillées après cette date.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Distribution Mode */}
                    <FormField
                      control={form.control}
                      name="distribution_mode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Attribution des candidatures</FormLabel>
                          <FormDescription>
                            Comment les candidatures seront assignées aux évaluateurs lors de l'import.
                          </FormDescription>
                          <FormControl>
                            <div className="flex flex-col gap-2 pt-1">
                              {([
                                {
                                  value: "round_robin" as const,
                                  icon: Shuffle,
                                  label: "Round-robin automatique",
                                  description: "Répartition équitable à l'import"
                                },
                                {
                                  value: "responsable" as const,
                                  icon: UserCheck,
                                  label: "Assignées au responsable",
                                  description: "Toutes assignées à vous par défaut"
                                },
                                {
                                  value: "none" as const,
                                  icon: ClockArrowUp,
                                  label: "Distribuer plus tard",
                                  description: "Aucun évaluateur assigné à l'import"
                                }
                              ]).map((option) => {
                                const isSelected = field.value === option.value
                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => field.onChange(option.value)}
                                    className={cn(
                                      "flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors cursor-pointer",
                                      isSelected
                                        ? "border-primary bg-primary/5 ring-primary/20 ring-1"
                                        : "border-border hover:bg-secondary/50"
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                                        isSelected
                                          ? "bg-primary/10 text-primary"
                                          : "bg-secondary text-muted-foreground"
                                      )}
                                    >
                                      <option.icon className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col">
                                      <span className={cn("text-sm font-medium", isSelected ? "text-primary" : "text-foreground")}>
                                        {option.label}
                                      </span>
                                      <span className="text-muted-foreground text-xs">{option.description}</span>
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex-1" />

                    {/* Error Message */}
                    {submitError && (
                      <div className="border-destructive/50 bg-destructive/10 rounded-lg border p-4">
                        <p className="text-destructive text-sm font-medium">{submitError}</p>
                      </div>
                    )}

                    {/* Submit Button */}
                    <Button type="submit" className="mt-4 h-12 w-full shadow-md" disabled={isSubmitting}>
                      <PlusCircle className="h-5 w-5" />
                      <span>Créer la session</span>
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Selected Evaluators Card */}
              <div className="lg:col-span-7">
                <Card className="flex h-full flex-col overflow-hidden">
                  <CardHeader className="border-border border-b pb-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="mb-1 flex items-center gap-3">
                          <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                            <Users className="h-5 w-5" />
                          </div>
                          <CardTitle className="text-xl">Équipe d'évaluation</CardTitle>
                        </div>
                        <p className="text-muted-foreground text-sm">
                          Sélectionnez les collègues assignés à cette session.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="text-primary hover:bg-primary/10"
                        onClick={() => setIsDialogOpen(true)}
                        disabled={isLoadingEvaluateurs}
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Ajouter</span>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-auto p-0">
                    {selectedEvaluators.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <div className="bg-secondary mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                          <UserX className="text-muted-foreground h-8 w-8" />
                        </div>
                        <h3 className="text-foreground mb-1 text-lg font-bold">Aucun évaluateur assigné</h3>
                        <p className="text-muted-foreground mb-6 max-w-sm text-center text-sm">
                          Ajoutez des évaluateurs à cette session pour commencer l'évaluation des candidatures.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          className="text-primary"
                          onClick={() => setIsDialogOpen(true)}
                          disabled={isLoadingEvaluateurs}
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>Ajouter des évaluateurs</span>
                        </Button>
                      </div>
                    ) : (
                      <table className="w-full border-collapse text-left">
                        <thead className="bg-secondary sticky top-0 z-10">
                          <tr>
                            <th className="text-muted-foreground w-1/2 px-6 py-3 text-xs font-semibold uppercase">
                              Évaluateur
                            </th>
                            <th className="text-muted-foreground hidden w-1/3 px-6 py-3 text-xs font-semibold uppercase sm:table-cell">
                              Contact
                            </th>
                            <th className="text-muted-foreground w-20 px-6 py-3 text-right text-xs font-semibold uppercase">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-border divide-y">
                          {selectedEvaluators.map((evaluator: Evaluateur) => {
                            const initials = getInitials(evaluator.nom, evaluator.prenom)
                            const color = getColorForEvaluator(evaluator.id)
                            return (
                              <tr key={evaluator.id} className="group hover:bg-secondary/50 transition-colors">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={cn(
                                        "border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm",
                                        EVALUATOR_COLOR_CLASSES[color]
                                      )}
                                    >
                                      {initials}
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-foreground font-medium">
                                        {evaluator.prenom} {evaluator.nom}
                                      </span>
                                      <span className="text-muted-foreground text-xs sm:hidden">{evaluator.email}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="hidden px-6 py-4 sm:table-cell">
                                  <span className="text-muted-foreground text-sm">{evaluator.email}</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 w-8"
                                    onClick={() => handleRemoveEvaluator(evaluator)}
                                    aria-label={`Retirer ${evaluator.prenom} ${evaluator.nom}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    )}
                  </CardContent>
                  {selectedEvaluators.length > 0 && (
                    <div className="border-border bg-secondary/50 flex items-center justify-between border-t px-4 py-4">
                      <span className="text-muted-foreground text-xs">
                        {selectedEvaluators.length} évaluateur{selectedEvaluators.length > 1 ? "s" : ""} assigné
                        {selectedEvaluators.length > 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </form>
      </Form>

      {/* Add Evaluator Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-lg">
                <UserPlus className="h-4 w-4" />
              </div>
              Sélectionner des évaluateurs
            </DialogTitle>
            <DialogDescription>Choisissez parmi les évaluateurs disponibles pour cette session.</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>
          <div className="max-h-75 overflow-y-auto">
            {isLoadingEvaluateurs ? (
              <div className="space-y-3 p-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                ))}
              </div>
            ) : availableEvaluators.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <UserX className="text-muted-foreground mb-2 h-8 w-8" />
                <p className="text-muted-foreground text-sm">
                  {debouncedSearch
                    ? `Aucun résultat pour "${debouncedSearch}"`
                    : "Tous les évaluateurs sont déjà assignés"}
                </p>
              </div>
            ) : (
              <div className="divide-border divide-y">
                {availableEvaluators.map((evaluator: Evaluateur) => {
                  const initials = getInitials(evaluator.nom, evaluator.prenom)
                  const color = getColorForEvaluator(evaluator.id)
                  return (
                    <button
                      key={evaluator.id}
                      className="group hover:bg-secondary/50 flex w-full cursor-pointer items-center gap-3 px-2 py-3 text-left transition-colors"
                      onClick={() => handleAddEvaluator(evaluator)}
                    >
                      <div
                        className={cn(
                          "border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm",
                          EVALUATOR_COLOR_CLASSES[color]
                        )}
                      >
                        {initials}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <span className="text-foreground font-medium">
                          {evaluator.prenom} {evaluator.nom}
                        </span>
                        <span className="text-muted-foreground text-xs">{evaluator.email}</span>
                      </div>
                      <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100">
                        <UserPlus className="h-4 w-4" />
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleDialogClose}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
