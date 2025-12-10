import { notFound } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FolderKanban, ArrowLeft, BarChart3 } from "lucide-react"
import type { Project } from "@/lib/types"
import { ProjectCard } from "@/components/project-card"
import { CreateProjectDialog } from "@/components/create-project-dialog"

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function OrganizationPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: organization } = await supabase.from("organizations").select("*").eq("slug", slug).single()

  if (!organization) {
    notFound()
  }

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false })

  const projectsWithStats = await Promise.all(
    (projects || []).map(async (project: Project) => {
      const { count: totalTasks } = await supabase
        .from("tasks")
        .select("*", { count: "exact", head: true })
        .eq("project_id", project.id)

      const { count: completedTasks } = await supabase
        .from("tasks")
        .select("*", { count: "exact", head: true })
        .eq("project_id", project.id)
        .eq("status", "DONE")

      return {
        ...project,
        task_count: totalTasks || 0,
        completed_tasks: completedTasks || 0,
        completion_rate: totalTasks ? Math.round(((completedTasks || 0) / totalTasks) * 100) : 0,
      }
    }),
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <FolderKanban className="h-6 w-6 text-primary" />
              <span className="text-xl font-semibold text-foreground">{organization.name}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/org/${slug}/stats`}>
              <Button variant="outline">
                <BarChart3 className="mr-2 h-4 w-4" />
                Statistics
              </Button>
            </Link>
            <CreateProjectDialog organizationId={organization.id} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8">
          <p className="text-muted-foreground">{organization.contact_email}</p>
        </div>

        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Projects</h2>
            <Badge variant="secondary">{projectsWithStats.length} projects</Badge>
          </div>

          {projectsWithStats.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projectsWithStats.map((project) => (
                <ProjectCard key={project.id} project={project} orgSlug={slug} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FolderKanban className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="mb-4 text-muted-foreground">No projects yet. Create your first project to get started.</p>
                <CreateProjectDialog organizationId={organization.id} />
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  )
}
