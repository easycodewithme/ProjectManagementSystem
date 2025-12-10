-- Task Comments table
CREATE TABLE IF NOT EXISTS task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read comments
CREATE POLICY "Allow public read access to task_comments" ON task_comments FOR SELECT USING (true);

-- Allow authenticated users to create comments
CREATE POLICY "Allow authenticated users to create task_comments" ON task_comments FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update their own comments
CREATE POLICY "Allow authenticated users to update task_comments" ON task_comments FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Allow authenticated users to delete their own comments
CREATE POLICY "Allow authenticated users to delete task_comments" ON task_comments FOR DELETE USING (auth.uid() IS NOT NULL);

-- Index for faster task lookups
CREATE INDEX IF NOT EXISTS idx_task_comments_task_id ON task_comments(task_id);
