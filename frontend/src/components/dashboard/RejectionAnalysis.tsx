import { FilterX } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface RejectionItem {
  label: string
  count: number
  percentage: number
  variant: "danger" | "orange"
}

interface RejectionAnalysisProps {
  data?: RejectionItem[]
}

const defaultData: RejectionItem[] = [
  {
    label: "Candidats hors profil",
    count: 124,
    percentage: 10,
    variant: "danger",
  },
  {
    label: "Candidats avec un niveau insuffisant",
    count: 285,
    percentage: 23,
    variant: "orange",
  },
]

export function RejectionAnalysis({ data = defaultData }: RejectionAnalysisProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FilterX className="h-5 w-5 text-muted-foreground" />
          Analyse des refus
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {data.map((item, index) => (
          <div key={index}>
            <div className="mb-2 flex items-end justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {item.label}
              </span>
              <div className="text-right">
                <span className="text-lg font-bold text-foreground">
                  {item.count}
                </span>
                <span className="ml-1 text-xs text-muted-foreground">
                  ({item.percentage}%)
                </span>
              </div>
            </div>
            <Progress value={item.percentage} variant={item.variant} className="h-3" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
