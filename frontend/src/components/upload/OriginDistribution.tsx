"use client"

import { MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export interface OriginStat {
  label: string
  percentage: number
  count: number
  color?: string
}

interface OriginDistributionProps {
  stats: OriginStat[]
  qualityScore: number
}

const defaultColors = [
  "bg-primary",
  "bg-blue-500",
  "bg-sky-300",
  "bg-indigo-500",
  "bg-violet-500",
]

export function OriginDistribution({
  stats,
  qualityScore,
}: OriginDistributionProps) {
  return (
    <Card className="flex flex-1 flex-col">
      <CardHeader className="flex-row items-center justify-between pb-6">
        <CardTitle className="text-base">Distribution des origines</CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <div className="space-y-6">
          {stats.map((stat, index) => (
            <div key={stat.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-muted-foreground">
                  {stat.label}
                </span>
                <span className="font-bold text-foreground">{stat.percentage}%</span>
              </div>
              <Progress
                value={stat.percentage}
                className="h-2.5"
                indicatorClassName={cn(stat.color || defaultColors[index % defaultColors.length])}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.count} Candidats
              </p>
            </div>
          ))}
        </div>

        {/* Data Quality Score */}
        <div className="mt-8 flex items-center gap-4 border-t border-border pt-6">
          <div
            className="relative flex h-16 w-16 shrink-0 items-center justify-center"
            style={{
              background: `conic-gradient(hsl(var(--primary)) ${qualityScore}%, transparent 0)`,
              borderRadius: "50%",
            }}
          >
            <div className="absolute inset-1 rounded-full bg-card" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Score de qualité des données</p>
            <p className="text-xs text-muted-foreground">
              Basé sur la complétude des candidatures
            </p>
            <p className="mt-1 text-xl font-black text-primary">{qualityScore}/100</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
