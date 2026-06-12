"use client"

import Link from "next/link"
import { FolderOpen, PieChart, Gavel, AlertTriangle, PlusCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  StatsCard,
  RejectionAnalysis,
  CategorizationDistribution,
  SessionsTable,
  RecentActivity
} from "@/components/dashboard"
import { useResponsableDashboardStats } from "@/api/hooks/responsable"

function formatNumber(n: number): string {
  return n.toLocaleString("fr-FR")
}

function timeAgo(dateString: string): string {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return "à l'instant"
  if (diffMin < 60) return `il y a ${diffMin} min`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `il y a ${diffHours}h`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays === 1) return "hier"
  return `il y a ${diffDays} jours`
}

export default function DashboardPage() {
  const { data: statsResponse, isLoading } = useResponsableDashboardStats()
  const stats = statsResponse?.data

  const overview = stats?.overview
  const evalPercentage = overview ? parseFloat(overview.evaluation_percentage) : 0

  const rejectionData = stats?.rejection_analysis.map((r, i) => ({
    label: r.reason || "Autre",
    count: r.count,
    percentage: parseFloat(r.percentage),
    variant: (i === 0 ? "danger" : "orange") as "danger" | "orange"
  }))

  const categorizationData = stats?.categorization_distribution.map((c) => {
    const label = (c.categorie || "Autre").toUpperCase()
    const percentage = parseFloat(c.percentage)
    let colorClass = "text-foreground"
    let progressVariant: "success" | "warning" | "danger" | "primary" = "primary"
    const normalized = label.toLowerCase()
    if (normalized.includes("oui++") || normalized.includes("oui +")) {
      colorClass = "text-emerald-600 dark:text-emerald-400"
      progressVariant = "success"
    } else if (normalized === "oui") {
      colorClass = "text-green-600 dark:text-green-400"
      progressVariant = "success"
    } else if (normalized.includes("peut") || normalized.includes("attente")) {
      colorClass = "text-amber-600 dark:text-amber-400"
      progressVariant = "warning"
    } else if (normalized === "non" || normalized.includes("refus")) {
      colorClass = "text-red-600 dark:text-red-400"
      progressVariant = "danger"
    }
    return {
      label: c.categorie || "Autre",
      count: c.count,
      subtitle: "",
      percentage,
      colorClass,
      progressVariant
    }
  })

  const sessionsData = stats?.sessions.map((s) => {
    let status: "processing" | "open" | "closing" = "open"
    const statusNorm = (s.status || "").toLowerCase()
    if (statusNorm.includes("cours") || statusNorm.includes("processing")) status = "processing"
    else if (
      statusNorm.includes("ferm") ||
      statusNorm.includes("clos") ||
      statusNorm.includes("termin")
    ) status = "closing"

    return {
      id: String(s.id),
      name: s.nom,
      year: s.type || "",
      detailsHref: `/responsable/sessions/details?sessionId=${s.id}`,
      deadline: s.date_fin
        ? new Date(s.date_fin).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
        : "-",
      status,
      progress: parseFloat(s.progress),
      isUrgent: parseFloat(s.progress) > 80 && status !== "closing"
    }
  })

  const activityData = stats?.recent_activity.map((a) => {
    const evaluateurName = a.evaluateur ? `${a.evaluateur.prenom} ${a.evaluateur.nom}` : "Système"
    const candidatName = a.candidat ? `${a.candidat.nom} ${a.candidat.prenom}` : ""
    const sessionName = a.session?.nom || ""

    let action = ""
    if (a.evaluation) action = `a évalué ${candidatName} comme ${a.evaluation}`
    else if (a.categorie) action = `a catégorisé ${candidatName} comme ${a.categorie}`
    else action = `a mis à jour ${candidatName}`

    return {
      id: String(a.id),
      type: (a.evaluateur ? "user" : "system") as "user" | "system",
      user: {
        name: evaluateurName,
        initials: evaluateurName
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      },
      action,
      highlight: sessionName || undefined,
      timestamp: a.updated_at ? timeAgo(a.updated_at) : ""
    }
  })

  if (isLoading) {
    return (
      <div className="flex w-full flex-col">
        <div className="border-border bg-background/90 sticky top-0 z-20 border-b px-6 py-4 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-400 flex-col gap-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-80" />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      {/* Page Header */}
      <div className="border-border bg-background/90 sticky top-0 z-20 border-b px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-400 flex-col gap-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <Link href="/" className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors">
              Accueil
            </Link>
            <span className="text-muted-foreground text-sm font-medium">/</span>
            <span className="text-foreground text-sm font-medium">Tableau de bord</span>
          </div>
          {/* Title and Actions */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-foreground text-3xl leading-tight font-black tracking-[-0.033em]">
                Bienvenue, Responsable
              </h2>
              <p className="text-muted-foreground text-sm font-normal">
                Vue d'ensemble des sessions et statistiques des candidatures M2.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/responsable/sessions/create">
                <Button variant="outline">
                  <PlusCircle className="text-primary h-5 w-5" />
                  <span className="truncate">Nouvelle session</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Candidatures totales"
            value={formatNumber(overview?.total_candidatures || 0)}
            icon={FolderOpen}
          />
          <StatsCard
            title="Évaluées"
            value={`${Math.round(evalPercentage)}%`}
            subtitle="complétées"
            icon={PieChart}
            iconColor="text-purple-600 dark:text-purple-400"
            iconBgColor="bg-purple-100 dark:bg-purple-900/20"
            progress={{ value: evalPercentage }}
          />
          <StatsCard
            title="Catégorisées non évaluées"
            value={formatNumber(overview?.categorized || 0)}
            icon={Gavel}
            iconColor="text-blue-600 dark:text-blue-400"
            iconBgColor="bg-blue-100 dark:bg-blue-900/20"
          />
          <StatsCard
            title="En attente d'examen"
            value={formatNumber(overview?.pending || 0)}
            subtitle="Nécessite une attention immédiate"
            icon={AlertTriangle}
            iconColor="text-red-600 dark:text-red-400"
            iconBgColor="bg-red-100 dark:bg-red-900/20"
            variant="alert"
          />
        </div>

        {/* Analysis Section */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <RejectionAnalysis data={rejectionData} />
          <CategorizationDistribution data={categorizationData} />
        </div>

        {/* Sessions and Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SessionsTable sessions={sessionsData} />
          </div>
          <RecentActivity activities={activityData} />
        </div>
      </div>
    </div>
  )
}
