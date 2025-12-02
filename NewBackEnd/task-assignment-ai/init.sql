-- init.sql
-- Script d'initialisation de la base de données task_management

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    disabled BOOLEAN DEFAULT FALSE,
    discount VARCHAR(50),
    has_subscription BOOLEAN DEFAULT FALSE,
    email VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(120) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des compétences
CREATE TABLE IF NOT EXISTS competences (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    domain VARCHAR(100),
    level VARCHAR(50),
    years_of_experience INTEGER DEFAULT 0,
    description TEXT,
    added_at DATE DEFAULT CURRENT_DATE,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE
);

-- Table des projets
CREATE TABLE IF NOT EXISTS projects (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(36) REFERENCES users(id)
);

-- Table des équipes de projet
CREATE TABLE IF NOT EXISTS project_teams (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT REFERENCES projects(id) ON DELETE CASCADE,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, user_id)
);

-- Table des tâches
CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date DATE,
    status VARCHAR(50) DEFAULT 'TO_DO',
    priority VARCHAR(50) DEFAULT 'MEDIUM',
    estimated_hours INTEGER,
    project_id BIGINT REFERENCES projects(id) ON DELETE CASCADE,
    assigned_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    created_by VARCHAR(36) REFERENCES users(id)
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_competences_user_id ON competences(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_user_id ON tasks(assigned_user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_project_teams_project_id ON project_teams(project_id);
CREATE INDEX IF NOT EXISTS idx_project_teams_user_id ON project_teams(user_id);

-- Données de test
INSERT INTO users (id, username, first_name, last_name, phone_number, email, password, disabled)
VALUES 
    ('user-001', 'john_doe', 'John', 'Doe', '+1234567890', 'john.doe@example.com', '$2b$12$hashedpassword', FALSE),
    ('user-002', 'jane_smith', 'Jane', 'Smith', '+1234567891', 'jane.smith@example.com', '$2b$12$hashedpassword', FALSE),
    ('user-003', 'bob_wilson', 'Bob', 'Wilson', '+1234567892', 'bob.wilson@example.com', '$2b$12$hashedpassword', FALSE),
    ('user-004', 'alice_brown', 'Alice', 'Brown', '+1234567893', 'alice.brown@example.com', '$2b$12$hashedpassword', FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO competences (name, domain, level, years_of_experience, description, user_id)
VALUES 
    -- user-001: Backend Expert (Java, Spring Boot)
    ('Java', 'Backend', 'Expert', 5, 'Java Spring Boot development', 'user-001'),
    ('Spring Boot', 'Backend', 'Expert', 5, 'Microservices architecture', 'user-001'),
    ('PostgreSQL', 'Database', 'Intermediate', 3, 'Database design and optimization', 'user-001'),
    ('Redis', 'Cache', 'Intermediate', 2, 'Caching strategies', 'user-001'),
    
    -- user-002: Full Stack (Python, React)
    ('Python', 'Backend', 'Expert', 4, 'FastAPI and Django development', 'user-002'),
    ('React', 'Frontend', 'Expert', 4, 'Modern web applications', 'user-002'),
    ('TypeScript', 'Frontend', 'Advanced', 3, 'Type-safe JavaScript', 'user-002'),
    
    -- user-003: DevOps Engineer
    ('Docker', 'DevOps', 'Expert', 4, 'Containerization and orchestration', 'user-003'),
    ('Kubernetes', 'DevOps', 'Advanced', 3, 'K8s deployment and management', 'user-003'),
    ('Jenkins', 'DevOps', 'Intermediate', 2, 'CI/CD pipelines', 'user-003'),
    
    -- user-004: Junior Developer (disponible)
    ('Java', 'Backend', 'Beginner', 1, 'Learning Java basics', 'user-004'),
    ('Spring Boot', 'Backend', 'Beginner', 1, 'Learning Spring framework', 'user-004')
ON CONFLICT DO NOTHING;

INSERT INTO projects (id, name, description, status, start_date, created_by)
VALUES 
    (1, 'Projet Alpha', 'Développement de microservices', 'ACTIVE', '2025-01-01', 'user-001'),
    (2, 'Projet Beta', 'Application web moderne', 'ACTIVE', '2025-02-01', 'user-002')
ON CONFLICT (id) DO NOTHING;

INSERT INTO project_teams (project_id, user_id, role)
VALUES 
    (1, 'user-001', 'Backend Developer'),
    (1, 'user-002', 'Full Stack Developer'),
    (1, 'user-003', 'DevOps Engineer'),
    (1, 'user-004', 'Junior Developer'),
    (2, 'user-002', 'Lead Developer'),
    (2, 'user-003', 'DevOps Engineer')
ON CONFLICT DO NOTHING;

-- TÂCHES AVEC SCÉNARIOS VARIÉS
INSERT INTO tasks (id, title, description, created_at, status, priority, due_date, estimated_hours, project_id, assigned_user_id, created_by)
VALUES 
    -- ==========================================
    -- TÂCHES TERMINÉES (passées) - N'impactent pas la disponibilité
    -- ==========================================
    (1, 'Setup CI/CD pipeline', 'Configure Jenkins and Docker', '2025-10-10', 'DONE', 'HIGH', '2025-10-20', 16, 1, 'user-003', 'user-001'),
    (2, 'Implement user authentication', 'JWT based auth system', '2025-10-15', 'DONE', 'HIGH', '2025-10-25', 24, 1, 'user-001', 'user-001'),
    
    -- ==========================================
    -- SCÉNARIO 1: user-001 SURCHARGÉ (3 tâches, 80h sur période nov 10-30)
    -- ==========================================
    (3, 'Implement REST API', 'User management endpoints', '2025-11-05', 'IN_PROGRESS', 'HIGH', '2025-11-20', 40, 1, 'user-001', 'user-001'),
    (4, 'Database optimization', 'Optimize PostgreSQL queries', '2025-11-12', 'IN_PROGRESS', 'MEDIUM', '2025-11-18', 24, 1, 'user-001', 'user-001'),
    (5, 'API documentation', 'Write OpenAPI specs', '2025-11-22', 'TO_DO', 'MEDIUM', '2025-11-28', 16, 1, 'user-001', 'user-001'),
    
    -- ==========================================
    -- SCÉNARIO 2: user-002 CHARGE PARTIELLE (2 tâches, 48h sur période nov 08-22)
    -- ==========================================
    (6, 'Create frontend dashboard', 'React dashboard with charts', '2025-11-08', 'IN_PROGRESS', 'MEDIUM', '2025-11-15', 32, 2, 'user-002', 'user-002'),
    (7, 'Frontend refactoring', 'Refactor React components', '2025-11-16', 'TO_DO', 'LOW', '2025-11-22', 16, 2, 'user-002', 'user-002'),
    
    -- ==========================================
    -- SCÉNARIO 3: user-003 CHARGE LÉGÈRE (1 tâche, 24h)
    -- ==========================================
    (8, 'Setup Kubernetes cluster', 'Deploy to K8s production', '2025-11-18', 'TO_DO', 'HIGH', '2025-11-25', 24, 1, 'user-003', 'user-001'),
    
    -- ==========================================
    -- SCÉNARIO 4: user-004 TOTALEMENT DISPONIBLE (aucune tâche)
    -- ==========================================
    -- (Aucune tâche assignée = disponibilité totale)
    
    -- ==========================================
    -- TÂCHES FUTURES (après décembre) - N'impactent pas tests de novembre
    -- ==========================================
    (9, 'Infrastructure monitoring', 'Setup Prometheus and Grafana', '2025-12-01', 'TO_DO', 'MEDIUM', '2025-12-10', 32, 1, 'user-003', 'user-001'),
    (10, 'Performance testing', 'Load testing with JMeter', '2025-12-05', 'TO_DO', 'HIGH', '2025-12-15', 40, 1, 'user-001', 'user-001'),
    
    -- ==========================================
    -- TÂCHES SANS DATE (backlog)
    -- ==========================================
    (11, 'Code review', 'Review pull requests', '2025-10-01', 'TO_DO', 'LOW', NULL, NULL, 1, 'user-002', 'user-001'),
    (12, 'Technical debt cleanup', 'Refactor legacy code', '2025-10-05', 'TO_DO', 'LOW', NULL, NULL, 1, 'user-001', 'user-001')
ON CONFLICT (id) DO NOTHING;
-- Activer l'extension de similarité de texte
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index GIN pour recherche de similarité rapide
CREATE INDEX IF NOT EXISTS idx_projects_description_gin 
ON projects USING gin (description gin_trgm_ops);
