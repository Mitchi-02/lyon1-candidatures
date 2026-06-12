"use client"

import { useState, useMemo } from "react"
import { Users, Search, UserPlus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"

export interface Evaluator {
  id: string
  name: string
  email: string
  avatarUrl?: string
  initials: string
  color: "blue" | "emerald" | "purple" | "orange" | "pink"
}

interface EvaluatorsTableProps {
  evaluators: Evaluator[]
  onAddEvaluator: () => void
  onRemoveEvaluator: (evaluator: Evaluator) => void
}

const colorClasses: Record<Evaluator["color"], string> = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  emerald: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
  purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300",
  orange: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300",
  pink: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300",
}

export function EvaluatorsTable({
  evaluators,
  onAddEvaluator,
  onRemoveEvaluator,
}: EvaluatorsTableProps) {
  const [searchValue, setSearchValue] = useState("")

  const filteredEvaluators = useMemo(() => {
    if (!searchValue) return evaluators
    const search = searchValue.toLowerCase()
    return evaluators.filter(
      (evaluator) =>
        evaluator.name.toLowerCase().includes(search) ||
        evaluator.email.toLowerCase().includes(search)
    )
  }, [evaluators, searchValue])

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="border-b border-border pb-6">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-1 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="h-5 w-5" />
              </div>
              <CardTitle className="text-xl">Équipe d'évaluation</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Gérez les collègues assignés à l'examen des candidatures.
            </p>
          </div>
          <Button
            variant="outline"
            className="text-primary hover:bg-primary/10"
            onClick={onAddEvaluator}
          >
            <UserPlus className="h-4 w-4" />
            <span>Ajouter un collègue</span>
          </Button>
        </div>
        <Input
          type="text"
          placeholder="Rechercher par nom ou email..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          icon={<Search className="h-5 w-5" />}
        />
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-secondary">
            <tr>
              <th className="w-1/2 px-6 py-3 text-xs font-semibold uppercase text-muted-foreground">
                Évaluateur
              </th>
              <th className="hidden w-1/3 px-6 py-3 text-xs font-semibold uppercase text-muted-foreground sm:table-cell">
                Contact
              </th>
              <th className="w-20 px-6 py-3 text-right text-xs font-semibold uppercase text-muted-foreground">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredEvaluators.map((evaluator) => (
              <tr
                key={evaluator.id}
                className="group transition-colors hover:bg-secondary/50"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {evaluator.avatarUrl ? (
                      <Avatar
                        src={evaluator.avatarUrl}
                        alt={evaluator.name}
                        size="lg"
                        className="border-2 border-card shadow-sm"
                      />
                    ) : (
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full border-2 border-card text-sm font-bold shadow-sm",
                          colorClasses[evaluator.color]
                        )}
                      >
                        {evaluator.initials}
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {evaluator.name}
                      </span>
                      <span className="text-xs text-muted-foreground sm:hidden">
                        {evaluator.email}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="hidden px-6 py-4 sm:table-cell">
                  <span className="text-sm text-muted-foreground">
                    {evaluator.email}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onRemoveEvaluator(evaluator)}
                    aria-label={`Retirer ${evaluator.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
      <div className="flex items-center justify-between border-t border-border bg-secondary/50 px-4 py-4">
        <span className="text-xs text-muted-foreground">
          Affichage de {filteredEvaluators.length} sur {evaluators.length}{" "}
          évaluateurs
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Précédent
          </Button>
          <Button variant="outline" size="sm" disabled>
            Suivant
          </Button>
        </div>
      </div>
    </Card>
  )
}
