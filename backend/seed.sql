-- Seed data for TaskFlow
-- Test user: test@example.com / password123
-- The bcrypt hash below is for "password123" at cost 12

INSERT INTO users (id, name, email, password)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Test User',
    'test@example.com',
    '$2a$12$8BXsKdOX5r5vlUAtlqHOVOJr2tCXbXRGVHwirhdTp79u8nnLoSsNi'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Website Redesign',
    'Q2 project to redesign the company website with modern UI/UX',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, created_by, due_date)
VALUES
    (
        'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'Design homepage mockup',
        'Create wireframes and high-fidelity mockups for the new homepage',
        'todo',
        'high',
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        '2026-04-20'
    ),
    (
        'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'Implement authentication flow',
        'Build login and registration pages with form validation',
        'in_progress',
        'high',
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        '2026-04-18'
    ),
    (
        'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'Set up CI/CD pipeline',
        'Configure GitHub Actions for automated testing and deployment',
        'done',
        'medium',
        'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        '2026-04-10'
    )
ON CONFLICT DO NOTHING;
