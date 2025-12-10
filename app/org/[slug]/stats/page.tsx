import { notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  FolderKanban,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  CircleDot,
  TrendingUp,
  Users,
  Calendar,
} from "lucide-react"
import type { Project, Task } from "@/lib/types"

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function StatsPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: organization } = await supabase.from("organizations").select("*").eq("slug", slug).single()

  if (!organization) {
    notFound()
  }

  // Get all projects for this organization
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false })

  const projectList = (projects || []) as Project[]

  // Get all tasks across all projects
  const projectIds = projectList.map((p) => p.id)
  const { data: tasks } = await supabase.from("tasks").select("*").in("project_id", projectIds)

  const taskList = (tasks || []) as Task[]

  // Calculate stats
  const totalProjects = projectList.length
  const activeProjects = projectList.filter((p) => p.status === "ACTIVE").length
  const completedProjects = projectList.filter((p) => p.status === "COMPLETED").length
  const onHoldProjects = projectList.filter((p) => p.status === "ON_HOLD").length

  const totalTasks = taskList.length
  const todoTasks = taskList.filter((t) => t.status === "TODO").length
  const inProgressTasks = taskList.filter((t) => t.status === "IN_PROGRESS").length
  const doneTasks = taskList.filter((t) => t.status === "DONE").length

  const overallCompletionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  // Get unique assignees
  const uniqueAssignees = new Set(taskList.filter((t) => t.assignee_email).map((t) => t.assignee_email))

  // Calculate tasks due this week
  const now = new Date()
  const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const tasksDueThisWeek = taskList.filter((t) => {
    if (!t.due_date) return false
    const dueDate = new Date(t.due_date)
    return dueDate >= now && dueDate <= oneWeekFromNow
  }).length

  // Calculate project completion rates
  const projectStats = await Promise.all(
    projectList.map(async (project) => {
      const projectTasks = taskList.filter((t) => t.project_id === project.id)
      const completed = projectTasks.filter((t) => t.status === "DONE").length
      const total = projectTasks.length
      return {
        ...project,
        taskCount: total,
        completedTasks: completed,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      }
    }),
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/org/${slug}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl font-semibold text-foreground">Statistics</h1>
                <p className="text-sm text-muted-foreground">{organization.name}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Overview Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
              <FolderKanban className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{totalProjects}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {activeProjects} active, {completedProjects} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{totalTasks}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {doneTasks} completed, {inProgressTasks} in progress
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{overallCompletionRate}%</div>
              <Progress value={overallCompletionRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Team Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{uniqueAssignees.size}</div>
              <p className="mt-1 text-xs text-muted-foreground">Unique assignees across tasks</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Task Status Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Task Status Distribution</CardTitle>
              <CardDescription>Breakdown of all tasks by status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <CircleDot className="h-4 w-4 text-slate-500" />
                    To Do
                  </span>
                  <span className="font-medium">{todoTasks}</span>
                </div>
                <Progress value={totalTasks > 0 ? (todoTasks / totalTasks) * 100 : 0} className="h-2 bg-slate-200" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-amber-500" />
                    In Progress
                  </span>
                  <span className="font-medium">{inProgressTasks}</span>
                </div>
                <Progress
                  value={totalTasks > 0 ? (inProgressTasks / totalTasks) * 100 : 0}
                  className="h-2 bg-amber-200"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Done
                  </span>
                  <span className="font-medium">{doneTasks}</span>
                </div>
                <Progress value={totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0} className="h-2 bg-emerald-200" />
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Tasks due within the next 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">{tasksDueThisWeek}</div>
                  <p className="text-sm text-muted-foreground">tasks due this week</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Breakdown */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Project Progress</CardTitle>
              <CardDescription>Completion rates for each project</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projectStats.length > 0 ? (
                  projectStats.map((project) => (
                    <div key={project.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/org/${slug}/project/${project.id}`}
                          className="text-sm font-medium hover:text-primary"
                        >
                          {project.name}
                        </Link>
                        <span className="text-sm text-muted-foreground">
                          {project.completedTasks}/{project.taskCount} tasks ({project.completionRate}%)
                        </span>
                      </div>
                      <Progress value={project.completionRate} className="h-2" />
                    </div>
                  ))
                ) : (
                  <p className="text-center text-sm text-muted-foreground">No projects yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
