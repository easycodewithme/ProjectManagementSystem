-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'ON_HOLD')),
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read projects (organization-based filtering done at app level)
CREATE POLICY "Allow public read access to projects" ON projects FOR SELECT USING (true);

-- Allow authenticated users to create projects
CREATE POLICY "Allow authenticated users to create projects" ON projects FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update projects
CREATE POLICY "Allow authenticated users to update projects" ON projects FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Allow authenticated users to delete projects
CREATE POLICY "Allow authenticated users to delete projects" ON projects FOR DELETE USING (auth.uid() IS NOT NULL);

-- Index for faster organization lookups
CREATE INDEX IF NOT EXISTS idx_projects_organization_id ON projects(organization_id);
