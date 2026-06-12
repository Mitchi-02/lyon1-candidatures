import Link from "next/link"
import { AlertTriangle } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

interface ActivityItem {
  id: string
  type: "user" | "system"
  user?: {
    name: string
    avatar?: string
    initials?: string
    isOnline?: boolean
  }
  action: string
  highlight?: string
  timestamp: string
}

interface RecentActivityProps {
  activities?: ActivityItem[]
  viewAllHref?: string
}

const defaultActivities: ActivityItem[] = [
  {
    id: "1",
    type: "user",
    user: {
      name: "John Doe",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBWdWWBGRwEthTKv2A9RuM6adM3UCXWO1_qiIfcfWw1xTneIua3edumueSNK5SeKMQWmd2a6jK7EAnS8MtAzkWbdwC7FDkrXeHAYIhvc_gR3Kg0W5b56gCR8fwraR_Fovu0Rblr9jzI-6sBbcZlJa_MA-sfC5sXE23A_ay7K5UM7oEHyMmIcjBRKr3rJ-0g4ZE-si-ectMbTS_AEjJNI7d2eSyPPOt7cJ5DFmosjBkyFsJOYAFFrBRjP9ORc4ZajXLw5IxHqYwxIYoZ",
      isOnline: true,
    },
    action: "a importé 150 candidats vers",
    highlight: "M2 Data Science",
    timestamp: "il y a 2 heures",
  },
  {
    id: "2",
    type: "system",
    user: {
      name: "Système",
    },
    action: "a signalé 12 candidatures comme incomplètes.",
    timestamp: "il y a 5 heures",
  },
  {
    id: "3",
    type: "user",
    user: {
      name: "Alice Smith",
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBZSt-2lyhW5sMfo5XJTUIZD48Cw_sIr3hxIdc_qVUHEm-OJQEdqzsVwZwrKVI4Md-RlhCkHPuPXrbYyRCqiKOK5hznBRAqI1Dq2-eU9BMmn-QyxvMw_5Eyew_z-iknQXxUjLcHIjRoVLqkvc79o52Wkh1z8t5sYqG2KU-humTcOs5jIIFgCJxToF9AxeniqD93f21nv5p9oMsu5eiSnPfx5cnzkS8afa8UrY1QqtvHqgU8JE-L2cHwbWqJqbzQ5liVZiquDLoFZBDe",
    },
    action: "a terminé l'évaluation du lot n°204.",
    timestamp: "Hier à 16h30",
  },
]

export function RecentActivity({ activities = defaultActivities, viewAllHref = "/responsable/activites" }: RecentActivityProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="border-b border-border pb-5">
        <CardTitle className="text-lg">Activité récente</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 py-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-3">
            <div className="relative mt-1 shrink-0">
              {activity.type === "system" ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-orange-200 bg-orange-100 dark:border-orange-800 dark:bg-orange-900/30">
                  <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </div>
              ) : (
                <>
                  <Avatar
                    src={activity.user?.avatar}
                    fallback={activity.user?.initials}
                    alt={activity.user?.name}
                    className="border border-border"
                  />
                  {activity.user?.isOnline && (
                    <div className="absolute -bottom-1 -right-1 rounded-full bg-card p-0.5">
                      <div className="h-2.5 w-2.5 rounded-full border border-white bg-green-500 dark:border-gray-800" />
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm leading-snug text-foreground">
                <span className="font-bold">{activity.user?.name}</span>{" "}
                {activity.action}
                {activity.highlight && (
                  <>
                    {" "}
                    <span className="font-medium text-primary">
                      {activity.highlight}
                    </span>
                  </>
                )}
              </p>
              <span className="text-xs text-muted-foreground">
                {activity.timestamp}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="mt-auto border-t border-border pt-4">
        <Link href={viewAllHref} className="w-full">
          <Button
            variant="ghost"
            className="w-full text-muted-foreground hover:text-primary"
          >
            Voir le journal complet
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
