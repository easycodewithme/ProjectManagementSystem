-- Organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read organizations (for multi-tenant selection)
CREATE POLICY "Allow public read access to organizations" ON organizations FOR SELECT USING (true);

-- Allow authenticated users to create organizations
CREATE POLICY "Allow authenticated users to create organizations" ON organizations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update organizations (can be restricted further)
CREATE POLICY "Allow authenticated users to update organizations" ON organizations FOR UPDATE USING (auth.uid() IS NOT NULL);
