"use client"

import { useState, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Search, UserPlus, Trash2, Mail, UserX } from "lucide-react"

import { cn } from "@/lib/utils"
import { DEBOUNCE_DELAY } from "@/lib/constants"
import useDebounce from "@/lib/hooks/useDebounce"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useEvaluateurs, useEvaluateurCreate, useEvaluateurDelete } from "@/api/hooks/useEvaluateurs"
import type { Evaluateur } from "@/api/types"

const evaluateurFormSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  prenom: z.string().min(1, "Le prénom est requis"),
  email: z.string().min(1, "L'email est requis").email("Format d'email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères")
})

type EvaluateurFormData = z.infer<typeof evaluateurFormSchema>

const colors = ["blue", "emerald", "purple", "orange", "pink"] as const
type Color = (typeof colors)[number]

const colorClasses: Record<Color, string> = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  emerald: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
  purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300",
  orange: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300",
  pink: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300"
}

const getInitials = (nom: string, prenom: string): string => {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase()
}

const getColor = (id: number): Color => {
  return colors[id % colors.length]
}

export default function EvaluateursPage() {
  const [searchValue, setSearchValue] = useState("")
  const [debouncedSearchValue, setDebouncedSearchValue] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [generalError, setGeneralError] = useState("")
  const [evaluatorToDelete, setEvaluatorToDelete] = useState<Evaluateur | null>(null)

  const form = useForm<EvaluateurFormData>({
    resolver: zodResolver(evaluateurFormSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      email: "",
      password: ""
    }
  })

  const debouncedSetSearch = useMemo(
    () =>
      useDebounce((value: string) => {
        setDebouncedSearchValue(value)
      }, DEBOUNCE_DELAY.SEARCH),
    []
  )

  const handleSearchChange = (value: string) => {
    setSearchValue(value)
    debouncedSetSearch(undefined, value)
  }

  const { data: evaluateursResponse, isLoading, error } = useEvaluateurs(debouncedSearchValue || undefined)
  const createMutation = useEvaluateurCreate()
  const deleteMutation = useEvaluateurDelete()

  const evaluators = evaluateursResponse?.data || []

  const handleAddEvaluator = async (formData: EvaluateurFormData) => {
    setGeneralError("")

    try {
      await createMutation.mutateAsync(formData)
      setIsDialogOpen(false)
      form.reset()
    } catch (error: unknown) {
      const errorMessage =
        (error && typeof error === "object" && "response" in error &&
         typeof error.response === "object" && error.response !== null &&
         "data" in error.response && typeof error.response.data === "object" &&
         error.response.data !== null && "message" in error.response.data &&
         typeof error.response.data.message === "string")
          ? error.response.data.message
          : "Erreur lors de l'ajout de l'évaluateur";
      setGeneralError(errorMessage)
    }
  }

  const handleDelete = (evaluator: Evaluateur) => {
    setEvaluatorToDelete(evaluator)
  }

  const confirmDelete = () => {
    if (evaluatorToDelete) {
      deleteMutation.mutate(evaluatorToDelete.id, {
        onSuccess: () => {
          setEvaluatorToDelete(null)
        }
      })
    }
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    form.reset()
    setGeneralError("")
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Accueil", href: "/responsable" }, { label: "Évaluateurs" }]}
        title="Gestion des évaluateurs"
        description="Ajoutez et gérez les collègues qui évalueront les candidatures M2."
        actions={
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 text-sm font-medium">
              Total: <span className="text-foreground ml-1 font-bold">{evaluators.length}</span>
            </Badge>
            <Button className="shadow-primary/20 gap-2 shadow-lg" onClick={() => setIsDialogOpen(true)}>
              <UserPlus className="h-4 w-4" />
              <span>Ajouter un évaluateur</span>
            </Button>
          </div>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Search Bar - Always visible */}
        <div className="border-border bg-card rounded-xl border p-4">
          <Input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            icon={<Search className="h-5 w-5" />}
          />
        </div>

        {isLoading ? (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-2 h-3 w-48" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-destructive">Erreur lors du chargement des évaluateurs</p>
          </div>
        ) : evaluators.length === 0 ? (
          <EmptyState
            icon={UserX}
            title="Aucun évaluateur"
            description="Commencez par ajouter des évaluateurs pour constituer votre équipe d'évaluation."
            action={
              <Button variant="outline" className="text-primary" onClick={() => setIsDialogOpen(true)}>
                <UserPlus className="h-4 w-4" />
                <span>Ajouter un évaluateur</span>
              </Button>
            }
          />
        ) : evaluators.length === 0 ? (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <div className="flex flex-col items-center justify-center py-12">
              <UserX className="text-muted-foreground mb-2 h-8 w-8" />
              <p className="text-muted-foreground text-sm">Aucun résultat pour "{searchValue}"</p>
            </div>
          </div>
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-xl border">
            <table className="w-full border-collapse text-left">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-muted-foreground w-1/2 px-6 py-3 text-xs font-semibold uppercase">Évaluateur</th>
                  <th className="text-muted-foreground hidden w-1/3 px-6 py-3 text-xs font-semibold uppercase sm:table-cell">
                    Contact
                  </th>
                  <th className="text-muted-foreground w-20 px-6 py-3 text-right text-xs font-semibold uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {evaluators.map((evaluator) => {
                  const initials = getInitials(evaluator.nom, evaluator.prenom)
                  const color = getColor(evaluator.id)
                  const fullName = `${evaluator.prenom} ${evaluator.nom}`

                  return (
                    <tr key={evaluator.id} className="group hover:bg-secondary/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "border-card flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm",
                              colorClasses[color]
                            )}
                          >
                            {initials}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-foreground font-medium">{fullName}</span>
                            <span className="text-muted-foreground text-xs sm:hidden">{evaluator.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-6 py-4 sm:table-cell">
                        <span className="text-muted-foreground text-sm">{evaluator.email}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 w-8"
                          onClick={() => handleDelete(evaluator)}
                          aria-label={`Retirer ${fullName}`}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="border-border bg-secondary/50 flex items-center justify-between border-t px-4 py-4">
              <span className="text-muted-foreground text-xs">
                Affichage de {evaluators.length} sur {evaluators.length} évaluateurs
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Add Evaluator Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-lg">
                <UserPlus className="h-4 w-4" />
              </div>
              Ajouter un évaluateur
            </DialogTitle>
            <DialogDescription>
              Remplissez les informations du collègue que vous souhaitez ajouter à l'équipe d'évaluation.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAddEvaluator)} className="flex flex-col gap-4 py-4">
              <FormField
                control={form.control}
                name="nom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="Dupont" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prenom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="Jean" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adresse email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="prenom.nom@univ-lyon1.fr" icon={<Mail className="h-5 w-5" />} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mot de passe</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {generalError && (
                <div className="bg-destructive/10 rounded-md p-3">
                  <p className="text-destructive text-sm">{generalError}</p>
                </div>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleDialogClose} disabled={createMutation.isPending}>
                  Annuler
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Ajout en cours..." : "Ajouter"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={evaluatorToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setEvaluatorToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer l'évaluateur "{evaluatorToDelete?.prenom} {evaluatorToDelete?.nom}" ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              loading={deleteMutation.isPending}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
