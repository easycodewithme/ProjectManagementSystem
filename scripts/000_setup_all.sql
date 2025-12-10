-- Organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_organization_id ON projects(organization_id);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  assignee TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- Task Comments table
CREATE TABLE IF NOT EXISTS task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_task_comments_task_id ON task_comments(task_id);

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allow all for now - can restrict later with auth)
DROP POLICY IF EXISTS "Allow all access to organizations" ON organizations;
CREATE POLICY "Allow all access to organizations" ON organizations FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all access to projects" ON projects;
CREATE POLICY "Allow all access to projects" ON projects FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all access to tasks" ON tasks;
CREATE POLICY "Allow all access to tasks" ON tasks FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all access to task_comments" ON task_comments;
CREATE POLICY "Allow all access to task_comments" ON task_comments FOR ALL USING (true) WITH CHECK (true);

-- Seed data
INSERT INTO organizations (id, name, slug) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Acme Corp', 'acme-corp'),
  ('22222222-2222-2222-2222-222222222222', 'Tech Startup', 'tech-startup')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO projects (id, organization_id, name, description, status) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Website Redesign', 'Complete overhaul of company website', 'active'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Mobile App', 'iOS and Android app development', 'active'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'MVP Launch', 'Initial product launch', 'active')
ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, project_id, title, description, status, priority, assignee, due_date) VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Design homepage mockups', 'Create wireframes and high-fidelity designs', 'DONE', 'high', 'Alice', '2024-12-15'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Implement responsive layout', 'Mobile-first CSS implementation', 'IN_PROGRESS', 'high', 'Bob', '2024-12-20'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'SEO optimization', 'Meta tags, sitemap, schema markup', 'TODO', 'medium', NULL, '2024-12-25'),
  ('11111111-aaaa-bbbb-cccc-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Setup React Native', 'Initialize project and configure build', 'DONE', 'high', 'Charlie', '2024-12-10'),
  ('22222222-aaaa-bbbb-cccc-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Build authentication flow', 'Login, signup, password reset', 'IN_PROGRESS', 'high', 'Alice', '2024-12-18'),
  ('33333333-aaaa-bbbb-cccc-dddddddddddd', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Landing page', 'Create compelling landing page', 'TODO', 'high', 'David', '2024-12-12')
ON CONFLICT DO NOTHING;

INSERT INTO task_comments (task_id, author, content) VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Alice', 'Completed the initial wireframes, ready for review'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Bob', 'Looks great! Approved.'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Bob', 'Working on the mobile breakpoints now'),
  ('22222222-aaaa-bbbb-cccc-dddddddddddd', 'Alice', 'Using Firebase Auth for this implementation')
ON CONFLICT DO NOTHING;
