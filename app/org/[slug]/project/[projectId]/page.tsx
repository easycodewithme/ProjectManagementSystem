import { notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { FolderKanban, ArrowLeft, Calendar, CheckCircle2, Clock, CircleDot } from "lucide-react"
import type { Task } from "@/lib/types"
import { TaskBoard } from "@/components/task-board"
import { CreateTaskDialog } from "@/components/create-task-dialog"
import { EditProjectDialog } from "@/components/edit-project-dialog"

interface PageProps {
  params: Promise<{ slug: string; projectId: string }>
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

export default async function ProjectPage({ params }: PageProps) {
  const { slug, projectId } = await params
  const supabase = await createClient()

  // Get organization
  const { data: organization } = await supabase.from("organizations").select("*").eq("slug", slug).single()

  if (!organization) {
    notFound()
  }

  // Get project
  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("organization_id", organization.id)
    .single()

  if (!project) {
    notFound()
  }

  // Get tasks for this project
  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })

  const taskList = (tasks || []) as Task[]
  const totalTasks = taskList.length
  const completedTasks = taskList.filter((t) => t.status === "DONE").length
  const inProgressTasks = taskList.filter((t) => t.status === "IN_PROGRESS").length
  const todoTasks = taskList.filter((t) => t.status === "TODO").length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/org/${slug}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <FolderKanban className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-semibold text-foreground">{project.name}</h1>
                <p className="text-sm text-muted-foreground">{organization.name}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <EditProjectDialog project={project} />
            <CreateTaskDialog projectId={projectId} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Project Overview */}
        <div className="mb-8 grid gap-6 lg:grid-cols-4">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Project Details</CardTitle>
                  <CardDescription className="mt-2">{project.description || "No description provided"}</CardDescription>
                </div>
                <Badge variant="outline" className={statusColors[project.status as keyof typeof statusColors]}>
                  {statusLabels[project.status as keyof typeof statusLabels]}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 text-sm">
                {project.due_date && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Due {new Date(project.due_date).toLocaleDateString()}
                  </div>
                )}
                <div className="text-muted-foreground">Created {new Date(project.created_at).toLocaleDateString()}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{completionRate}%</div>
              <Progress value={completionRate} className="mt-2 h-2" />
              <p className="mt-2 text-sm text-muted-foreground">
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Task Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <CircleDot className="h-3.5 w-3.5 text-slate-500" />
                  To Do
                </span>
                <span className="font-medium">{todoTasks}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                  In Progress
                </span>
                <span className="font-medium">{inProgressTasks}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Done
                </span>
                <span className="font-medium">{completedTasks}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Task Board */}
        <TaskBoard tasks={taskList} projectId={projectId} orgSlug={slug} />
      </main>
    </div>
  )
}
