"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Trash2 } from "lucide-react"
import type { Task, TaskComment } from "@/lib/types"

interface TaskDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task
  projectId: string
  orgSlug: string
}

export function TaskDetailSheet({ open, onOpenChange, task, projectId, orgSlug }: TaskDetailSheetProps) {
  const [loading, setLoading] = useState(false)
  const [comments, setComments] = useState<TaskComment[]>([])
  const [newComment, setNewComment] = useState("")
  const [commentLoading, setCommentLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description,
    status: task.status,
    assignee_email: task.assignee_email,
    due_date: task.due_date ? task.due_date.split("T")[0] : "",
  })
  const router = useRouter()

  const loadComments = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("task_comments")
      .select("*")
      .eq("task_id", task.id)
      .order("created_at", { ascending: true })

    setComments((data as TaskComment[]) || [])
  }, [task.id])

  useEffect(() => {
    if (open) {
      loadComments()
      setFormData({
        title: task.title,
        description: task.description,
        status: task.status,
        assignee_email: task.assignee_email,
        due_date: task.due_date ? task.due_date.split("T")[0] : "",
      })
    }
  }, [open, task, loadComments])

  const handleSave = async () => {
    setLoading(true)
    const supabase = createClient()

    await supabase
      .from("tasks")
      .update({
        title: formData.title,
        description: formData.description,
        status: formData.status,
        assignee_email: formData.assignee_email,
        due_date: formData.due_date || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", task.id)

    setLoading(false)
    onOpenChange(false)
    router.refresh()
  }

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setCommentLoading(true)
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    await supabase.from("task_comments").insert({
      task_id: task.id,
      content: newComment,
      author_email: user?.email || "anonymous@example.com",
    })

    setNewComment("")
    await loadComments()
    setCommentLoading(false)
  }

  const handleDeleteComment = async (commentId: string) => {
    const supabase = createClient()
    await supabase.from("task_comments").delete().eq("id", commentId)
    await loadComments()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Task Details</SheetTitle>
          <SheetDescription>Edit task information and view comments</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Task Form */}
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as Task["status"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TODO">To Do</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="DONE">Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="assignee">Assignee Email</Label>
              <Input
                id="assignee"
                type="email"
                value={formData.assignee_email}
                onChange={(e) => setFormData({ ...formData, assignee_email: e.target.value })}
                placeholder="assignee@example.com"
              />
            </div>

            <Button onClick={handleSave} disabled={loading} className="w-full">
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>

          <Separator />

          {/* Comments Section */}
          <div>
            <h4 className="mb-4 font-medium text-foreground">Comments ({comments.length})</h4>

            <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="group flex gap-3 rounded-lg bg-muted/50 p-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {comment.author_email.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{comment.author_email.split("@")[0]}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.created_at).toLocaleString()}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="ml-auto h-6 w-6 opacity-0 group-hover:opacity-100"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <Trash2 className="h-3 w-3 text-muted-foreground" />
                        </Button>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-muted-foreground">No comments yet</p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <Input
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                disabled={commentLoading}
              />
              <Button type="submit" size="icon" disabled={commentLoading || !newComment.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
