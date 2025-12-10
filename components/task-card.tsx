"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Calendar, User, MoreVertical, Pencil, Trash2 } from "lucide-react"
import type { Task } from "@/lib/types"
import { TaskDetailSheet } from "@/components/task-detail-sheet"

interface TaskCardProps {
  task: Task
  projectId: string
  orgSlug: string
}

export function TaskCard({ task, projectId, orgSlug }: TaskCardProps) {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return

    setDeleting(true)
    const supabase = createClient()
    await supabase.from("tasks").delete().eq("id", task.id)
    router.refresh()
  }

  return (
    <>
      <Card
        className="cursor-pointer transition-all hover:border-primary hover:shadow-sm"
        onClick={() => setOpen(true)}
      >
        <CardHeader className="p-3 pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2 text-sm font-medium">{task.title}</CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                  <MoreVertical className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setOpen(true)}>
                  <Pencil className="mr-2 h-3.5 w-3.5" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} disabled={deleting} className="text-destructive">
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          {task.description && <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {task.assignee_email && (
              <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                <User className="h-3 w-3" />
                {task.assignee_email.split("@")[0]}
              </Badge>
            )}
            {task.due_date && (
              <Badge variant="outline" className="flex items-center gap-1 text-xs">
                <Calendar className="h-3 w-3" />
                {new Date(task.due_date).toLocaleDateString()}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <TaskDetailSheet open={open} onOpenChange={setOpen} task={task} projectId={projectId} orgSlug={orgSlug} />
    </>
  )
}
