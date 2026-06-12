"use client"

import { useState, useMemo, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Users, Search, UserPlus, Trash2, UserX, Calendar, CalendarClock, Clock, Save, Loader2 } from "lucide-react"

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
import { useResponsableSession, useResponsableSessionUpdate } from "@/api/hooks/responsable"
import { useSessionStatuses } from "@/api/hooks/usePublic"
import type { Evaluateur } from "@/api/types"
import { SESSION_TYPE_MAP, EVALUATOR_COLORS, EVALUATOR_COLOR_CLASSES } from "@/lib/constants"
import { Select } from "@/components/ui/select"
import { responsableSessionFormSchema, type ResponsableSessionFormData } from "@/lib/schemas"
import { Skeleton } from "@/components/ui/skeleton"

function getInitials(nom: string, prenom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase()
}

function getColorForEvaluator(id: number): string {
  return EVALUATOR_COLORS[id % EVALUATOR_COLORS.length]
}

function getAcademicYearFromDate(dateStr: string): string {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = date.getMonth()
  if (month >= 8) {
    return `${year}-${year + 1}`
  }
  return `${year - 1}-${year}`
}

function formatDateForInput(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toISOString().slice(0, 16)
}

export default function ModifySessionPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("sessionId")

  const [selectedEvaluatorIds, setSelectedEvaluatorIds] = useState<Set<number>>(new Set())
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  const { data: sessionData, isLoading: isLoadingSession } = useResponsableSession(sessionId ? parseInt(sessionId) : 0)
  const { data: evaluateursData, isLoading: isLoadingEvaluateurs } = useEvaluateurs(debouncedSearch)
  const { data: sessionStatusesData } = useSessionStatuses()
  const { mutate: updateSession, isPending: isSubmitting } = useResponsableSessionUpdate()

  const session = sessionData?.data
  const sessionStatuses = sessionStatusesData ?? []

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
      date_debut: "",
      date_fin: "",
      type_id: SESSION_TYPE_MAP.eef,
      status_id: undefined,
      evaluateurs_ids: []
    }
  })

  // Initialize form with session data
  useEffect(() => {
    if (session && !isInitialized) {
      form.reset({
        nom: session.nom,
        date_debut: formatDateForInput(session.date_debut),
        date_fin: formatDateForInput(session.date_fin),
        type_id: session.type?.id,
        status_id: session.status?.id,
        evaluateurs_ids: session.evaluateurs?.map((e) => e.id) || []
      })

      // Initialize selected evaluator IDs
      if (session.evaluateurs) {
        setSelectedEvaluatorIds(new Set(session.evaluateurs.map((e) => e.id)))
      }

      setIsInitialized(true)
    }
  }, [session, form, isInitialized])

  const academicYear = session?.date_debut ? getAcademicYearFromDate(session.date_debut) : ""

  const selectedEvaluators = useMemo(() => {
    // Combine evaluators from search results with those already in the session
    const sessionEvaluators = session?.evaluateurs || []
    const allKnownEvaluators = [...allEvaluators]

    // Add session evaluators that might not be in the search results
    sessionEvaluators.forEach((se) => {
      if (!allKnownEvaluators.some((e) => e.id === se.id)) {
        allKnownEvaluators.push(se as Evaluateur)
      }
    })

    return allKnownEvaluators.filter((e: Evaluateur) => selectedEvaluatorIds.has(e.id))
  }, [allEvaluators, selectedEvaluatorIds, session?.evaluateurs])

  const availableEvaluators = useMemo(() => {
    return allEvaluators.filter((e: Evaluateur) => !selectedEvaluatorIds.has(e.id))
  }, [allEvaluators, selectedEvaluatorIds])

  const onSubmit = (data: ResponsableSessionFormData) => {
    if (!sessionId) return

    setSubmitError(null)
    const dateDebut = new Date(data.date_debut).toISOString().split("T")[0]

    updateSession(
      {
        id: parseInt(sessionId),
        payload: {
          nom: data.nom,
          date_debut: dateDebut,
          type_id: data.type_id,
          status_id: data.status_id,
          evaluateurs_ids: Array.from(selectedEvaluatorIds)
        }
      },
      {
        onSuccess: () => {
          router.push("/responsable/sessions")
        },
        onError: (error: Error) => {
          const errorMessage =
            error &&
            typeof error === "object" &&
            "response" in error &&
            typeof error.response === "object" &&
            error.response !== null &&
            "data" in error.response &&
            typeof error.response.data === "object" &&
            error.response.data !== null &&
            "message" in error.response.data &&
            typeof error.response.data.message === "string"
              ? error.response.data.message
              : error.message || "Une erreur est survenue lors de la modification de la session"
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

  if (!sessionId) {
    return (
      <div className="flex w-full flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Session non trouvée</p>
      </div>
    )
  }

  if (isLoadingSession) {
    return (
      <div className="flex w-full flex-col">
        <PageHeader
          breadcrumbs={[
            { label: "Accueil", href: "/" },
            { label: "Sessions", href: "/responsable/sessions" },
            { label: "Modifier" }
          ]}
          title="Gestion des sessions"
          description="Modifiez les informations de la session d'évaluation."
        />
        <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Card className="flex h-full flex-col">
                <CardHeader className="pb-6">
                  <Skeleton className="h-7 w-48" />
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-6">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-7">
              <Card className="flex h-full flex-col">
                <CardHeader className="border-border border-b pb-6">
                  <Skeleton className="h-7 w-48" />
                </CardHeader>
                <CardContent className="flex-1 p-6">
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: "Modifier" }
        ]}
        title="Gestion des sessions"
        description="Modifiez les informations de la session d'évaluation."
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

                    {/* Status */}
                    <FormField
                      control={form.control}
                      name="status_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Statut de la session</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value?.toString() || ""}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            >
                              <option value="">Sélectionner un statut</option>
                              {sessionStatuses.map((status) => (
                                <option key={status.id} value={status.id}>
                                  {status.nom}
                                </option>
                              ))}
                            </Select>
                          </FormControl>
                          <FormDescription>Définissez l'état actuel de la session.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Academic Year */}
                    <FormItem>
                      <FormLabel>Annee academique</FormLabel>
                      <Input
                        type="text"
                        value={academicYear}
                        readOnly
                        disabled
                        icon={<Calendar className="h-5 w-5" />}
                        className="cursor-not-allowed opacity-80"
                      />
                    </FormItem>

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
                          <FormDescription>Date a laquelle les candidatures seront ouvertes.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Deadline - Read Only */}
                    <FormField
                      control={form.control}
                      name="date_fin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date limite de soumission</FormLabel>
                          <FormControl>
                            <Input
                              type="datetime-local"
                              icon={<Clock className="h-5 w-5" />}
                              {...field}
                              disabled
                              className="cursor-not-allowed opacity-80"
                            />
                          </FormControl>
                          <FormDescription className="text-muted-foreground">
                            La date limite ne peut pas etre modifiee.
                          </FormDescription>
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
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                      <span>Enregistrer les modifications</span>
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
                          <CardTitle className="text-xl">Equipe d'evaluation</CardTitle>
                        </div>
                        <p className="text-muted-foreground text-sm">
                          Selectionnez les collegues assignes a cette session.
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
                        <h3 className="text-foreground mb-1 text-lg font-bold">Aucun evaluateur assigne</h3>
                        <p className="text-muted-foreground mb-6 max-w-sm text-center text-sm">
                          Ajoutez des evaluateurs a cette session pour commencer l'evaluation des candidatures.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          className="text-primary"
                          onClick={() => setIsDialogOpen(true)}
                          disabled={isLoadingEvaluateurs}
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>Ajouter des evaluateurs</span>
                        </Button>
                      </div>
                    ) : (
                      <table className="w-full border-collapse text-left">
                        <thead className="bg-secondary sticky top-0 z-10">
                          <tr>
                            <th className="text-muted-foreground w-1/2 px-6 py-3 text-xs font-semibold uppercase">
                              Evaluateur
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
                        {selectedEvaluators.length} evaluateur{selectedEvaluators.length > 1 ? "s" : ""} assigne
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
              Selectionner des evaluateurs
            </DialogTitle>
            <DialogDescription>Choisissez parmi les evaluateurs disponibles pour cette session.</DialogDescription>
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
                    ? `Aucun resultat pour "${debouncedSearch}"`
                    : "Tous les evaluateurs sont deja assignes"}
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
