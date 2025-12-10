import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, FolderKanban, ArrowRight } from "lucide-react"
import type { Organization } from "@/lib/types"

export default async function HomePage() {
  const supabase = await createClient()
  const { data: organizations } = await supabase.from("organizations").select("*").order("name")

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold text-foreground">ProjectHub</span>
          </div>
          <Link href="/auth/login">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">Project Management System</h1>
          <p className="text-lg text-muted-foreground">
            Multi-tenant project management with task tracking and team collaboration
          </p>
        </div>

        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-2xl font-semibold text-foreground">
              <Building2 className="h-5 w-5" />
              Organizations
            </h2>
          </div>

          {organizations && organizations.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {organizations.map((org: Organization) => (
                <Link key={org.id} href={`/org/${org.slug}`}>
                  <Card className="h-full transition-all hover:border-primary hover:shadow-md">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {org.name}
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </CardTitle>
                      <CardDescription>{org.contact_email}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Created {new Date(org.created_at).toLocaleDateString()}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Building2 className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">No organizations found. Run the seed script to add sample data.</p>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  )
}
