"use client"

import type { Task } from "@/lib/types"
import { TaskCard } from "@/components/task-card"
import { CircleDot, Clock, CheckCircle2 } from "lucide-react"

interface TaskBoardProps {
  tasks: Task[]
  projectId: string
  orgSlug: string
}

const columns = [
  { id: "TODO", label: "To Do", icon: CircleDot, color: "text-slate-500" },
  { id: "IN_PROGRESS", label: "In Progress", icon: Clock, color: "text-amber-500" },
  { id: "DONE", label: "Done", icon: CheckCircle2, color: "text-emerald-500" },
] as const

export function TaskBoard({ tasks, projectId, orgSlug }: TaskBoardProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id)
        const Icon = column.icon

        return (
          <div key={column.id} className="flex flex-col rounded-lg border border-border bg-card/50 p-4">
            <div className="mb-4 flex items-center gap-2">
              <Icon className={`h-4 w-4 ${column.color}`} />
              <h3 className="font-medium text-foreground">{column.label}</h3>
              <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {columnTasks.length}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} projectId={projectId} orgSlug={orgSlug} />
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-background p-4 text-center text-sm text-muted-foreground">
                  No tasks
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
