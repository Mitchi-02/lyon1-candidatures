import { PieChart } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface Category {
  label: string
  count: number
  subtitle: string
  percentage: number
  colorClass: string
  progressVariant: "success" | "warning" | "danger" | "primary"
}

interface CategorizationDistributionProps {
  data?: Category[]
}

const defaultData: Category[] = [
  {
    label: "OUI++",
    count: 42,
    subtitle: "Meilleur classement",
    percentage: 15,
    colorClass: "text-emerald-600 dark:text-emerald-400",
    progressVariant: "success",
  },
  {
    label: "OUI",
    count: 156,
    subtitle: "Admis",
    percentage: 45,
    colorClass: "text-green-600 dark:text-green-400",
    progressVariant: "success",
  },
  {
    label: "PEUT-ÊTRE",
    count: 89,
    subtitle: "Liste d'attente",
    percentage: 25,
    colorClass: "text-amber-600 dark:text-amber-400",
    progressVariant: "warning",
  },
  {
    label: "NON",
    count: 54,
    subtitle: "Refusés",
    percentage: 15,
    colorClass: "text-red-600 dark:text-red-400",
    progressVariant: "danger",
  },
]

export function CategorizationDistribution({
  data = defaultData,
}: CategorizationDistributionProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <PieChart className="h-5 w-5 text-muted-foreground" />
          Distribution des catégories
        </CardTitle>
        <p className="text-sm text-muted-foreground">Candidatures catégorisées et évaluées</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {data.map((category, index) => (
            <div
              key={index}
              className="flex flex-col rounded-lg border border-border bg-secondary p-3 text-center"
            >
              <span className={cn("mb-1 text-sm font-bold", category.colorClass)}>
                {category.label}
              </span>
              <span className="text-2xl font-black text-foreground">
                {category.count}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                {category.subtitle}
              </span>
              <Progress
                value={category.percentage}
                variant={category.progressVariant}
                className="mt-3 h-1.5"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
