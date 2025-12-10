"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, CheckCircle2, ArrowRight } from "lucide-react"
import type { ProjectWithStats } from "@/lib/types"

interface ProjectCardProps {
  project: ProjectWithStats
  orgSlug: string
}

const statusColors = {
  ACTIVE: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
  COMPLETED: "bg-blue-500/10 text-blue-600 border-blue-200",
  ON_HOLD: "bg-amber-500/10 text-amber-600 border-amber-200",
}

const statusLabels = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ON_HOLD: "On Hold",
}

export function ProjectCard({ project, orgSlug }: ProjectCardProps) {
  return (
    <Link href={`/org/${orgSlug}/project/${project.id}`}>
      <Card className="h-full transition-all hover:border-primary hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <Badge variant="outline" className={statusColors[project.status]}>
              {statusLabels[project.status]}
            </Badge>
          </div>
          <CardDescription className="line-clamp-2">{project.description || "No description"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1 text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Progress
              </span>
              <span className="font-medium">
                {project.completed_tasks}/{project.task_count} tasks
              </span>
            </div>
            <Progress value={project.completion_rate} className="h-2" />
          </div>

          {project.due_date && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Due {new Date(project.due_date).toLocaleDateString()}
            </div>
          )}

          <div className="flex items-center justify-end text-sm text-primary">
            View project <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
