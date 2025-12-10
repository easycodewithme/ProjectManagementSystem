-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
  assignee_email VARCHAR(255) DEFAULT '',
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read tasks
CREATE POLICY "Allow public read access to tasks" ON tasks FOR SELECT USING (true);

-- Allow authenticated users to create tasks
CREATE POLICY "Allow authenticated users to create tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update tasks
CREATE POLICY "Allow authenticated users to update tasks" ON tasks FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Allow authenticated users to delete tasks
CREATE POLICY "Allow authenticated users to delete tasks" ON tasks FOR DELETE USING (auth.uid() IS NOT NULL);

-- Index for faster project lookups
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
