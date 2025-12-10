-- Seed data for testing
INSERT INTO organizations (name, slug, contact_email) VALUES
  ('Acme Corp', 'acme-corp', 'contact@acme.com'),
  ('Tech Startup', 'tech-startup', 'hello@techstartup.io')
ON CONFLICT (slug) DO NOTHING;

-- Get org IDs for seeding projects
DO $$
DECLARE
  acme_id UUID;
  tech_id UUID;
  proj1_id UUID;
  proj2_id UUID;
  proj3_id UUID;
  task1_id UUID;
  task2_id UUID;
BEGIN
  SELECT id INTO acme_id FROM organizations WHERE slug = 'acme-corp';
  SELECT id INTO tech_id FROM organizations WHERE slug = 'tech-startup';
  
  -- Insert projects
  INSERT INTO projects (id, organization_id, name, description, status, due_date)
  VALUES 
    (gen_random_uuid(), acme_id, 'Website Redesign', 'Complete overhaul of company website with modern design', 'ACTIVE', '2025-02-15')
  RETURNING id INTO proj1_id;
  
  INSERT INTO projects (id, organization_id, name, description, status, due_date)
  VALUES 
    (gen_random_uuid(), acme_id, 'Mobile App v2', 'Second version of our mobile application', 'ON_HOLD', '2025-03-01')
  RETURNING id INTO proj2_id;
  
  INSERT INTO projects (id, organization_id, name, description, status, due_date)
  VALUES 
    (gen_random_uuid(), tech_id, 'API Integration', 'Third-party API integrations for payment processing', 'ACTIVE', '2025-01-30')
  RETURNING id INTO proj3_id;
  
  -- Insert tasks for Website Redesign
  INSERT INTO tasks (id, project_id, title, description, status, assignee_email, due_date)
  VALUES 
    (gen_random_uuid(), proj1_id, 'Design mockups', 'Create initial design mockups for homepage', 'DONE', 'designer@acme.com', '2025-01-10')
  RETURNING id INTO task1_id;
  
  INSERT INTO tasks (id, project_id, title, description, status, assignee_email, due_date)
  VALUES 
    (gen_random_uuid(), proj1_id, 'Frontend development', 'Implement the approved designs', 'IN_PROGRESS', 'dev@acme.com', '2025-01-25')
  RETURNING id INTO task2_id;
  
  INSERT INTO tasks (project_id, title, description, status, assignee_email, due_date)
  VALUES 
    (proj1_id, 'Backend API setup', 'Set up REST API endpoints', 'TODO', 'backend@acme.com', '2025-02-01');
  
  -- Insert tasks for API Integration
  INSERT INTO tasks (project_id, title, description, status, assignee_email)
  VALUES 
    (proj3_id, 'Research payment providers', 'Compare Stripe, PayPal, and Square', 'DONE', 'lead@techstartup.io'),
    (proj3_id, 'Implement Stripe integration', 'Set up Stripe SDK and webhooks', 'IN_PROGRESS', 'dev@techstartup.io');
  
  -- Insert comments
  INSERT INTO task_comments (task_id, content, author_email)
  VALUES 
    (task1_id, 'Great progress on the mockups! The color scheme looks perfect.', 'pm@acme.com'),
    (task1_id, 'Thanks! I will finalize the responsive versions tomorrow.', 'designer@acme.com'),
    (task2_id, 'Started working on the header component today.', 'dev@acme.com');
END $$;
